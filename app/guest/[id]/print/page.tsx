import 'server-only';

import { notFound } from 'next/navigation';

import { buildAudienceGuestUrl } from '@/features/invitation/audiences/model';

import {
  getGuestAudienceSlug,
  type GuestSearchParams,
  loadGuestInvitation,
} from '../server/loadGuestInvitation';

import { PrintInvitationShell } from './PrintInvitationShell';

import type { Metadata } from 'next';

import './invitationPrint.css';

type GuestPrintPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: GuestSearchParams;
};

export const dynamic = 'force-dynamic';

// 인쇄용 화면은 검색·공유 대상이 아니고, 원본 초대장이 정식 주소다.
export const metadata: Metadata = {
  title: '인쇄용 초대장',
  robots: { index: false, follow: false },
};

export default async function GuestPrintPage({
  params,
  searchParams,
}: GuestPrintPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const audienceSlug = getGuestAudienceSlug(query?.to);
  const result = await loadGuestInvitation(id, audienceSlug);

  if (result.status === 'not-found' || result.status === 'missing-short-code') {
    notFound();
  }

  const guestPath = `/guest/${encodeURIComponent(id)}`;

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
