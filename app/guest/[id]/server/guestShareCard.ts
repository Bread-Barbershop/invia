import 'server-only';

import { NextResponse } from 'next/server';
import sharp from 'sharp';

import { DEFAULT_OG_IMAGE_PATH } from '@/shared/config/seo';
import {
  isDriveFileId,
  legacyTemplatePhotoUrl,
  publicDriveFileUrl,
} from '@/shared/utils/media/driveImageUtils';
import { isTemplateImageUrl } from '@/shared/utils/media/templateMedia';

import type { GuestInvitationResult } from './loadGuestInvitation';
import type { NormalizedGuestPayload } from '../validation/parseGuestPayload';

/**
 * 공유 카드(카카오톡·슬랙·X) 크기. `/showcase/[id]/cover`와 같은 1.91:1 비율을 쓴다.
 */
export const GUEST_SHARE_CARD_SIZE = { width: 1200, height: 630 } as const;

/** 카드 안에서 표지가 차지하는 세로 비율 — 위아래 여백을 남겨 잘리지 않게 한다. */
const COVER_HEIGHT_RATIO = 0.9;

/**
 * 같은 카드 URL에서도 초대장 접근 권한이 바뀔 수 있으므로 응답을 저장하지 않아
 * 매 요청마다 현재 공개 상태를 다시 확인한다.
 */
const CACHE_CONTROL = 'private, no-store';

const SOURCE_FETCH_TIMEOUT_MS = 8_000;

/** 공유 카드로 다시 그릴 수 있는 이미지 — Drive 파일 ID, 템플릿 CDN과 내부 경로만 허용한다. */
export type GuestShareImageSource =
  | { kind: 'drive'; fileId: string }
  | { kind: 'template'; url: string }
  | { kind: 'path'; path: string };

/**
 * 사용자가 지정한 공유 이미지·표지 썸네일·블록 사진에서 카드로 쓸 수 있는 값만 고른다.
 * 임의의 외부 URL은 요청하지 않는다.
 */
function asShareImageSource(value: unknown): GuestShareImageSource | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const url = legacyTemplatePhotoUrl(trimmed) ?? trimmed;
  if (isTemplateImageUrl(url)) return { kind: 'template', url };
  if (isDriveFileId(trimmed)) return { kind: 'drive', fileId: trimmed };
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return { kind: 'path', path: trimmed };
  }
  return null;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/** 블록 하나에서 사진 후보를 화면에 보이는 순서대로 모은다. */
function blockImageCandidates(props: Record<string, unknown>): unknown[] {
  const candidates: unknown[] = [];

  // 대표 사진 → 갤러리·사진 블록의 이미지 목록 순서.
  for (const key of ['image', 'images']) {
    const value = props[key];
    if (typeof value === 'string') candidates.push(value);
    else candidates.push(...list(value));
  }

  // 인물 소개·우리 가족처럼 사람별 사진을 가진 블록.
  for (const key of [
    'groomImage',
    'brideImage',
    'myImage',
    'organizer',
  ]) {
    const nested = record(props[key]);
    if (typeof nested.image === 'string') candidates.push(nested.image);
    else candidates.push(...list(nested.image));
  }

  // 목록 안에 사진을 가진 블록(공지·후원·연사·가족).
  for (const key of [
    'noticeList',
    'sponsors',
    'speakers',
    'family',
    'groomFamily',
    'brideFamily',
    'members',
  ]) {
    for (const item of list(props[key])) {
      const entry = record(item);
      for (const imageKey of ['image', 'logo']) {
        const value = entry[imageKey];
        if (typeof value === 'string') candidates.push(value);
        else candidates.push(...list(value));
      }
    }
  }

  return candidates;
}

/**
 * 공유 카드에 쓸 이미지 소스를 정한다.
 *
 * 1. 사용자가 공유 썸네일로 지정한 이미지(`shareUrl.urlImage`, 카카오 공유 `images`)
 * 2. 초대장 표지 썸네일(`mainPoster.thumbnailFileId`)
 * 3. 본문에서 처음 만나는 사진 블록의 이미지
 *
 * `payload`는 `applyInvitationPrivacy`를 거친 값이어야 한다. 사진·표지를 가리는
 * 개인정보 설정이 켜져 있으면 그 값들은 이미 비어 있어 카드에도 쓰이지 않는다.
 */
