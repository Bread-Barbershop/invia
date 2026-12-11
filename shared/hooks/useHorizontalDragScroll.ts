'use client';

import {
  useCallback,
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
  /** 세로 마우스 휠 입력을 가로 스크롤로 전환할지 여부 */
  wheelToHorizontal?: boolean;
}

/**
 * 가로 스크롤 영역(`overflow-x-auto`)에 데스크톱 마우스 그랩 드래그와 휠 가로 스크롤을 붙인다.
 * 짧은 클릭이나 키보드 활성화(`event.detail === 0`), 터치 스크롤은 기존 동작을 유지한다.
 */
export function useHorizontalDragScroll<T extends HTMLElement>({
  syncKey,
  onOverflowSync,
  wheelToHorizontal = true,
}: UseHorizontalDragScrollOptions<T> = {}) {
  const containerRef = useRef<T | null>(null);
  const [canScroll, setCanScroll] = useState(false);
  const dragStart = useRef<{
    pointerId: number;
    x: number;
    scrollLeft: number;
  } | null>(null);
  const didDrag = useRef(false);
  const resetDragTimerRef = useRef<number | null>(null);
  const onOverflowSyncRef = useRef(onOverflowSync);

  const clearResetDragTimer = useCallback(() => {
    if (resetDragTimerRef.current !== null) {
      window.clearTimeout(resetDragTimerRef.current);
      resetDragTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    onOverflowSyncRef.current = onOverflowSync;
  });

  useEffect(() => {
    return () => {
      clearResetDragTimer();
    };
  }, [clearResetDragTimer]);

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

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !wheelToHorizontal) return;

    const handleWheel = (event: WheelEvent) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)
      ) {
        return;
      }

      const canMove =
        event.deltaY < 0
          ? container.scrollLeft > 0
          : container.scrollLeft + container.clientWidth <
            container.scrollWidth - 1;

      if (canMove) {
        event.preventDefault();
        container.scrollLeft += event.deltaY;
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, [syncKey, wheelToHorizontal]);

  const onPointerDown = (event: PointerEvent<T>) => {
    clearResetDragTimer();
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
    if (dragStart.current?.pointerId !== event.pointerId) return;

    dragStart.current = null;
    if (didDrag.current) {
      clearResetDragTimer();
      // 컨테이너 밖에서 드래그가 끝나 click 이벤트가 오지 않더라도 다음 일반 클릭이 막히지 않게 해제한다.
      resetDragTimerRef.current = window.setTimeout(() => {
        didDrag.current = false;
        resetDragTimerRef.current = null;
      }, 0);
    }
  };

  const onClickCapture = (event: MouseEvent<T>) => {
    if (didDrag.current && event.detail > 0) {
      didDrag.current = false;
      clearResetDragTimer();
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
