import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import Preview from './Preview';

jest.mock('@/widgets/mainPoster/components/MainPosterPreview', () => ({
  MainPosterPreview: () => null,
}));
jest.mock('@/components/organisms/bgm/components/EditorBgmOverlay', () => ({
  EditorBgmOverlay: () => null,
}));
jest.mock('./components/EditorCanvasOpeningPreview', () => ({
  EditorCanvasOpeningPreview: () => null,
}));
jest.mock('@/shared/assets/icons/callout.svg', () => () => null);

describe('미리보기 ? 도움말 버튼', () => {
  const originalInnerWidth = window.innerWidth;
  const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
  const originalResizeObserver = global.ResizeObserver;

  beforeEach(() => {
    window.innerWidth = 1440;
    HTMLElement.prototype.scrollIntoView = jest.fn();
    global.ResizeObserver = jest.fn(() => ({
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
    useEditorStore.getState().reset();
    useEditorCalloutStore.getState().resetCallouts();
  });

  afterEach(() => {
    cleanup();
    useEditorCalloutStore.getState().resetCallouts();
    useEditorStore.getState().reset();
    HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    global.ResizeObserver = originalResizeObserver;
    window.innerWidth = originalInnerWidth;
  });

  it('? 버튼을 누르면 단계별 도움말이 열리고 다시 누르면 닫힌다', () => {
    render(<Preview />);
    const button = screen.getByRole('button', { name: '도움말 보기' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    act(() => {
      fireEvent.click(button);
    });

    expect(useEditorCalloutStore.getState().tour).toMatchObject({
      active: true,
      stepId: 'left-panel',
    });
    expect(button).toHaveAttribute('aria-expanded', 'true');

    act(() => {
      fireEvent.click(button);
    });

    expect(useEditorCalloutStore.getState().tour.active).toBe(false);
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('진입 안내가 떠 있어도 ? 버튼을 누르면 그 안내를 정리하고 투어를 연다', () => {
    act(() => useEditorCalloutStore.getState().showCallout('preview-panel'));
    render(<Preview />);

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: '도움말 보기' }));
    });

    const { tour, callouts } = useEditorCalloutStore.getState();
    expect(tour.active).toBe(true);
    expect(callouts['preview-panel']).toBe(false);
  });
});
