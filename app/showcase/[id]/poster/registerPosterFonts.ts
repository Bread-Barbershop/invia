import { createHash } from 'node:crypto';

import { GlobalFonts } from '@napi-rs/canvas';

import { getShowcaseFontAssetUrl } from '@/shared/data/showcaseFontAssets';
import { TEMPLATE_MEDIA_ORIGIN } from '@/shared/utils/media/templateMedia';

const FONT_PREFIX = `${TEMPLATE_MEDIA_ORIGIN}/fonts/`;
const MAX_FONT_BYTES = 10 * 1024 * 1024;
const FONT_TIMEOUT_MS = 5_000;

// 같은 서버 인스턴스에서는 진행 중인 등록과 성공 결과를 공유한다.
// 원본 Buffer는 등록 후 별도로 보관하지 않는다.
const registrations = new Map<string, Promise<boolean>>();

async function fetchAndRegister(url: string, family: string) {
  const key = url.slice(FONT_PREFIX.length);
  const match = /^([0-9a-f]{24})\.(woff2?|ttf|otf)$/.exec(key);
  if (!url.startsWith(FONT_PREFIX) || !match) return false;

  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(FONT_TIMEOUT_MS),
    // 크기가 큰 글꼴은 Next.js 데이터 캐시 대신 CDN과 인스턴스 캐시를 쓴다.
    cache: 'no-store',
  });
  const size = Number(response.headers.get('content-length'));
  if (
    response.status !== 200 ||
    !response.body ||
    response.headers.get('content-type')?.split(';')[0] !==
      `font/${match[2]}` ||
    size > MAX_FONT_BYTES
  ) {
    await response.body?.cancel();
    return false;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_FONT_BYTES) {
        await reader.cancel();
        return false;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = Buffer.concat(chunks, length);
  if (!createHash('sha256').update(bytes).digest('hex').startsWith(match[1])) {
    return false;
  }
  return Boolean(GlobalFonts.register(bytes, family));
}

function register(family: string, url: string) {
  const key = `${url}\0${family}`;
  const existing = registrations.get(key);
  if (existing) return existing;

  const pending = fetchAndRegister(url, family)
    .catch(() => false)
    .then(success => {
      if (!success) registrations.delete(key);
      return success;
    });
  registrations.set(key, pending);
  return pending;
}

/** 표지에 필요한 파일만 병렬로 등록한다. 누락 시 표지의 CDN 수명을 단축한다. */
export async function registerPosterFonts(families: Set<string>) {
  const fallback = getShowcaseFontAssetUrl('Noto Sans KR');
  const results = await Promise.all(
    Array.from(families, async family => {
      const url = getShowcaseFontAssetUrl(family);
      if (url) return register(family, url);
      if (fallback) await register(family, fallback);
      return false;
    })
  );
  return results.includes(false);
}
