'use client';

import { CloudOff, Loader2, Plus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { getDashboardLoadErrorDescription } from '@/app/dashboard/dashboardErrorMessages';
import emptyCardImage from '@/shared/assets/images/dashboard/empty-card.png';

import DashboardRefreshErrorNotice from '../carousel/DashboardRefreshErrorNotice';

import DashboardMobileInvitationItem from './DashboardMobileInvitationItem';

import type { DashboardMobileInvitationsProps } from './mobileInvitationTypes';

type DashboardMobileInvitationsPanelProps = DashboardMobileInvitationsProps & {
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  showRefreshError: boolean;
  onRetry: () => void;
  onDismissRefreshError: () => void;
};

/** 목록을 처음 불러오는 동안 자리를 지키는 뼈대. */
export function DashboardMobileSkeleton() {
  return (
    <ul
      aria-hidden="true"
      className="grid gap-3 motion-safe:animate-pulse"
      data-mobile-dashboard-skeleton
    >
      {[0, 1, 2].map(index => (
        <li
          key={index}
          className="overflow-hidden rounded-2xl border border-black/6 bg-white/80"
        >
          <div className="flex gap-3 p-3">
            <div className="h-21 w-16 shrink-0 rounded-lg bg-[#EDEDEA]" />
            <div className="flex min-w-0 flex-1 flex-col gap-2 py-1">
              <div className="h-4 w-3/4 rounded bg-[#EDEDEA]" />
              <div className="h-3 w-1/2 rounded bg-[#F1F1EF]" />
              <div className="h-3 w-2/5 rounded bg-[#F1F1EF]" />
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1.5 border-t border-black/6 px-2 py-2">
            {[0, 1, 2, 3, 4].map(cell => (
              <div key={cell} className="h-13 rounded-lg bg-[#F1F1EF]" />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** 아직 저장한 초대장이 없을 때. 데스크톱 빈 카드와 같은 문구를 쓴다. */
function DashboardMobileEmptyState() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-black/6 bg-white/90 px-6 py-10 text-center shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
      <Image src={emptyCardImage} alt="" width={96} height={96} priority />
      <p className="mt-4 font-pretendard text-[16px] font-semibold leading-5 text-text-plain">
        아직 만든 초대장이 없어요.
      </p>
      <p className="mt-1 font-pretendard text-[13px] font-medium leading-[18px] text-text-secondary">
        첫 초대장을 만들어 보세요.
      </p>
      <Link
        href="/editor"
        className="mt-5 flex h-11 w-full max-w-[260px] items-center justify-center gap-1.5 rounded-lg bg-bg-plain font-pretendard text-[14px] font-semibold leading-5 text-white transition-colors hover:bg-[#202020] active:bg-[#0D0D0D]"
      >
        <Plus className="size-4" aria-hidden="true" />
        무료로 제작하기
      </Link>
    </div>
  );
}

/** 목록을 한 번도 보여 주지 못했을 때의 오류 안내. */
function DashboardMobileErrorState({
  message,
  retrying,
  onRetry,
}: {
  message: string | null;
  retrying: boolean;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex flex-col items-center rounded-2xl border border-black/6 bg-white/90 px-6 py-10 text-center shadow-[0_2px_10px_rgba(0,0,0,0.04)]"
    >
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-[#F1F5F9]"
      >
        <CloudOff className="size-7 text-[#64748B]" strokeWidth={1.75} />
      </span>
      <h2 className="mt-4 font-pretendard text-[16px] font-semibold leading-5 text-text-plain">
        초대장을 불러오지 못했어요
      </h2>
      <p className="mt-2 font-pretendard text-[13px] font-medium leading-[18px] text-text-secondary">
        {getDashboardLoadErrorDescription(message)}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        aria-busy={retrying}
        className="mt-5 flex h-11 w-full max-w-[200px] items-center justify-center gap-1.5 rounded-lg bg-bg-plain font-pretendard text-[14px] font-semibold leading-5 text-white transition-colors hover:bg-[#202020] active:bg-[#0D0D0D] disabled:cursor-wait disabled:bg-[#8B8B8B]"
      >
        {retrying && (
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        )}
        {retrying ? '다시 불러오는 중…' : '다시 시도'}
      </button>
    </div>
  );
}

/**
 * 1340px 미만(모바일·태블릿) 대시보드.
 * 데스크톱 캐러셀 스테이지 대신 스크롤되는 세로 목록으로 같은 관리 동작을 제공한다.
 */
function DashboardMobileInvitationsPanel({
  items,
  loading,
  refreshing,
  error,
  showRefreshError,
  onRetry,
  onDismissRefreshError,
  ...actions
}: DashboardMobileInvitationsPanelProps) {
  const isEmpty = items.length === 0;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-2 sm:px-6">
      {showRefreshError && !isEmpty && (
        <DashboardRefreshErrorNotice
          retrying={refreshing}
          onRetry={onRetry}
          onDismiss={onDismissRefreshError}
        />
      )}

      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-pretendard text-[15px] font-semibold text-text-plain">
          내 초대장
        </h2>
        {!isEmpty && !loading && (
          <p
            aria-live="polite"
            className="font-pretendard text-[12px] font-medium text-text-secondary"
          >
            {items.length}개
          </p>
        )}
      </div>

      {loading ? (
        <DashboardMobileSkeleton />
      ) : isEmpty ? (
        error ? (
          <DashboardMobileErrorState
            message={error}
            retrying={refreshing}
            onRetry={onRetry}
          />
        ) : (
          <DashboardMobileEmptyState />
        )
      ) : (
        <ul className="grid gap-3" data-mobile-dashboard-list>
          {items.map(item => (
            <DashboardMobileInvitationItem
              key={item.id}
              item={item}
              {...actions}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export default DashboardMobileInvitationsPanel;
