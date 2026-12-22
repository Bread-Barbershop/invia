import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';

import type { EditorTool } from '@/features/editor/CompactEditorContext';

type Drag = {
  pointerId: number;
  startY: number;
  startHeight: number;
  maxHeight: number;
  lastY: number;
  lastTime: number;
  velocity: number;
};

// Chrome이 빠른 드래그를 관성 스크롤로 해석해 다음 탭을 삼키지 않도록
// 손잡이에서만 기본 터치 동작을 막는다. React의 touchstart는 passive다.
function bindGrip(node: HTMLDivElement | null) {
  if (!node) return;
  const preventScroll = (event: TouchEvent) => {
    if (event.cancelable) event.preventDefault();
  };
  node.addEventListener('touchstart', preventScroll, { passive: false });
  return () => node.removeEventListener('touchstart', preventScroll);
}

function destination(drag: Drag, event: PointerEvent, expanded: boolean) {
  const { startHeight, maxHeight, startY, velocity, lastTime } = drag;
  const travel = event.clientY - startY;
  // 잠시 멈춘 뒤 놓으면 관성 없이 현재 위치에서 판단한다.
  const momentum =
    Math.abs(travel) >= 24 && event.timeStamp - lastTime < 90
      ? Math.max(-160, Math.min(160, velocity * 180))
      : 0;
  const distance = travel + momentum;
  if (expanded) {
    if (distance > maxHeight * 0.62) return 'close';
    return distance > Math.min(90, maxHeight * 0.12) ? 'rest' : 'full';
  }
  if (distance > startHeight * 0.3) return 'close';
  const room = maxHeight - startHeight;
  return room > 1 && -distance > Math.min(110, Math.max(24, room * 0.45))
    ? 'full'
    : 'rest';
}

export function useSheetDrag(
  tool: EditorTool | null,
  split: boolean,
  close: () => void
) {
  const [expanded, setExpanded] = useState(false);
  if (!tool && expanded) setExpanded(false);
  const sheetRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<Drag | null>(null);

  function resetDrag() {
    drag.current = null;
    const sheet = sheetRef.current;
    sheet?.parentElement?.removeAttribute('data-dragging');
    sheet?.style.removeProperty('translate');
    backdropRef.current?.style.removeProperty('opacity');
  }

  useLayoutEffect(() => {
    // 닫히는 동안에는 마지막 높이를 유지하고, 다시 열 때만 초기화한다.
    if (tool) resetDrag();
  }, [tool, split]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const sheet = sheetRef.current;
    if (
      !sheet?.parentElement ||
      drag.current ||
      !event.isPrimary ||
      event.button !== 0
    )
      return;
    const { height: maxHeight, bottom } =
      sheet.parentElement.getBoundingClientRect();
    const startHeight = bottom - sheet.getBoundingClientRect().top;
    if (!maxHeight || startHeight <= 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startHeight,
      maxHeight,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    const sheet = sheetRef.current;
    const overlay = sheet?.parentElement;
    if (!current || current.pointerId !== event.pointerId || !sheet || !overlay)
      return;
    const delta = event.clientY - current.startY;
    if (!overlay.hasAttribute('data-dragging')) {
      if (Math.abs(delta) < 4) return;
      overlay.setAttribute('data-dragging', 'down');
    }
    if (delta < 0 && overlay.dataset.dragging !== 'up') {
      overlay.setAttribute('data-dragging', 'up');
    }
    const elapsed = event.timeStamp - current.lastTime;
    if (elapsed > 0) {
      // 마지막 한 프레임의 흔들림보다 최근 48ms의 이동 방향을 반영한다.
      const velocity = (event.clientY - current.lastY) / elapsed;
      current.velocity +=
        (velocity - current.velocity) * Math.min(1, elapsed / 48);
      current.lastY = event.clientY;
      current.lastTime = event.timeStamp;
    }
    const height = Math.max(
      0,
      Math.min(current.maxHeight, current.startHeight - delta)
    );
    // 위치와 배경만 갱신한다. 매번 본문 높이와 스크롤 범위를 바꾸지 않는다.
    sheet.style.setProperty(
      'translate',
      '0 ' + (current.maxHeight - height) + 'px'
    );
    backdropRef.current?.style.setProperty(
      'opacity',
      String(Math.min(1, height / current.startHeight))
    );
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const target = destination(current, event, expanded);
    if (target === 'close') {
      drag.current = null;
      close();
      return;
    }
    resetDrag();
    setExpanded(target === 'full');
  }

  function cancel(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId === drag.current?.pointerId) resetDrag();
  }

  return {
    sheetRef,
    backdropRef,
    expanded,
    setExpanded,
    gripProps: {
      ref: bindGrip,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
    },
  };
}
