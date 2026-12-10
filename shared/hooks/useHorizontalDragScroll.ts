'use client';

import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react';

const DRAG_THRESHOLD_PX = 5;

interface UseHorizontalDragScrollOptions<T extends HTMLElement> {
  /** 컨테이너 내용이 동적으로 바뀔 때 오버플로우 상태를 다시 계산하기 위한 키 */
  syncKey?: unknown;
  /** 오버플로우 계산 직후 추가 스크롤 조정이 필요할 때 호출 */
  onOverflowSync?: (container: T, canScroll: boolean) => void;
}

/**
 * 가로 스크롤 영역(`overflow-x-auto`)에 데스크톱 마우스 그랩 드래그 스크롤을 붙인다.
 * 짧은 클릭이나 키보드 활성화(`event.detail === 0`), 터치 스크롤은 기존 동작을 유지한다.
 */
export function useHorizontalDragScroll<T extends HTMLElement>({
  syncKey,
  onOverflowSync,
}: UseHorizontalDragScrollOptions<T> = {}) {
  const containerRef = useRef<T | null>(null);
  const [canScroll, setCanScroll] = useState(false);
  const dragStart = useRef<{
    pointerId: number;
    x: number;
    scrollLeft: number;
  } | null>(null);
  const didDrag = useRef(false);
  const onOverflowSyncRef = useRef(onOverflowSync);

  useEffect(() => {
    onOverflowSyncRef.current = onOverflowSync;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const syncScrollable = () => {
      const overflows = container.scrollWidth > container.clientWidth;
      setCanScroll(overflows);
      onOverflowSyncRef.current?.(container, overflows);
    };

    syncScrollable();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncScrollable)
        : null;
    observer?.observe(container);
    window.addEventListener('resize', syncScrollable);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncScrollable);
    };
  }, [syncKey]);

  const onPointerDown = (event: PointerEvent<T>) => {
    didDrag.current = false;
    if (
      !canScroll ||
      event.pointerType !== 'mouse' ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    dragStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      scrollLeft: event.currentTarget.scrollLeft,
    };

    // 눌렀던 요소에서 포인터를 캡처해야 짧게 클릭했을 때 내부 버튼·링크가 그대로 동작한다.
    if (
      event.target instanceof Element &&
      typeof event.target.setPointerCapture === 'function'
    ) {
      try {
        event.target.setPointerCapture(event.pointerId);
      } catch {
        // 합성 이벤트 등에서 포인터 캡처가 불가능해도 드래그 스크롤을 계속한다.
      }
    }
  };

  const onPointerMove = (event: PointerEvent<T>) => {
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId) return;

    const distance = event.clientX - start.x;
    if (!didDrag.current && Math.abs(distance) < DRAG_THRESHOLD_PX) return;

    didDrag.current = true;
    event.currentTarget.scrollLeft = start.scrollLeft - distance;
  };

  const clearDrag = (event: PointerEvent<T>) => {
    if (dragStart.current?.pointerId === event.pointerId) {
      dragStart.current = null;
    }
  };

  const onClickCapture = (event: MouseEvent<T>) => {
    if (didDrag.current && event.detail > 0) {
      didDrag.current = false;
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const onDragStart = (event: DragEvent<T>) => {
    event.preventDefault();
  };

  return {
    containerRef,
    canScroll,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: clearDrag,
      onPointerCancel: clearDrag,
      onLostPointerCapture: clearDrag,
      onClickCapture,
      onDragStart,
    },
  };
}
