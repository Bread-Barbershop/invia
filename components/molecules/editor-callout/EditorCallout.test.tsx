import { render, screen } from '@testing-library/react';

import EditorCallout from './EditorCallout';

describe('미리보기 도움말 위치', () => {
  const originalInnerWidth = window.innerWidth;
  const originalInnerHeight = window.innerHeight;
  const originalResizeObserver = global.ResizeObserver;
  const bubbleWidth = 236;
  const bubbleHeight = 40;
  const toolbarLeft = 875;

  beforeEach(() => {
    window.innerWidth = 1440;
    global.ResizeObserver = jest.fn(() => ({
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
    jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, bubbleWidth, bubbleHeight));
  });

  afterEach(() => {
    window.innerWidth = originalInnerWidth;
    window.innerHeight = originalInnerHeight;
    global.ResizeObserver = originalResizeObserver;
    jest.restoreAllMocks();
  });

  const renderCallout = (toolbarBottom: number) => {
    const preview = document.createElement('div');
    const toolbar = document.createElement('div');
    preview.getBoundingClientRect = () => new DOMRect(478, 56, 375, 812);
    toolbar.getBoundingClientRect = () =>
      new DOMRect(toolbarLeft, 166, 112, toolbarBottom - 166);

    render(
      <EditorCallout
        targetRef={{ current: preview }}
        avoidRef={{ current: toolbar }}
        arrowSide="left"
        targetAnchor={{ x: 1, y: 0.8 }}
        offset={0}
        text="블록을 클릭해 내용을 편집할 수 있어요."
      />
    );

    const bubble = screen.getByRole('status');
    return {
      left: parseFloat(bubble.style.left),
      top: parseFloat(bubble.style.top),
    };
  };

  it('편집 도구와 겹치면 도구 모음 바로 아래에 표시한다', () => {
    window.innerHeight = 900;
    const toolbarBottom = 688;

    const { left, top } = renderCallout(toolbarBottom);

    expect(left + bubbleWidth).toBeGreaterThan(toolbarLeft);
    expect(top).toBeGreaterThan(toolbarBottom);
    expect(top + bubbleHeight).toBeLessThan(window.innerHeight);
  });

  it('아래 공간이 부족하면 도구 모음 왼쪽의 미리보기 쪽에 표시한다', () => {
    window.innerWidth = 1340;
    window.innerHeight = 768;

    const { left, top } = renderCallout(740);

    expect(left + bubbleWidth).toBeLessThan(toolbarLeft);
    expect(top + bubbleHeight).toBeLessThan(window.innerHeight);
  });
});

describe('도움말 말풍선 상호작용', () => {
  const originalInnerWidth = window.innerWidth;
  const originalResizeObserver = global.ResizeObserver;
  const target = document.createElement('div');

  beforeEach(() => {
    window.innerWidth = 1340;
    window.innerHeight = 768;
    target.getBoundingClientRect = () => new DOMRect(600, 300, 32, 32);
    global.ResizeObserver = jest.fn(() => ({
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
    jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 320, 132));
  });

  afterEach(() => {
    window.innerWidth = originalInnerWidth;
    global.ResizeObserver = originalResizeObserver;
    jest.restoreAllMocks();
  });

  it('기본값은 클릭을 통과시키는 안내 문구(role=status)다', () => {
    render(<EditorCallout targetRef={{ current: target }} text="안내" />);

    const bubble = screen.getByRole('status');
    expect(bubble).toHaveClass('pointer-events-none');
  });

  it('interactive면 버튼을 누를 수 있고 도움말 대화상자로 읽힌다', () => {
    render(
      <EditorCallout
        targetRef={{ current: target }}
        interactive
        ariaLabel="편집기 도움말 3/11"
      >
        <button type="button">다음</button>
      </EditorCallout>
    );

    const bubble = screen.getByRole('dialog', { name: '편집기 도움말 3/11' });
    expect(bubble).toHaveClass('pointer-events-auto');
    expect(screen.getByRole('button', { name: '다음' })).toBeInTheDocument();
  });

  it('오른쪽 끝에 붙는 말풍선도 1340px 화면 안으로 당겨진다', () => {
    const target = document.createElement('div');
    target.getBoundingClientRect = () => new DOMRect(1310, 60, 30, 30);

    render(
      <EditorCallout
        targetRef={{ current: target }}
        arrowSide="left"
        targetAnchor={{ x: 0, y: 0.5 }}
        offset={0}
        text="오른쪽 패널 안내"
      />
    );

    const bubble = screen.getByRole('status');
    const left = parseFloat(bubble.style.left);
    expect(left).toBeGreaterThanOrEqual(12);
    expect(left + 320).toBeLessThanOrEqual(window.innerWidth - 12);
  });
});
