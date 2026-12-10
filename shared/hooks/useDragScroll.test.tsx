import { fireEvent, render, screen } from '@testing-library/react';
import { useCallback } from 'react';

import { useDragScroll } from './useDragScroll';

function DragScrollHarness({
  onItemClick,
  scrollWidth = 400,
  clientWidth = 200,
}: {
  onItemClick?: () => void;
  scrollWidth?: number;
  clientWidth?: number;
}) {
  const { ref, isDragging, dragScrollProps } = useDragScroll<HTMLDivElement>();

  const attachRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (node && !Object.getOwnPropertyDescriptor(node, 'scrollWidth')) {
        Object.defineProperties(node, {
          clientWidth: { configurable: true, value: clientWidth },
          scrollWidth: { configurable: true, value: scrollWidth },
          scrollLeft: { configurable: true, writable: true, value: 0 },
        });
      }
      ref(node);
    },
    [clientWidth, ref, scrollWidth]
  );

  return (
    <div
      ref={attachRef}
      data-testid="scroll-container"
      data-dragging={String(isDragging)}
      {...dragScrollProps}
    >
      <button type="button" onClick={onItemClick}>
        항목
      </button>
    </div>
  );
}

describe('useDragScroll', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    document.body.style.cursor = '';
  });

  afterEach(() => {
    jest.useRealTimers();
    document.body.style.cursor = '';
  });

  it('마우스를 누른 채 이동하면 scrollLeft가 이동량만큼 스크롤된다', () => {
    render(<DragScrollHarness />);
    const container = screen.getByTestId('scroll-container');

    fireEvent.mouseDown(container, { button: 0, clientX: 200 });
    fireEvent.mouseMove(window, { clientX: 120 });

    expect(container.scrollLeft).toBe(80);
    expect(container).toHaveAttribute('data-dragging', 'true');
    expect(document.body.style.cursor).toBe('grabbing');

    fireEvent.mouseUp(window);

    expect(container).toHaveAttribute('data-dragging', 'false');
    expect(document.body.style.cursor).toBe('');
  });

  it('드래그 직후 이어지는 click 이벤트는 막아 오작동을 방지한다', () => {
    const onItemClick = jest.fn();
    render(<DragScrollHarness onItemClick={onItemClick} />);
    const container = screen.getByTestId('scroll-container');
    const button = screen.getByRole('button', { name: '항목' });

    fireEvent.mouseDown(button, { button: 0, clientX: 200 });
    fireEvent.mouseMove(window, { clientX: 150 });
    fireEvent.mouseUp(window);
    fireEvent.click(button);

    expect(onItemClick).not.toHaveBeenCalled();

    fireEvent.click(button);
    expect(onItemClick).toHaveBeenCalledTimes(1);
    expect(container.scrollLeft).toBe(50);
  });

  it('드래그 후 컨테이너 밖에서 마우스를 떼더라도 다음 일반 클릭은 정상 동작한다', () => {
    const onItemClick = jest.fn();
    render(<DragScrollHarness onItemClick={onItemClick} />);
    const button = screen.getByRole('button', { name: '항목' });

    fireEvent.mouseDown(button, { button: 0, clientX: 200 });
    fireEvent.mouseMove(window, { clientX: 140 });
    fireEvent.mouseUp(window);

    jest.runAllTimers();
    fireEvent.click(button);

    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  it('임계 거리 미만으로 움직인 경우 일반 클릭으로 처리한다', () => {
    const onItemClick = jest.fn();
    render(<DragScrollHarness onItemClick={onItemClick} />);
    const container = screen.getByTestId('scroll-container');
    const button = screen.getByRole('button', { name: '항목' });

    fireEvent.mouseDown(button, { button: 0, clientX: 200 });
    fireEvent.mouseMove(window, { clientX: 198 });
    fireEvent.mouseUp(window);
    fireEvent.click(button);

    expect(container.scrollLeft).toBe(0);
    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  it('넘치는 영역이 없으면 드래그 스크롤을 시작하지 않는다', () => {
    const onItemClick = jest.fn();
    render(
      <DragScrollHarness
        onItemClick={onItemClick}
        scrollWidth={200}
        clientWidth={200}
      />
    );
    const container = screen.getByTestId('scroll-container');
    const button = screen.getByRole('button', { name: '항목' });

    fireEvent.mouseDown(button, { button: 0, clientX: 200 });
    fireEvent.mouseMove(window, { clientX: 100 });
    fireEvent.mouseUp(window);
    fireEvent.click(button);

    expect(container.scrollLeft).toBe(0);
    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  it('세로 휠 입력을 가로 스크롤로 전환하되 Ctrl+휠 확대는 막지 않는다', () => {
    render(<DragScrollHarness />);
    const container = screen.getByTestId('scroll-container');

    const normalWheel = new WheelEvent('wheel', {
      deltaY: 60,
      cancelable: true,
    });
    fireEvent(container, normalWheel);
    expect(normalWheel.defaultPrevented).toBe(true);
    expect(container.scrollLeft).toBe(60);

    const zoomWheel = new WheelEvent('wheel', {
      deltaY: 40,
      ctrlKey: true,
      cancelable: true,
    });
    fireEvent(container, zoomWheel);
    expect(zoomWheel.defaultPrevented).toBe(false);
    expect(container.scrollLeft).toBe(60);
  });
});
