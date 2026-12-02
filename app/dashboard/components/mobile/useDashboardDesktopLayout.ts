'use client';

import { useSyncExternalStore } from 'react';

import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';

const DESKTOP_QUERY = `(min-width: ${DESKTOP_CONTENT_MIN_WIDTH}px)`;

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }

  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia(DESKTOP_QUERY).matches;
}

// 서버 렌더링에서는 화면 폭을 알 수 없으므로 데스크톱 레이아웃으로 그린다.
// (서버 HTML과 첫 클라이언트 렌더가 같아야 하이드레이션 경고가 없다.)
function getServerSnapshot() {
  return true;
}

/**
 * 지금 화면이 데스크톱 대시보드(1340px 이상) 레이아웃을 써야 하는지 알려 준다.
 * 두 레이아웃이 카드 관리 버튼을 동시에 그리면 스크린리더와 테스트에서 같은
 * 버튼이 두 번 잡히므로, 한쪽만 실제로 렌더한다.
 */
export function useDashboardDesktopLayout() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
