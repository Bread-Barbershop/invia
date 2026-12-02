import 'server-only';

import { guestInvitationMetadata } from '@/app/guest/[id]/server/guestInvitationMetadata';
import {
  getGuestAudienceSlug,
  type GuestSearchParams,
} from '@/app/guest/[id]/server/loadGuestInvitation';
import { renderGuestInvitationRoute } from '@/app/guest/[id]/server/renderGuestInvitationRoute';
import { buildAudienceGuestUrl } from '@/features/invitation/audiences/model';

import { loadShortGuestInvitation } from './server/loadShortGuestInvitation';

type ShortGuestPageProps = {
  params: Promise<{ code: string }>;
  searchParams?: GuestSearchParams;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
  searchParams,
}: ShortGuestPageProps) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const audienceSlug = getGuestAudienceSlug(query?.to);
  return guestInvitationMetadata(
    loadShortGuestInvitation(code, audienceSlug),
    {
      cardPath: `/i/${encodeURIComponent(code)}`,
      ...(typeof audienceSlug === 'string' && { audience: audienceSlug }),
    }
  );
}

export default async function ShortGuestPage({
  params,
  searchParams,
}: ShortGuestPageProps) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const audienceSlug = getGuestAudienceSlug(query?.to);
  const result = await loadShortGuestInvitation(code, audienceSlug);

  return renderGuestInvitationRoute(
    result,
    buildAudienceGuestUrl(
      `/i/${encodeURIComponent(code)}`,
      audienceSlug ?? null
    )
  );
}
