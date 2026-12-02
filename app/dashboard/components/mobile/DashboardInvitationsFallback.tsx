'use client';

import DashboardCarouselSkeleton from '../carousel/DashboardCarouselSkeleton';

import {
  DashboardMobileSkeleton,
} from './DashboardMobileInvitationsPanel';
import { useDashboardDesktopLayout } from './useDashboardDesktopLayout';

/**
 * 서버 컴포넌트(DashboardInvitations)를 기다리는 동안 보이는 자리.
 * 1340px 미만에서는 1340px 스테이지 뼈대가 아니라 목록 뼈대를 보여 준다.
 */
function DashboardInvitationsFallback() {
  const isDesktopLayout = useDashboardDesktopLayout();

  if (isDesktopLayout) {
    return (
      <div className="hidden w-full min-[1340px]:block">
        <DashboardCarouselSkeleton />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-1 flex-col min-[1340px]:hidden">
      <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-2 sm:px-6">
        <div className="mb-3 h-4 w-20 rounded bg-[#EDEDEA]" />
        <DashboardMobileSkeleton />
      </div>
    </div>
  );
}

export default DashboardInvitationsFallback;
