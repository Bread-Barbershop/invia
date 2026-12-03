'use client';

import Link from 'next/link';

import { useViewportScale } from '@/shared/hooks/useViewportScale';

import DashboardCreateInvitationButton from './DashboardCreateInvitationButton';
import DashboardTitle from './DashboardTitle';

/**
 * 대시보드 상단 제목/제작 버튼.
 * 1340px 이상에서는 화면 오른쪽에 떠 있는 기존 패널을, 그 미만(모바일·태블릿)에서는
 * 문서 흐름 안에 놓이는 컴팩트 헤더를 보여 준다. 예전에는 고정 패널이 390px 화면
 * 밖으로 밀려 '내 초대장'이 보이지 않았다.
 */
function DashboardTitleActions() {
  const scale = useViewportScale();

  return (
    <>
      <header className="flex w-full items-center justify-between gap-3 px-5 pt-4 pb-1 min-[1340px]:hidden">
        <div className="min-w-0">
          <p className="font-pretendard text-[11px] font-semibold uppercase tracking-[0.16em] text-text-secondary">
            Archive
          </p>
          <h1 className="font-pretendard text-[26px] font-black leading-[1.15] text-text-plain">
            내 초대장
          </h1>
          <p className="mt-1 font-pretendard text-[12px] font-medium leading-4 text-text-secondary">
            저장한 초대장을 다시 편집하거나 사용할 수 있어요.
          </p>
        </div>
        <Link
          href="/editor"
          className="flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#121212] px-4 font-pretendard text-[13px] font-semibold text-white transition-colors hover:bg-[#202020] active:scale-95 active:bg-[#0D0D0D]"
        >
          새 초대장
        </Link>
      </header>

      <div
        className="pointer-events-none fixed z-10 hidden flex-col items-end min-[1340px]:flex"
        style={{ right: '2.5rem', top: '30%' }}
      >
        <section
          className="flex origin-top-right flex-col items-end gap-10"
          style={{ transform: `scale(${scale})` }}
        >
          <DashboardTitle />
          <DashboardCreateInvitationButton />
        </section>
      </div>
    </>
  );
}

export default DashboardTitleActions;
