'use client';

import Image from 'next/image';
import Link from 'next/link';

import DrivePermissionRequiredModal from '@/features/session/components/DrivePermissionRequiredModal';
import LoginModal from '@/features/session/components/LoginModal';
import PrivacyNoticeModal from '@/features/session/components/PrivacyNoticeModal';
import { useAuthGate } from '@/features/session/hooks/useAuthGate';
import homeBackgroundImage from '@/shared/assets/images/home/home-background.webp';
import InviaLogo from '@/shared/assets/logo/invia-logo.svg';
import InviaSimpleLogo3d from '@/shared/assets/logo/invia-simple-logo-3d.png';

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
          <Image
            src={InviaSimpleLogo3d}
            alt=""
            width={88}
            height={88}
            className="block h-[88px] w-[88px] shrink-0"
            priority
          />

          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-[20px] font-semibold leading-[1.4]">
              Invia 로그인
            </h1>
            <p className="text-[14px] leading-[1.5] text-black/60">
              Google 계정으로 로그인하고
              <br />
              초대장을 만들어 보세요.
            </p>
          </div>

          <button
            type="button"
            onClick={login}
            className="flex h-11 w-full cursor-pointer items-center justify-center rounded-[8px] bg-white px-2 py-1.5 text-[15px] font-medium text-[#111827] ring-1 ring-[#EBEBEB] ring-inset hover:bg-[#FAFAFB] active:bg-[#F5F8FF]"
          >
            Google로 계속하기
          </button>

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
