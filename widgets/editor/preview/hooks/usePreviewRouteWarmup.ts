'use client';

import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { useCallback, useContext, useEffect, useRef } from 'react';

import { INVITATION_PREVIEW_PATH } from '@/features/invitation/preview/previewSnapshot';

/**
 * 미리보기는 iframe으로 `/preview/invitation` 라우트를 새로 여는 방식이라,
 * 처음 열 때 그 라우트의 스크립트(약 570KB gzip)를 그 자리에서 받아야 한다.
 * 네트워크가 느린 환경에서는 이 다운로드가 40초 가까이 걸려 미리보기가 실패한다.
 * 편집기 첫 화면을 방해하지 않도록 유휴 시간에, 그리고 사용자가 미리보기 버튼에
 * 다가갈 때 미리 받아 두어 클릭 이후에는 캐시에서 바로 뜨게 한다.
 */
const IDLE_PREFETCH_DELAY_MS = 2_000;

type IdleWindow = Window & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout: number }
  ) => number;
  cancelIdleCallback?: (handle: number) => void;
};

function scheduleWhenIdle(task: () => void) {
  if (typeof window === 'undefined') return () => {};
  const idleWindow = window as IdleWindow;

  if (typeof idleWindow.requestIdleCallback === 'function') {
    const handle = idleWindow.requestIdleCallback(task, {
      timeout: IDLE_PREFETCH_DELAY_MS,
    });
    return () => idleWindow.cancelIdleCallback?.(handle);
  }

  const handle = window.setTimeout(task, IDLE_PREFETCH_DELAY_MS);
  return () => window.clearTimeout(handle);
}

/**
 * 편집기에서 미리보기 라우트를 미리 받아 두는 함수를 돌려준다.
 * 반환값은 버튼 hover/포커스나 미리보기 시작 시점에 바로 호출해도 된다.
 *
 * `useRouter()` 는 앱 라우터가 마운트되지 않은 화면(단위 테스트·다른 진입점)에서
 * 예외를 던지므로, 라우터 컨텍스트를 직접 읽어 없으면 조용히 건너뛴다.
 */
export function usePreviewRouteWarmup() {
  const router = useContext(AppRouterContext);
  const routerRef = useRef(router);
  const requestedRef = useRef(false);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  const prefetch = useCallback(() => {
    if (!routerRef.current) return;
    requestedRef.current = true;
    routerRef.current.prefetch(INVITATION_PREVIEW_PATH);
  }, []);

  useEffect(
    () =>
      scheduleWhenIdle(() => {
        if (requestedRef.current) return;
        prefetch();
      }),
    [prefetch]
  );

  return prefetch;
}
