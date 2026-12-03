import { renderGuestShareCard } from '@/app/guest/[id]/server/guestShareCard';
import {
  getGuestAudienceSlug,
  loadGuestInvitation,
} from '@/app/guest/[id]/server/loadGuestInvitation';

/** 요청 시점에 초대장 표지를 읽어 카드를 그린다. */
export const dynamic = 'force-dynamic';

/**
 * `/guest/[id]` 링크 미리보기 카드 (1200×630 JPEG).
 *
 * 사용자가 공유 썸네일을 지정하지 않아도 하객이 보는 표지가 카카오톡 카드에
 * 보이도록 표지를 JPEG로 다시 그린다. 비공개 초대장은 표지를 내보내지 않고
 * 서비스 기본 OG 이미지로 넘긴다.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const to = new URL(request.url).searchParams.get('to') ?? undefined;
  const audienceSlug = getGuestAudienceSlug(to);
  const result = await loadGuestInvitation(id, audienceSlug);

  return renderGuestShareCard(result, request.url);
}
