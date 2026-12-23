import { act, renderHook } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { useMobileDraft } from './useMobileDraft';

type Upload = Parameters<typeof useMobileDraft>[0];

describe('기기 초안 선택 보관', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useEditorStore.getState().reset();
    useEditorStore.getState().setIsDirty(true);
  });
  afterEach(() => {
    jest.useRealTimers();
  });
  async function pass(ms: number) {
    await act(async () => {
      await jest.advanceTimersByTimeAsync(ms);
    });
  }
  it('동의하기 전에는 쓰지 않고, 수정이 멎은 뒤 한 번만 기록하고, 취소하면 예약을 지운다', async () => {
    const keepDraft = jest.fn().mockResolvedValue(true);
    const { result } = renderHook(() =>
      useMobileDraft({ keepDraft } as unknown as Upload)
    );
    await pass(2000);
    expect(keepDraft).not.toHaveBeenCalled();
    act(() => result.current.setEnabled(true));
    await pass(1000);
    act(() => useEditorStore.getState().setIsDirty(true));
    await pass(900);
    expect(keepDraft).not.toHaveBeenCalled();
    await pass(600);
    expect(keepDraft).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe('saved');
    act(() => useEditorStore.getState().setIsDirty(true));
    act(() => result.current.setEnabled(false));
    await pass(1800);
    expect(keepDraft).toHaveBeenCalledTimes(1);
  });
  it('보관 실패와 Drive 저장 중을 구분한다', async () => {
    const keepDraft = jest.fn().mockResolvedValue(false);
    const { result, rerender } = renderHook(
      (isLoading: boolean) =>
        useMobileDraft({ keepDraft, isLoading } as unknown as Upload),
      { initialProps: false }
    );
    act(() => result.current.setEnabled(true));
    await pass(1600);
    expect(result.current.status).toBe('failed');
    rerender(true);
    act(() => useEditorStore.getState().setIsDirty(true));
    await pass(2000);
    expect(keepDraft).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBeNull();
  });
});
