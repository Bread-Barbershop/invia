import { act, renderHook } from '@testing-library/react';

import { INVITATION_PREVIEW_PATH } from '@/features/invitation/preview/previewSnapshot';

import { usePreviewRouteWarmup } from './usePreviewRouteWarmup';

const prefetch = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch }),
}));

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
    renderHook(() => usePreviewRouteWarmup());

    expect(prefetch).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(2_000);
    });

    expect(prefetch).toHaveBeenCalledTimes(1);
    expect(prefetch).toHaveBeenCalledWith(INVITATION_PREVIEW_PATH);
  });

  it('미리보기 버튼에 다가가면 기다리지 않고 바로 받는다', () => {
    const { result } = renderHook(() => usePreviewRouteWarmup());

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
});
