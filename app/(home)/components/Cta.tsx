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
            Signature Invitation
          </p>

          {/* 문서 제목(h1)은 모바일 히어로에 하나만 둔다. 데스크톱 히어로는 같은 글자를
              시각 요소로만 쓰고, 검색로봇이 모바일·데스크톱에서 같은 문서로 보게 한다. */}
          <p className="text-[4em] font-black leading-tight text-text-plain select-none whitespace-nowrap">
            우리의 이야기
            <br />첫 시작은 초대장으로.
          </p>
          <p className="text-[1.5em] leading-[1.333333] font-medium text-text-plain select-none whitespace-nowrap">
            폰트·컬러·레이아웃까지, 우리만의 시그니처로 마무리해요.
          </p>
        </div>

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
