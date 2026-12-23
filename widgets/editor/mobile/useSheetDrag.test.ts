import { act, renderHook } from '@testing-library/react';
import type { PointerEvent } from 'react';

import { useSheetDrag } from './useSheetDrag';

function pointer(clientY: number, timeStamp: number, pointerId = 1) {
  return {
    clientY,
    timeStamp,
    pointerId,
    button: 0,
    isPrimary: true,
    preventDefault: jest.fn(),
    currentTarget: { setPointerCapture: jest.fn() },
  } as unknown as PointerEvent<HTMLDivElement>;
}

function setup() {
  const close = jest.fn();
  const { result, rerender } = renderHook(
    (split: boolean) => useSheetDrag('pages', split, close),
    { initialProps: false }
  );
  const overlay = document.createElement('div');
  const sheet = document.createElement('section');
  const backdrop = document.createElement('button');
  overlay.append(backdrop, sheet);
  result.current.backdropRef.current = backdrop;
  result.current.sheetRef.current = sheet;
  overlay.getBoundingClientRect = () => new DOMRect(0, 0, 390, 700);
  sheet.getBoundingClientRect = () =>
    result.current.expanded
      ? new DOMRect(0, 0, 390, 700)
      : new DOMRect(0, 200, 390, 500);

  const { onPointerDown, onPointerMove } = result.current.gripProps;
  function move(delta: number, duration = 300) {
    const start = result.current.expanded ? 12 : 212;
    onPointerDown(pointer(start, 0));
    onPointerMove(pointer(start + delta, duration));
    return (pause = 120) =>
      act(() =>
        result.current.gripProps.onPointerUp(
          pointer(start + delta, duration + pause)
        )
      );
  }
  const offset = () => sheet.style.getPropertyValue('translate');
  return { result, move, offset, close, rerender, backdrop, sheet };
}

describe('모바일 패널 손잡이', () => {
  it('손잡이에서만 브라우저의 관성 스크롤을 막고 해제 시 리스너를 정리한다', () => {
    const { result } = setup();
    const grip = document.createElement('div');
    const release = result.current.gripProps.ref(grip);
    const touch = () =>
      grip.dispatchEvent(new Event('touchstart', { cancelable: true }));
    expect(touch()).toBe(false);
    release?.();
    expect(touch()).toBe(true);
  });

  it('드래그 중 높이를 바꾸고 전체 높이, 기본 높이, 닫기로 이어진다', () => {
    const { result, move, offset, close, backdrop, sheet } = setup();
    const release = move(-130);
    expect(offset()).toBe('0 70px');
    expect(sheet.style.height).toBe('');
    expect(backdrop.style.opacity).toBe('1');
    release();
    expect(offset()).toBe('');
    expect(backdrop.style.opacity).toBe('');
    expect(result.current.expanded).toBe(true);

    move(130)();
    expect(result.current.expanded).toBe(false);
    expect(close).not.toHaveBeenCalled();
    move(200)();
    expect(close).toHaveBeenCalledTimes(1);
    expect(offset()).toBe('0 400px');
    expect(backdrop.style.opacity).toBe('0.6');
  });

  it('짧은 움직임이나 멈춘 동작에는 관성을 더하지 않는다', () => {
    const { result, move, close } = setup();
    move(18, 8)(5);
    expect(close).not.toHaveBeenCalled();
    move(-50, 40)(150);
    expect(result.current.expanded).toBe(false);
    move(-50, 40)(5);
    expect(result.current.expanded).toBe(true);
    move(480)();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('같은 거리라도 아래로 빠르게 쓸어내릴 때만 닫힌다', () => {
    const { move, close } = setup();
    move(105, 260)();
    expect(close).not.toHaveBeenCalled();
    move(105, 260)(20);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it.each(['onPointerCancel', 'onLostPointerCapture'] as const)(
    '%s 시 원래 크기를 복원하고 다른 포인터의 입력을 무시한다',
    cancel => {
      const { result, move, offset, close } = setup();
      const release = move(240);
      const grip = result.current.gripProps;
      grip.onPointerMove(pointer(300, 310, 2));
      grip[cancel](pointer(300, 330, 2));
      expect(offset()).toBe('0 440px');
      grip[cancel](pointer(452, 350));
      release();
      expect(offset()).toBe('');
      expect(close).not.toHaveBeenCalled();
    }
  );

  it('높이를 화면 안으로 제한하고 두 칸 레이아웃으로 전환하면 드래그를 해제한다', () => {
    const { move, offset, rerender, close } = setup();
    const release = move(-230);
    expect(offset()).toBe('0 0px');
    rerender(true);
    release();
    expect(offset()).toBe('');
    expect(close).not.toHaveBeenCalled();
  });
});
