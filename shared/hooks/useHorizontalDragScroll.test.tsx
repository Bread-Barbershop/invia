import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useHorizontalDragScroll } from './useHorizontalDragScroll';

function DragScrollHarness({
  onItemClick,
  syncKey,
  onOverflowSync,
  wheelToHorizontal,
}: {
  onItemClick: jest.Mock;
  syncKey?: unknown;
  onOverflowSync?: jest.Mock;
  wheelToHorizontal?: boolean;
}) {
  const { containerRef, canScroll, dragHandlers } =
    useHorizontalDragScroll<HTMLDivElement>({
      syncKey,
      onOverflowSync,
      wheelToHorizontal,
    });

  return (
    <div
      ref={containerRef}
      data-testid="rail"
      data-can-scroll={String(canScroll)}
      {...dragHandlers}
    >
      <button type="button" onClick={() => onItemClick('first')}>
        첫 번째 항목
      </button>
      <button type="button" onClick={() => onItemClick('second')}>
        두 번째 항목
      </button>
    </div>
  );
}

describe('useHorizontalDragScroll', () => {
  let clientWidthSpy: jest.SpyInstance<number, []>;
  let scrollWidthSpy: jest.SpyInstance<number, []>;

  beforeEach(() => {
    clientWidthSpy = jest
      .spyOn(Element.prototype, 'clientWidth', 'get')
      .mockReturnValue(200);
    scrollWidthSpy = jest
      .spyOn(Element.prototype, 'scrollWidth', 'get')
      .mockReturnValue(400);
  });

  afterEach(() => {
    jest.useRealTimers();
    clientWidthSpy.mockRestore();
    scrollWidthSpy.mockRestore();
  });

  it('5px 미만으로 움직인 클릭은 스크롤하지 않고 선택 클릭을 통과시킨다', async () => {
    const user = userEvent.setup();
    const onItemClick = jest.fn();
    render(<DragScrollHarness onItemClick={onItemClick} />);

    const rail = screen.getByTestId('rail');
    const button = screen.getByRole('button', { name: '첫 번째 항목' });
    button.setPointerCapture = jest.fn();

    await user.pointer([
      { target: button, keys: '[MouseLeft>]', coords: { clientX: 100 } },
      { target: button, coords: { clientX: 97 } },
      { target: button, keys: '[/MouseLeft]' },
    ]);

    expect(rail.scrollLeft).toBe(0);
    expect(onItemClick).toHaveBeenCalledWith('first');
  });

  it('마우스 버튼을 뗀 뒤에는 포인터를 움직여도 더 이상 스크롤하지 않는다', async () => {
    const user = userEvent.setup();
    const onItemClick = jest.fn();
    render(<DragScrollHarness onItemClick={onItemClick} />);

    const rail = screen.getByTestId('rail');
    const button = screen.getByRole('button', { name: '첫 번째 항목' });
    button.setPointerCapture = jest.fn();

    await user.pointer([
      { target: button, keys: '[MouseLeft>]', coords: { clientX: 150 } },
      { target: button, coords: { clientX: 90 } },
      { target: button, keys: '[/MouseLeft]' },
    ]);
    expect(rail.scrollLeft).toBe(60);

    await user.pointer([{ target: button, coords: { clientX: 10 } }]);
    expect(rail.scrollLeft).toBe(60);
  });

  it('드래그 중 클릭이 발생하지 않아도 이어지는 키보드 Enter 선택은 막지 않는다', async () => {
    const user = userEvent.setup();
    const onItemClick = jest.fn();
    render(<DragScrollHarness onItemClick={onItemClick} />);

    const rail = screen.getByTestId('rail');
    const button = screen.getByRole('button', { name: '첫 번째 항목' });
    button.setPointerCapture = jest.fn();

    await user.pointer([
      { target: button, keys: '[MouseLeft>]', coords: { clientX: 150 } },
      { target: button, coords: { clientX: 70 } },
    ]);
    fireEvent(
      button,
      Object.assign(new Event('pointercancel', { bubbles: true }), {
        pointerId: 1,
      })
    );
    expect(rail.scrollLeft).toBe(80);

    button.focus();
    await user.keyboard('{Enter}');
    expect(onItemClick).toHaveBeenCalledWith('first');
  });

  it('드래그 후 click 없이 종료되더라도 다음 틱 이후 클릭을 막지 않는다', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({
      advanceTimers: jest.advanceTimersByTime,
    });
    const onItemClick = jest.fn();
    render(<DragScrollHarness onItemClick={onItemClick} />);

    const rail = screen.getByTestId('rail');
    const button = screen.getByRole('button', { name: '첫 번째 항목' });
    button.setPointerCapture = jest.fn();

    await user.pointer([
      { target: button, keys: '[MouseLeft>]', coords: { clientX: 150 } },
      { target: button, coords: { clientX: 70 } },
    ]);
    fireEvent(
      button,
      Object.assign(new Event('pointercancel', { bubbles: true }), {
        pointerId: 1,
      })
    );
    expect(rail.scrollLeft).toBe(80);

    jest.runAllTimers();
    fireEvent.click(button, { detail: 1 });
    expect(onItemClick).toHaveBeenCalledWith('first');
  });

  it('터치 포인터 이동은 마우스 드래그로 가로채지 않는다', async () => {
    const user = userEvent.setup();
    const onItemClick = jest.fn();
    render(<DragScrollHarness onItemClick={onItemClick} />);

    const rail = screen.getByTestId('rail');
    const button = screen.getByRole('button', { name: '두 번째 항목' });

    await user.pointer([
      { target: button, keys: '[TouchA>]', coords: { clientX: 150 } },
      { target: button, coords: { clientX: 50 } },
      { target: button, keys: '[/TouchA]' },
    ]);

    expect(rail.scrollLeft).toBe(0);
    expect(onItemClick).toHaveBeenCalledWith('second');
  });

  it('기본 HTML5 dragstart 이벤트를 막아 이미지·텍스트 고스트 드래그를 방지한다', () => {
    const onItemClick = jest.fn();
    render(<DragScrollHarness onItemClick={onItemClick} />);

    const rail = screen.getByTestId('rail');
    const dragEvent = new Event('dragstart', {
      bubbles: true,
      cancelable: true,
    });
    const notCanceled = rail.dispatchEvent(dragEvent);

    expect(notCanceled).toBe(false);
    expect(dragEvent.defaultPrevented).toBe(true);
  });

  it('세로 마우스 휠 입력을 가로 스크롤로 전환하고 확대·경계 휠은 유지한다', () => {
    render(<DragScrollHarness onItemClick={jest.fn()} />);
    const rail = screen.getByTestId('rail');

    const scrollRight = new WheelEvent('wheel', {
      deltaY: 60,
      cancelable: true,
    });
    rail.dispatchEvent(scrollRight);
    expect(rail.scrollLeft).toBe(60);
    expect(scrollRight.defaultPrevented).toBe(true);

    const zoomWheel = new WheelEvent('wheel', {
      deltaY: 40,
      ctrlKey: true,
      cancelable: true,
    });
    rail.dispatchEvent(zoomWheel);
    expect(rail.scrollLeft).toBe(60);
    expect(zoomWheel.defaultPrevented).toBe(false);

    rail.scrollLeft = 200;
    const atEndWheel = new WheelEvent('wheel', {
      deltaY: 40,
      cancelable: true,
    });
    rail.dispatchEvent(atEndWheel);
    expect(atEndWheel.defaultPrevented).toBe(false);
  });

  it('wheelToHorizontal이 false이면 세로 휠을 가로 스크롤로 바꾸지 않는다', () => {
    render(
      <DragScrollHarness onItemClick={jest.fn()} wheelToHorizontal={false} />
    );
    const rail = screen.getByTestId('rail');

    const wheelEvent = new WheelEvent('wheel', {
      deltaY: 60,
      cancelable: true,
    });
    rail.dispatchEvent(wheelEvent);

    expect(rail.scrollLeft).toBe(0);
    expect(wheelEvent.defaultPrevented).toBe(false);
  });

  it('syncKey가 바뀔 때 onOverflowSync 콜백에 최신 요소와 넘침 여부를 전달한다', () => {
    const onOverflowSync = jest.fn();
    const { rerender } = render(
      <DragScrollHarness
        onItemClick={jest.fn()}
        syncKey="a"
        onOverflowSync={onOverflowSync}
      />
    );

    const rail = screen.getByTestId('rail');
    expect(onOverflowSync).toHaveBeenLastCalledWith(rail, true);

    scrollWidthSpy.mockReturnValue(120);
    rerender(
      <DragScrollHarness
        onItemClick={jest.fn()}
        syncKey="b"
        onOverflowSync={onOverflowSync}
      />
    );

    expect(onOverflowSync).toHaveBeenLastCalledWith(rail, false);
    expect(rail).toHaveAttribute('data-can-scroll', 'false');
  });
});
