'use client';

import { usePathname, useRouter } from 'next/navigation';

import { usePublicSession } from '@/features/session/components/PublicSessionProvider';
import { useAuthGate } from '@/features/session/hooks/useAuthGate';
import { useConfirm } from '@/shared/hooks/useConfirm';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import DrivePermissionRequiredModal from './DrivePermissionRequiredModal';
import LoginModal from './LoginModal';
import PrivacyNoticeModal from './PrivacyNoticeModal';

import type { MouseEvent } from 'react';

type HeaderAuthControlProps = {
  initialIsLoggedIn?: boolean;
};

const HEADER_ACTION_CLASS =
  'flex items-center border-b border-transparent px-2 py-[6.5px] text-[16px] font-semibold text-text-plain transition-colors enabled:hover:border-black enabled:hover:text-black disabled:opacity-50 cursor-pointer';

function HeaderAuthControl({ initialIsLoggedIn }: HeaderAuthControlProps) {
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
  const isDirty = useEditorStore(state => state.isDirty);
  const modals = (
    <>
      <LoginModal
        open={isLoginOpen}
        isLoading={isLoginPending}
        onClose={closeLogin}
        onGoogleLogin={loginWithGoogle}
      />
      <PrivacyNoticeModal
        open={isPrivacyNoticeOpen}
        onClose={closePrivacyNotice}
        onConfirm={confirmPrivacyNotice}
      />
      <DrivePermissionRequiredModal
        open={isDrivePermissionRequiredOpen}
        isLoading={isLoginPending}
        onClose={closeDrivePermissionRequired}
        onRetry={retryDrivePermission}
      />
    </>
  );

  const handleDashboardClick = async (e: MouseEvent) => {
    if (pathname.startsWith('/editor') && isDirty) {
      const isConfirm = await confirm({
        message:
          '수정된 내용이 저장되지 않을 수 있습니다.\n정말 나가시겠습니까?',
        variant: 'white',
        yPosition: 'center',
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
      });

      if (!isConfirm) return;
    }

    await logout();
  };

  if (publicSession && publicSession.isLoggedIn === null) {
    if (!publicSession.failed) {
      // 세션 확인 전에도 로그인 상태 버튼과 같은 크기의 자리를 유지해
      // 버튼이 뒤늦게 나타나며 헤더가 흔들리지 않게 한다.
      return (
        <>
          <span
            role="status"
            aria-label="로그인 상태 확인 중"
            aria-busy="true"
            className={`${HEADER_ACTION_CLASS} invisible`}
          >
            My Page
          </span>
          <span
            aria-hidden="true"
            className={`${HEADER_ACTION_CLASS} invisible`}
          >
            Logout
          </span>
        </>
      );
    }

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
          aria-busy={isBusy}
          aria-label="My Page (마이페이지로 이동)"
          className={HEADER_ACTION_CLASS}
        >
          My Page
        </button>
        <button
          type="button"
          onClick={handleLogoutClick}
          disabled={isBusy}
          className={HEADER_ACTION_CLASS}
        >
          Logout
        </button>
        {modals}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={login}
        disabled={isBusy}
        className={HEADER_ACTION_CLASS}
      >
        Login
      </button>
      {modals}
    </>
  );
}

export default HeaderAuthControl;
