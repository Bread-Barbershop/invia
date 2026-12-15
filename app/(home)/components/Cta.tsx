'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import DrivePermissionRequiredModal from '@/features/session/components/DrivePermissionRequiredModal';
import LoginModal from '@/features/session/components/LoginModal';
import PrivacyNoticeModal from '@/features/session/components/PrivacyNoticeModal';
import { useAuthGate } from '@/features/session/hooks/useAuthGate';

import type { MouseEvent } from 'react';

type CtaProps = {
  initialIsLoggedIn?: boolean;
};

function Cta({ initialIsLoggedIn }: CtaProps) {
  const router = useRouter();
  const {
    isBusy,
    isLoginOpen,
    isLoginPending,
    isPrivacyNoticeOpen,
    isDrivePermissionRequiredOpen,
    closeLogin,
    closePrivacyNotice,
    confirmPrivacyNotice,
    closeDrivePermissionRequired,
    loginWithGoogle,
    retryDrivePermission,
    runAfterAuth,
  } = useAuthGate({ initialIsLoggedIn });

  const handleStart = (event: MouseEvent<HTMLAnchorElement>) => {
    // 새 탭·새 창으로 열기(Ctrl/Cmd/Shift/휠 클릭)는 브라우저 기본 동작에 맡긴다.
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    if (isBusy) return;
    runAfterAuth(() => {
      router.push('/editor');
    });
  };

  return (
    <>
      {/* At the 1920px design width, 1em is 16px. CSS sizes the first paint too. */}
      <section className="flex flex-col gap-[2.5em] text-[length:min(1rem,calc(100vw/120))]">
        <div
          className="
          pointer-events-auto
          inline-flex w-fit flex-col gap-[0.5em] rounded-[2em] p-[2em]
          bg-white/6 backdrop-blur-xs
          border-x border-white/30
          shadow-2xl
          supports-backdrop-filter:bg-white/6
        "
          style={{
            boxShadow: 'inset 8px 8px 16px rgba(0, 0, 0, 0.06)',
          }}
        >
          <p className="text-[1.5em] leading-[1.333333] font-medium text-text-plain select-none">
            제작부터 공유까지 무료
          </p>

          <p
            aria-hidden="true"
            className="text-[4em] font-black leading-tight text-text-plain select-none whitespace-nowrap"
          >
            우리의 이야기
            <br />첫 시작은 초대장으로.
          </p>
          <p className="text-[1.5em] leading-[1.333333] font-medium text-text-plain select-none whitespace-nowrap">
            초대장과 사진은 내 Google Drive에 저장돼요.
          </p>
        </div>

        <div className="flex items-center gap-[1.5em]">
          <Link
            href="/editor"
            onClick={handleStart}
            aria-disabled={isBusy || undefined}
            className="
          pointer-events-auto
          flex h-[3.3125em] w-[13.375em] items-center justify-center rounded-full
          bg-bg-plain font-medium text-white
          transition-[background-color,scale] hover:bg-[#202020] active:scale-95 active:bg-[#0D0D0D] cursor-pointer
          aria-disabled:pointer-events-none aria-disabled:opacity-60
        "
          >
            <span className="text-[1.5em] leading-[1.333333]">
              무료로 제작하기
            </span>
          </Link>
          <Link
            href="/wedding"
            className="pointer-events-auto inline-flex min-h-11 items-center rounded-md px-2 text-[1.25em] font-semibold text-text-plain underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            모바일 청첩장
          </Link>
        </div>
      </section>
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
}

export default Cta;
