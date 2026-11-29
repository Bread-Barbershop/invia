import { renderGuestInvitationRoute } from '../server/renderGuestInvitationRoute';

import { PrintInvitationActions } from './PrintInvitationActions';

import type { GuestInvitationResult } from '../server/loadGuestInvitation';

type PrintInvitationShellProps = {
  result: GuestInvitationResult;
  /** 인쇄 대상이 아니거나 인쇄를 마쳤을 때 돌아갈 초대장 주소 */
  invitationHref: string;
  /** 접근할 수 없을 때 다시 시도할 주소 */
  retryHref: string;
};

/**
 * 인쇄용 초대장 화면. 하객 화면과 같은 초대장을 그대로 쓰고,
 * 인쇄 바(새 탭 안내·인쇄하기)만 위에 얹는다.
 */
export function PrintInvitationShell({
  result,
  invitationHref,
  retryHref,
}: PrintInvitationShellProps) {
  return (
    <div className="invitation-print">
      <PrintInvitationActions
        printable={result.status === 'ok'}
        invitationHref={invitationHref}
      />
      {renderGuestInvitationRoute(result, retryHref)}
    </div>
  );
}
