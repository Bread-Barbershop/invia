'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';
import { usePublicSession } from '@/features/session/components/PublicSessionProvider';
import { useAuthGate } from '@/features/session/hooks/useAuthGate';
import { useConfirm } from '@/shared/hooks/useConfirm';
import { useEditorDirtyStore } from '@/shared/store/useEditorDirtyStore';

import DashboardNavLabel from './DashboardNavLabel';
import DrivePermissionRequiredModal from './DrivePermissionRequiredModal';
import LoginModal from './LoginModal';

const PrivacyNoticeModal = createEditorDynamic(
  () => import('./PrivacyNoticeModal'),
  {
    label: '개인정보 안내',
    title: '개인정보 안내를 불러오지 못했어요.',
    presentation: 'modal',
    className: 'w-[335px] max-w-[calc(100vw-32px)]',
    loading: null,
  }
);

import type { MouseEvent } from 'react';

type HeaderAuthControlProps = {
  initialIsLoggedIn?: boolean;
  responsive?: boolean;
  onAction?: () => void;
};

const HEADER_ACTION_CLASS =
  'flex items-center border-b border-transparent px-2 py-[6.5px] text-[16px] font-semibold text-text-plain transition-colors enabled:hover:border-black enabled:hover:text-black disabled:opacity-50 cursor-pointer';

function HeaderAuthControl({
  initialIsLoggedIn,
  responsive = false,
  onAction,
}: HeaderAuthControlProps) {
  const router = useRouter();
  const publicSession = usePublicSession();
  const {
    isLoggedIn,
    isBusy,
    isLoginOpen,
    isLoginPending,
    isPrivacyNoticeOpen,
    isDrivePermissionRequiredOpen,
    login,
    closeLogin,
    closePrivacyNotice,
    confirmPrivacyNotice,
    closeDrivePermissionRequired,
    loginWithGoogle,
    retryDrivePermission,
    logout,
    runAfterAuth,
  } = useAuthGate({ initialIsLoggedIn });
  const pathname = usePathname();
  const { confirm } = useConfirm();
  const isDirty = useEditorDirtyStore(state => state.isDirty);
  const [hasOpenedPrivacy, setHasOpenedPrivacy] = useState(isPrivacyNoticeOpen);
  if (isPrivacyNoticeOpen && !hasOpenedPrivacy) {
    setHasOpenedPrivacy(true);
  }
  const modals = (
    <>
      <LoginModal
        open={isLoginOpen}
        isLoading={isLoginPending}
        onClose={closeLogin}
        onGoogleLogin={loginWithGoogle}
      />
      {hasOpenedPrivacy && (
        <PrivacyNoticeModal
          open={isPrivacyNoticeOpen}
          onClose={closePrivacyNotice}
          onConfirm={confirmPrivacyNotice}
          onErrorDismiss={closePrivacyNotice}
          errorDismissLabel="닫기"
          errorResetKey={isPrivacyNoticeOpen}
        />
      )}
      <DrivePermissionRequiredModal
        open={isDrivePermissionRequiredOpen}
        isLoading={isLoginPending}
        onClose={closeDrivePermissionRequired}
        onRetry={retryDrivePermission}
      />
    </>
  );

  const handleDashboardClick = async (e: MouseEvent) => {
    onAction?.();
    if (pathname.startsWith('/editor') && isDirty) {
      const isConfirm = await confirm({
        message:
          '수정된 내용이 저장되지 않을 수 있습니다.\n정말 나가시겠습니까?',
        variant: 'white',
        yPosition: 'center',
        tone: 'danger',
      });
      if (!isConfirm) {
        e.preventDefault();
        return;
      }
      runAfterAuth(() => router.push('/dashboard'));
    } else {
      runAfterAuth(() => router.push('/dashboard'));
    }
  };

  const handleLogoutClick = async () => {
    if (pathname.startsWith('/editor') && isDirty) {
      const isConfirm = await confirm({
        message:
          '수정된 내용이 저장되지 않을 수 있습니다.\n정말 나가시겠습니까?',
        variant: 'white',
        yPosition: 'center',
        tone: 'danger',
      });

      if (!isConfirm) return;
    }

    onAction?.();
    await logout();
  };

  if (publicSession && publicSession.isLoggedIn === null) {
    if (!publicSession.failed) return null;

    return (
      <button
        type="button"
        onClick={() => void publicSession.checkSession()}
        className={HEADER_ACTION_CLASS}
      >
        다시 시도
      </button>
    );
  }

  if (isLoggedIn) {
    return (
      <>
        <button
          type="button"
          onClick={handleDashboardClick}
          disabled={isBusy}
          aria-current={pathname === '/dashboard' ? 'page' : undefined}
          className={HEADER_ACTION_CLASS}
        >
          <DashboardNavLabel item="/dashboard" responsive={responsive}>
            My Page<span className="sr-only"> (마이페이지로 이동)</span>
          </DashboardNavLabel>
        </button>
        <button
          type="button"
          onClick={handleLogoutClick}
          disabled={isBusy}
          className={HEADER_ACTION_CLASS}
        >
          <DashboardNavLabel item="logout" responsive={responsive}>
            Logout
          </DashboardNavLabel>
        </button>
        {modals}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          onAction?.();
          login();
        }}
        disabled={isBusy}
        className={HEADER_ACTION_CLASS}
      >
        <DashboardNavLabel item="login" responsive={responsive}>
          Login
        </DashboardNavLabel>
      </button>
      {modals}
    </>
  );
}

export default HeaderAuthControl;
