'use client';

import Link from 'next/link';

import DrivePermissionRequiredModal from '@/features/session/components/DrivePermissionRequiredModal';
import GoogleLoginButton from '@/features/session/components/GoogleLoginButton';
import LoginIntro from '@/features/session/components/LoginIntro';
import LoginModal from '@/features/session/components/LoginModal';
import PrivacyNoticeModal from '@/features/session/components/PrivacyNoticeModal';
import { useAuthGate } from '@/features/session/hooks/useAuthGate';
import homeBackgroundImage from '@/shared/assets/images/home/home-background.webp';
import InviaLogo from '@/shared/assets/logo/invia-logo.svg';

// 홈 화면의 로그인 진입과 같은 컴포넌트·흐름(개인정보 안내 → Google 로그인)을
// 그대로 쓰되, /login 으로 바로 들어온 사용자를 위한 화면을 보여 준다.
function LoginEntry() {
  const {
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
  } = useAuthGate();

  return (
    <div className="relative isolate grid min-h-dvh grid-rows-[auto_1fr] overflow-hidden text-[#171717]">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${homeBackgroundImage.src})` }}
      />

      <header className="relative z-30 flex h-14 items-center bg-transparent px-4 sm:px-10">
        <Link
          href="/"
          aria-label="Invia 홈으로 이동"
          className="flex h-full cursor-pointer items-center px-6 max-lg:px-0"
        >
          <InviaLogo
            className="block h-[23px] w-[92px] shrink-0"
            aria-label="Invia"
            role="img"
          />
        </Link>
      </header>

      <main className="relative mx-auto flex w-full max-w-7xl items-center justify-center px-5 py-14 sm:px-8">
        <section className="flex w-[min(392px,100%)] flex-col items-center gap-6 rounded-[12px] bg-white p-6 shadow-xl ring-1 ring-black/5">
          {/* 로그인 창과 같은 로고·제목·안내·버튼을 쓴다. */}
          <LoginIntro as="h1" />

          <GoogleLoginButton onClick={login} />

          <Link
            href="/"
            className="text-[14px] text-black/50 underline-offset-2 hover:text-black/70 hover:underline"
          >
            홈으로 돌아가기
          </Link>
        </section>
      </main>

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
    </div>
  );
}

export default LoginEntry;
