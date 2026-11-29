import 'server-only';

import { notFound } from 'next/navigation';
import { cache } from 'react';

import {
  isShortUrlStoreConfigured,
  resolveShortCode,
} from '@/app/api/short-url/_lib/shortUrlStore';
import { PrintInvitationShell } from '@/app/guest/[id]/print/PrintInvitationShell';
import {
  getGuestAudienceSlug,
  type GuestInvitationResult,
  type GuestSearchParams,
  loadGuestInvitation,
} from '@/app/guest/[id]/server/loadGuestInvitation';
import { buildAudienceGuestUrl } from '@/features/invitation/audiences/model';

import type { Metadata } from 'next';

import '@/app/guest/[id]/print/invitationPrint.css';

type ShortGuestPrintPageProps = {
  params: Promise<{ code: string }>;
  searchParams?: GuestSearchParams;
};

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '인쇄용 초대장',
  robots: { index: false, follow: false },
};

// 짧은 링크(/i/[code])는 원본 주소로 되돌린 뒤 같은 초대장을 읽는다.
const loadShortGuestInvitation = cache(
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

export default async function ShortGuestPrintPage({
  params,
  searchParams,
}: ShortGuestPrintPageProps) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const audienceSlug = getGuestAudienceSlug(query?.to);
  const result = await loadShortGuestInvitation(code, audienceSlug);

  if (result.status === 'not-found' || result.status === 'missing-short-code') {
    notFound();
  }

  const guestPath = `/i/${encodeURIComponent(code)}`;

  return (
    <PrintInvitationShell
      result={result}
      invitationHref={buildAudienceGuestUrl(guestPath, audienceSlug ?? null)}
      retryHref={buildAudienceGuestUrl(
        `${guestPath}/print`,
        audienceSlug ?? null
      )}
    />
  );
}
