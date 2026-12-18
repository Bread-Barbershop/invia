import { act, renderHook } from '@testing-library/react';

import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';

import { useEditorHelpTour } from './useEditorHelpTour';

describe('편집기 도움말 투어 단축키', () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    window.innerWidth = 1440;
    useEditorCalloutStore.getState().resetCallouts();
  });

  afterEach(() => {
    act(() => useEditorCalloutStore.getState().resetCallouts());
    window.innerWidth = originalInnerWidth;
    document.body.innerHTML = '';
  });

  it('? 키로 투어를 열고 다시 누르면 닫는다', () => {
    const { result } = renderHook(() => useEditorHelpTour());

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }));
    });
    expect(useEditorCalloutStore.getState().tour.active).toBe(true);
    expect(result.current.isTourActive).toBe(true);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }));
    });
    expect(useEditorCalloutStore.getState().tour.active).toBe(false);
  });

  it('Escape 키로 투어를 닫는다', () => {
    renderHook(() => useEditorHelpTour());
    act(() => useEditorCalloutStore.getState().startTour());

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });

    expect(useEditorCalloutStore.getState().tour.active).toBe(false);
  });

  it('← → 키로 단계를 넘긴다', () => {
    renderHook(() => useEditorHelpTour());
    act(() => useEditorCalloutStore.getState().startTour());

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    });
    expect(useEditorCalloutStore.getState().tour.stepId).toBe('preview-panel');

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    });
    expect(useEditorCalloutStore.getState().tour.stepId).toBe('left-panel');
  });

  it('글자를 입력 중일 때는 도움말 단축키를 가로채지 않는다', () => {
    renderHook(() => useEditorHelpTour());
    const textarea = document.createElement('textarea');
    document.body.appendChild(textarea);
    textarea.focus();

    act(() => {
      textarea.dispatchEvent(
        new KeyboardEvent('keydown', { key: '?', bubbles: true })
      );
    });

    expect(useEditorCalloutStore.getState().tour.active).toBe(false);
  });

  it('툴바 버튼처럼 함수를 직접 부르면 열린 안내를 정리하고 투어를 시작한다', () => {
    const { result } = renderHook(() => useEditorHelpTour());
    act(() => {
      useEditorCalloutStore.getState().showCallout('preview-panel');
    });

    act(() => result.current.toggleTour());

    expect(useEditorCalloutStore.getState().callouts['preview-panel']).toBe(
      false
    );
    expect(useEditorCalloutStore.getState().tour.active).toBe(true);
  });
});
