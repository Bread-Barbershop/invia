import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import { EDITOR_HELP_STEP_IDS } from '@/shared/data/editorHelpSteps';
import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';

import EditorHelpCallout from './EditorHelpCallout';

describe('편집기 도움말 말풍선', () => {
  const originalInnerWidth = window.innerWidth;
  const originalInnerHeight = window.innerHeight;
  const originalResizeObserver = global.ResizeObserver;
  const target = document.createElement('div');

  beforeEach(() => {
    window.innerWidth = 1440;
    window.innerHeight = 900;
    global.ResizeObserver = jest.fn(() => ({
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
    jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(478, 56, 375, 812));
    useEditorCalloutStore.getState().resetCallouts();
  });

  afterEach(() => {
    cleanup();
    useEditorCalloutStore.getState().resetCallouts();
    window.innerWidth = originalInnerWidth;
    window.innerHeight = originalInnerHeight;
    global.ResizeObserver = originalResizeObserver;
    jest.restoreAllMocks();
  });

  const renderCallout = (calloutId: 'order-panel' | 'left-panel' = 'order-panel') =>
    render(
      <EditorHelpCallout
        calloutId={calloutId}
        targetRef={{ current: target }}
        text="순서를 바꾸고 복제할 수 있어요."
      />
    );

  it('투어가 열려 있지 않고 안내 상태도 아니면 아무것도 그리지 않는다', () => {
    renderCallout();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('진입 안내나 상황별 힌트가 열려 있으면 문구를 그대로 보여 준다', () => {
    act(() => useEditorCalloutStore.getState().showCallout('order-panel'));

    renderCallout();

    expect(screen.getByRole('status')).toHaveTextContent(
      '순서를 바꾸고 복제할 수 있어요.'
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('투어 단계로 열리면 진행 위치와 이전·다음·그만 보기 버튼을 함께 보여 준다', () => {
    act(() => useEditorCalloutStore.getState().startTour('order-panel'));

    renderCallout();

    const bubble = screen.getByRole('dialog');
    const position = EDITOR_HELP_STEP_IDS.indexOf('order-panel') + 1;
    expect(bubble).toHaveTextContent(
      `도움말 ${position} / ${EDITOR_HELP_STEP_IDS.length}`
    );
    expect(bubble).toHaveTextContent('순서를 바꾸고 복제할 수 있어요.');
    expect(
      screen.getByRole('button', { name: '← 이전' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '다음 →' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '그만 보기' })
    ).toBeInTheDocument();
  });

  it('다음 버튼을 누르면 다음 단계로 넘어가고 이 말풍선은 닫힌다', async () => {
    act(() => useEditorCalloutStore.getState().startTour('order-panel'));
    renderCallout();

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: '다음 →' }));
    });

    expect(useEditorCalloutStore.getState().tour.stepId).toBe(
      'add-page-button'
    );
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('첫 단계에서는 이전 버튼이 비활성화된다', () => {
    act(() => useEditorCalloutStore.getState().startTour('left-panel'));

    renderCallout('left-panel');

    expect(screen.getByRole('button', { name: '← 이전' })).toBeDisabled();
  });

  it('그만 보기를 누르면 투어가 끝나고 말풍선이 사라진다', async () => {
    act(() => useEditorCalloutStore.getState().startTour('order-panel'));
    renderCallout();

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: '그만 보기' }));
    });

    expect(useEditorCalloutStore.getState().tour.active).toBe(false);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('지금 화면에 없는 단계면 안내가 열려 있어도 보여 주지 않는다', () => {
    act(() => useEditorCalloutStore.getState().showCallout('order-panel'));

    render(
      <EditorHelpCallout
        calloutId="order-panel"
        targetRef={{ current: target }}
        text="순서를 바꾸고 복제할 수 있어요."
        available={false}
      />
    );

    expect(useEditorCalloutStore.getState().availableCallouts['order-panel']).toBe(
      false
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
