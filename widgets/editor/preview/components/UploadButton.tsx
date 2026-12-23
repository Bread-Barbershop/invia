import React, { useRef, useState } from 'react';

import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { EditorHelpCallout } from '@/components/molecules/editor-help-callout';
import type { SaveFailureInfo } from '@/features/invitation/save/saveInvitationFlow';
import DrivePermissionRequiredModal from '@/features/session/components/DrivePermissionRequiredModal';
import LoginModal from '@/features/session/components/LoginModal';
import PrivacyNoticeModal from '@/features/session/components/PrivacyNoticeModal';
import { useAuthGate } from '@/features/session/hooks/useAuthGate';
import { useConfirm } from '@/shared/hooks/useConfirm';
import { useFabricViewContext } from '@/widgets/mainPoster/context/FabricContext';

import { useSaveReview } from '../hooks/useSaveReview';
import {
  SAVE_SHORTCUT_ARIA_KEYS,
  useSaveShortcut,
} from '../hooks/useSaveShortcut';

import { SaveModal } from './SaveModal';

import type { useInvitationUpload } from '../hooks/useInvitationUpload';

type UploadButtonState = Omit<
  ReturnType<typeof useInvitationUpload>,
  'failureKind' | 'hasUnsavedChanges'
> & {
  failureKind?: SaveFailureInfo['kind'] | null;
  hasUnsavedChanges?: boolean;
};

function UploadButton({
  upload,
  compact = false,
  triggerRef,
}: {
  upload: UploadButtonState;
  compact?: boolean;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const tabRef = useRef<HTMLDivElement>(null);
  const localTrigger = useRef<HTMLButtonElement>(null);
  const saveButtonRef = triggerRef ?? localTrigger;
  const modalRef = useRef<HTMLDivElement>(null);
  const {
    handleUpload,
    isLoading,
    isFail,
    failureKind,
    isAuthRequired,
    isDraftPersisted,
    isCleaningUp,
    pendingInvitation,
    hasUnsavedChanges,
    loadingMessage,
    photoProgress,
  } = upload;
  const { confirm } = useConfirm();
  const { canvas } = useFabricViewContext();
  const { reviewBeforeSave, reviewDialog } = useSaveReview(canvas);
  const auth = useAuthGate();

  const handleClose = () => {
    if (!isLoading) {
      setIsModalOpen(false);
    }
  };

  const handleGoogleLogin = () => {
    auth.runAfterReauth(async () => {
      await handleUpload();
    });
  };

  const authDialogOpen =
    auth.isLoginOpen ||
    auth.isPrivacyNoticeOpen ||
    auth.isDrivePermissionRequiredOpen;

  // 버튼 클릭과 Ctrl+S / ⌘+S 가 완전히 같은 경로로 저장을 시작하도록 한곳에 모은다.
  const requestSave = async () => {
    const isConfirm = await reviewBeforeSave(() =>
      confirm({
        message: '저장하시겠습니까?\n다소 시간이 소요될 수 있습니다.',
        variant: 'white',
        xPosition: 'center',
        yPosition: 'center',
      })
    );
    if (!isConfirm) return;

    void handleUpload();
    setIsModalOpen(true);
  };

  // 저장 중이거나, 정리 중이거나, 저장/로그인 안내 창이 떠 있으면 단축키로 또 저장하지 않는다.
  useSaveShortcut({
    onSave: () => void requestSave(),
    enabled: !isLoading && !isCleaningUp && !isModalOpen && !authDialogOpen,
  });

  return (
    <div ref={tabRef}>
      <button
        ref={saveButtonRef}
        type="button"
        disabled={isLoading || isCleaningUp}
        aria-keyshortcuts={SAVE_SHORTCUT_ARIA_KEYS}
        title="모두 저장하기 (Ctrl+S / ⌘+S)"
        className="w-full h-11 bg-white rounded-lg shadow-edit flex-center flex-col gap-0.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={() => void requestSave()}
      >
        <span>{compact ? '저장' : '모두 저장하기'}</span>
        <kbd
          aria-hidden="true"
          className="text-[10px] font-medium leading-none tracking-wide text-text-secondary"
        >
          Ctrl+S
        </kbd>
      </button>
      <EditorHelpCallout calloutId="upload-button" targetRef={saveButtonRef} />
      {reviewDialog}
      {isModalOpen && (
        <EditorErrorBoundary
          label="저장·공유 창"
          title="저장·공유 창을 불러오지 못했어요."
          presentation="modal"
          resetKey={isModalOpen}
          onDismiss={handleClose}
          dismissLabel="닫기"
        >
          <SaveModal
            ref={modalRef}
            isLoading={isLoading}
            isFail={isFail}
            failureKind={failureKind}
            authRequired={isAuthRequired}
            isDraftPersisted={isDraftPersisted}
            onGoogleLogin={handleGoogleLogin}
            escapeDisabled={authDialogOpen}
            pendingInvitation={pendingInvitation}
            hasUnsavedChanges={hasUnsavedChanges}
            skipDashboardHandoff={Boolean(pendingInvitation?.audienceSlug)}
            loadingMessage={loadingMessage}
            photoProgress={photoProgress}
            retry={() => void handleUpload()}
            onClose={handleClose}
          />
        </EditorErrorBoundary>
      )}
      <LoginModal
        open={auth.isLoginOpen}
        isLoading={auth.isLoginPending}
        onClose={auth.closeLogin}
        onGoogleLogin={auth.loginWithGoogle}
      />
      <PrivacyNoticeModal
        open={auth.isPrivacyNoticeOpen}
        onClose={auth.closePrivacyNotice}
        onConfirm={auth.confirmPrivacyNotice}
      />
      <DrivePermissionRequiredModal
        open={auth.isDrivePermissionRequiredOpen}
        isLoading={auth.isLoginPending}
        onClose={auth.closeDrivePermissionRequired}
        onRetry={auth.retryDrivePermission}
      />
    </div>
  );
}

export default UploadButton;
