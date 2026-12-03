import 'server-only';

import { cache } from 'react';

import {
  isShortUrlStoreConfigured,
  resolveShortCode,
} from '@/app/api/short-url/_lib/shortUrlStore';
import {
  type GuestInvitationResult,
  loadGuestInvitation,
} from '@/app/guest/[id]/server/loadGuestInvitation';

/**
 * 짧은 링크(`/i/[code]`)의 코드를 공개 초대장 파일로 풀어 하객 데이터를 읽는다.
 * 페이지 렌더와 공유 카드(`/i/[code]/cover`)가 같은 경로를 공유한다.
 */
export const loadShortGuestInvitation = cache(
  async (
    code: string,
    audienceSlug: string | null | undefined
  ): Promise<GuestInvitationResult> => {
    if (audienceSlug === null) return { status: 'invalid-audience' };

    let dataJsonFileId: string | null;
    try {
      dataJsonFileId = await resolveShortCode(code);
    } catch {
      return {
        status: audienceSlug ? 'audience-unavailable' : 'missing-short-code',
      };
    }
    if (!dataJsonFileId) {
      if (!audienceSlug) return { status: 'missing-short-code' };
      return {
        status: isShortUrlStoreConfigured()
          ? 'invalid-audience'
          : 'audience-unavailable',
      };
    }

    return loadGuestInvitation(dataJsonFileId, audienceSlug);
  }
);
