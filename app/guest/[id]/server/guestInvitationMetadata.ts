import 'server-only';

import { hideCustomShareText } from '@/features/invitation/privacy/settings';
import { eventShareFallback } from '@/shared/utils/invitationTitle';
import {
  resolveInvitationShareTitles,
  resolveShareDescription,
  resolveShareImageUrl,
} from '@/shared/utils/shareUrlDefaults';

import { resolveGuestShareImageSource } from './guestShareCard';

import type { GuestInvitationResult } from './loadGuestInvitation';
import type { NormalizedGuestPayload } from '../validation/parseGuestPayload';
import type { Metadata } from 'next';

const noindexRobots = {
  index: false,
  follow: false,
  nocache: true,
} satisfies NonNullable<Metadata['robots']>;

type GuestInvitationMetadataOptions = {
  /**
   * 공유 카드 이미지 경로 접두. 예: `/guest/<id>`, `/i/<code>`.
   * 없으면 예전처럼 기본 OG 이미지만 쓴다.
   */
  cardPath?: string;
  /** 초대장 그룹 링크(`?to=`)로 들어왔을 때, 같은 그룹 표지를 카드로 쓴다. */
  audience?: string;
};

/**
 * 링크 미리보기 이미지.
 *
 * 사용자가 공유 썸네일을 직접 지정했으면 그 이미지를 그대로 쓰고, 비어 있으면
 * 초대장 표지·첫 사진을 1200×630 JPEG로 그려 주는 카드 주소를 쓴다.
 * 초대장에 쓸 사진이 하나도 없을 때만 서비스 기본 OG 이미지로 돌아간다.
 */
function resolveGuestInvitationShareImage(
  payload: NormalizedGuestPayload,
  options: GuestInvitationMetadataOptions
): string {
  const customImageFileId = payload.shareUrl?.urlImage?.[0]?.trim();
  if (customImageFileId) return resolveShareImageUrl(customImageFileId);

  if (!options.cardPath) return resolveShareImageUrl();
  if (!resolveGuestShareImageSource(payload)) return resolveShareImageUrl();

  const cardPath = `${options.cardPath}/cover`;
  return options.audience
    ? `${cardPath}?to=${encodeURIComponent(options.audience)}`
    : cardPath;
}

export async function guestInvitationMetadata(
  result: Promise<GuestInvitationResult>,
  options: GuestInvitationMetadataOptions = {}
): Promise<Metadata> {
  try {
    const invitation = await result;
    if (invitation.status !== 'ok') return { robots: noindexRobots };

    const shareUrl = invitation.payload.shareUrl;
    const { linkTitle: title } = resolveInvitationShareTitles(shareUrl);
    const description = resolveShareDescription(shareUrl?.urlDescription);
    const images = resolveGuestInvitationShareImage(invitation.payload, options);
    const hideText = hideCustomShareText(new Set(invitation.payload.activePrivacyFields));
    const displayTitle = (!hideText && eventShareFallback(shareUrl, invitation.payload.blocks)) || title;

    return {
      title: displayTitle,
      description,
      robots: noindexRobots,
      openGraph: { title: displayTitle, description, images },
      twitter: { card: 'summary_large_image', title: displayTitle, description, images },
      icons: { icon: '/favicon.ico' },
    };
  } catch {
    return { robots: noindexRobots };
  }
}
