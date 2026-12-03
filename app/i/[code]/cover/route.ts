import { renderGuestShareCard } from '@/app/guest/[id]/server/guestShareCard';
import { getGuestAudienceSlug } from '@/app/guest/[id]/server/loadGuestInvitation';

import { loadShortGuestInvitation } from '../server/loadShortGuestInvitation';

/** 요청 시점에 초대장 표지를 읽어 카드를 그린다. */
export const dynamic = 'force-dynamic';

/**
 * `/i/[code]` 짧은 링크의 미리보기 카드 (1200×630 JPEG).
 * `/guest/[id]/cover`와 같은 규칙으로 표지를 다시 그린다.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const to = new URL(request.url).searchParams.get('to') ?? undefined;
  const audienceSlug = getGuestAudienceSlug(to);
  const result = await loadShortGuestInvitation(code, audienceSlug);

  return renderGuestShareCard(result, request.url);
}