export function resolveGuestShareImageSource(
  payload: NormalizedGuestPayload
): GuestShareImageSource | null {
  const shareUrl = payload.shareUrl;
  for (const value of [shareUrl?.urlImage?.[0], shareUrl?.images?.[0]]) {
    const source = asShareImageSource(value);
    if (source) return source;
  }

  const poster = asShareImageSource(payload.mainPoster?.thumbnailFileId);
  if (poster) return poster;

  for (const block of payload.blocks ?? []) {
    for (const candidate of blockImageCandidates(record(block.props))) {
      const source = asShareImageSource(candidate);
      if (source) return source;
    }
  }

  return null;
}

/** 카드 이미지를 가져올 실제 주소. 내부 경로는 요청 주소 기준으로 절대 주소가 된다. */
export function guestShareImageUrl(
  source: GuestShareImageSource,
  requestUrl: string
): string {
  if (source.kind === 'template') return source.url;
  return source.kind === 'drive'
    ? publicDriveFileUrl(source.fileId)
    : new URL(source.path, requestUrl).toString();
}

/**
 * 표지 이미지를 1200×630 JPEG 카드로 다시 그린다.
 *
 * 저장된 표지 썸네일은 webp라 카카오톡·페이스북 미리보기가 읽지 못한다.
 * 흐린 배경 위에 표지를 세로로 온전히 얹어 공유용 JPEG로 바꾼다.
 */
async function renderShareCardImage(source: Buffer): Promise<Buffer> {
  const { width, height } = GUEST_SHARE_CARD_SIZE;

  const [backdrop, foreground] = await Promise.all([
    sharp(source)
      .resize(width, height, { fit: 'cover', position: 'attention' })
      .blur(28)
      .modulate({ brightness: 0.92 })
      .toBuffer(),
    sharp(source)
      .resize({
        width,
        height: Math.round(height * COVER_HEIGHT_RATIO),
        fit: 'inside',
      })
      .toBuffer(),
  ]);

  return sharp(backdrop)
    .composite([{ input: foreground, gravity: 'center' }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}

/**
 * `/guest/[id]/cover`·`/i/[code]/cover`가 함께 쓰는 응답.
 *
 * 비공개·삭제·일시 오류 초대장이거나 쓸 사진이 없으면 서비스 기본 OG 이미지로
 * 넘긴다. 초대장 존재 여부나 비공개 사진이 카드로 새지 않는다.
 */
export async function renderGuestShareCard(
  result: GuestInvitationResult,
  requestUrl: string
): Promise<NextResponse> {
  const fallback = NextResponse.redirect(
    new URL(DEFAULT_OG_IMAGE_PATH, requestUrl)
  );
  fallback.headers.set('Cache-Control', CACHE_CONTROL);
  if (result.status !== 'ok') return fallback;

  const source = resolveGuestShareImageSource(result.payload);
  if (!source) return fallback;

  try {
    const sourceUrl = guestShareImageUrl(source, requestUrl);
    const response = await fetch(sourceUrl, {
      cache: 'no-store',
      ...(source.kind === 'template' && { redirect: 'error' as const }),
      signal: AbortSignal.timeout(SOURCE_FETCH_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`표지 이미지를 불러오지 못했습니다: ${response.status}`);
    }

    const contentType = response.headers.get('content-type')?.toLowerCase();
    if (contentType && !contentType.startsWith('image/')) {
      throw new Error(`표지 이미지가 아닙니다: ${contentType}`);
    }

    const image = await renderShareCardImage(
      Buffer.from(await response.arrayBuffer())
    );

    return new NextResponse(new Uint8Array(image), {
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(image.length),
        'Cache-Control': CACHE_CONTROL,
      },
    });
  } catch (error) {
    console.error('guest share card failed', error);
    // 이미지가 아예 빠지는 것보다 서비스 기본 OG 이미지가 낫다.
    return fallback;
  }
}
