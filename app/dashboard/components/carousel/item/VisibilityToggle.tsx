import { ChevronDown } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';

import { getInvitationVisibilityLabel } from '@/app/dashboard/utils/invitationCardA11y';
import Confirm from '@/components/molecules/confirm/Confirm';
import type { AudienceVisibilityStatus } from '@/features/invitation/audiences/visibility';

type VisibilityToggleProps = {
  hasAudienceGroups?: boolean;
  audienceVisibility?: AudienceVisibilityStatus;
  invitationTitle: string;
  isPublished: boolean;
  disabled?: boolean;
  isBusy?: boolean;
  hasError?: boolean;
  onToggle?: () => void;
};

/**
 * 카드의 공개 상태 컨트롤 — 모든 카드가 **같은 하나의 컨트롤**을 쓴다.
 *
 * 예전에는 하객 그룹이 없는 카드는 '공개/비공개' 토글 트랙을, 하객 그룹이 있는
 * 카드는 '공개 범위 설정' 드롭다운 모양 버튼을 써서 같은 상태가 카드마다 다르게
 * 보였다(QA 2026-12-13). 지금은 두 경우 모두 이 컴포넌트의 칩 하나를 쓰고,
 * - 상태 글자('공개'·'비공개'·'일부 공개'·'설정 확인')와 색 점으로 현재 공개
 *   상태를 보여 준다(하객 그룹이 있으면 '일부 공개' 같은 실제 범위가 그대로 보인다).
 * - 하객 그룹이 있는 카드는 이 칩을 누르면 공개 범위 설정 대화상자가 열린다
 *   (기존 동작 그대로). 대화상자를 연다는 표시로만 화살표를 덧붙인다.
 * - 하객 그룹이 없으면 칩을 누르는 즉시 공개/비공개가 바뀌고, 공개 → 비공개는
 *   기존과 같이 확인을 한 번 받는다.
 *
 * 바꾸는 것은 컨트롤의 생김새뿐이다. 어떤 요청을 보내는지(저장 값·API·확인 절차)는
 * 이 컴포넌트 밖의 핸들러가 그대로 담당하므로 동작은 예전과 같다.
 */
function VisibilityToggle({
  hasAudienceGroups,
  audienceVisibility,
  invitationTitle,
  isPublished,
  disabled = false,
  isBusy = false,
  hasError = false,
  onToggle,
}: VisibilityToggleProps) {
  const label = getInvitationVisibilityLabel(isPublished, audienceVisibility);
  // 하객 그룹이 있으면 공개 범위 설정 대화상자를 연다(동작 변경 없음).
  const opensAudienceDialog = Boolean(hasAudienceGroups);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeConfirm = useCallback(() => setConfirmOpen(false), []);

  // 색 점은 예전 토글 트랙의 색 언어를 그대로 이어받는다(공개=파랑, 비공개=빨강).
  const dotColor =
    label === '공개' ? '#1F72EF' : label === '비공개' ? '#FF5C5C' : '#8B8B8B';

  return (
    <>
      <button
        type="button"
        // 모든 카드가 이 컨트롤 하나를 쓴다는 표식(테스트·QA 확인용).
        data-visibility-control="chip"
        disabled={disabled}
        aria-label={
          opensAudienceDialog ? `공개 범위 설정 · ${label}` : label
        }
        aria-pressed={opensAudienceDialog ? undefined : isPublished}
        aria-busy={isBusy}
        aria-haspopup={opensAudienceDialog || isPublished ? 'dialog' : undefined}
        onClick={event => {
          event.stopPropagation();
          if (disabled) return;
          if (opensAudienceDialog) {
            event.currentTarget.focus();
            onToggle?.();
            return;
          }
          if (isPublished) {
            event.currentTarget.focus();
            setConfirmOpen(true);
          } else {
            onToggle?.();
          }
        }}
        className={`dashboard-visibility-control inline-flex min-h-8 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 font-pretendard text-xs font-semibold whitespace-nowrap text-text-plain disabled:cursor-not-allowed disabled:opacity-60 ${
          hasError ? 'dashboard-visibility-control--error' : ''
        }`}
      >
        <span
          aria-hidden="true"
          className="h-[6px] w-[6px] shrink-0 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
        <span>{label}</span>
        {isBusy && (
          <span
            aria-hidden="true"
            className="h-[12px] w-[12px] animate-spin rounded-full border-[2px] border-current/25 border-t-current"
          />
        )}
        {opensAudienceDialog && <ChevronDown size={14} aria-hidden="true" />}
      </button>

      {confirmOpen && (
        <Confirm
          ref={dialogRef}
          message={`‘${invitationTitle}’ 전체를 비공개로 전환할까요?`}
          description="기본 초대장과 모든 하객 그룹이 함께 비공개로 바뀌어요. 다시 공개할 때까지 이미 보낸 링크로도 초대장을 볼 수 없어요."
          confirmText="전체 비공개로 전환"
          cancelText="취소"
          confirmTone="danger"
          initialFocus="cancel"
          variant="white"
          yPosition="center"
          actionButtonClassName="w-auto min-w-[66px] whitespace-nowrap px-3"
          onClose={closeConfirm}
          onCancel={closeConfirm}
          onConfirm={() => {
            closeConfirm();
            if (isPublished && !disabled) onToggle?.();
          }}
        />
      )}

      <style>{`
        @keyframes dashboard-visibility-control-shake {
          0%, 100% { transform: translateX(0); }
          20%       { transform: translateX(-2px); }
          40%       { transform: translateX(2px); }
          60%       { transform: translateX(-1px); }
          80%       { transform: translateX(1px); }
        }
        .dashboard-visibility-control--error {
          animation: dashboard-visibility-control-shake 260ms ease-in-out;
        }
      `}</style>
    </>
  );
}

export default VisibilityToggle;
