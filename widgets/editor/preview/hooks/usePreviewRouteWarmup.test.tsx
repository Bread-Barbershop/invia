import { act, renderHook } from '@testing-library/react';
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import type { ReactNode } from 'react';

import { INVITATION_PREVIEW_PATH } from '@/features/invitation/preview/previewSnapshot';

import { usePreviewRouteWarmup } from './usePreviewRouteWarmup';

import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

const prefetch = jest.fn();
const router = { prefetch } as unknown as AppRouterInstance;

function wrapper({ children }: { children: ReactNode }) {
  return (
    <AppRouterContext.Provider value={router}>
      {children}
    </AppRouterContext.Provider>
  );
}

function renderWarmup() {
  return renderHook(() => usePreviewRouteWarmup(), { wrapper });
}

describe('usePreviewRouteWarmup', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    prefetch.mockClear();
    // requestIdleCallback 이 없는 브라우저를 기준으로 타이머 경로를 검증한다.
    Reflect.deleteProperty(window, 'requestIdleCallback');
    Reflect.deleteProperty(window, 'cancelIdleCallback');
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('편집기 첫 화면을 막지 않도록 유휴 시간이 지난 뒤 미리보기 라우트를 미리 받는다', () => {
    renderWarmup();

    expect(prefetch).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(2_000);
    });

    expect(prefetch).toHaveBeenCalledTimes(1);
    expect(prefetch).toHaveBeenCalledWith(INVITATION_PREVIEW_PATH);
  });

  it('미리보기 버튼에 다가가면 기다리지 않고 바로 받는다', () => {
    const { result } = renderWarmup();

    act(() => {
      result.current();
    });

    expect(prefetch).toHaveBeenCalledWith(INVITATION_PREVIEW_PATH);

    // 유휴 시간이 지나도 같은 라우트를 두 번 받지 않는다.
    act(() => {
      jest.advanceTimersByTime(2_000);
    });
    expect(prefetch).toHaveBeenCalledTimes(1);
  });

  it('앱 라우터가 없는 화면에서는 아무 일도 하지 않는다', () => {
    renderHook(() => usePreviewRouteWarmup());

    act(() => {
      jest.advanceTimersByTime(2_000);
    });

    expect(prefetch).not.toHaveBeenCalled();
  });
});
