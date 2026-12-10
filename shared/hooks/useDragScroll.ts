'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent,
} from 'react';

const DEFAULT_DRAG_THRESHOLD_PX = 4;

interface UseDragScrollOptions {
  /** 드래그로 판정할 최소 가로 이동 거리(px). 이 미만 이동 후 떼면 일반 클릭으로 본다. */
  dragThreshold?: number;
  /** 세로 휠 입력을 가로 스크롤로 전환할지 여부. */
  wheelToHorizontal?: boolean;
}

/**
 * 가로 스크롤 컨테이너에 마우스 클릭 후 드래그 스크롤과 드래그 직후 클릭 오작동 방지를 붙인다.
 * 터치·트랙패드의 네이티브 스와이프는 그대로 유지한다.
 */
export function useDragScroll<T extends HTMLElement>({
  dragThreshold = DEFAULT_DRAG_THRESHOLD_PX,
  wheelToHorizontal = true,
}: UseDragScrollOptions = {}) {
  const [container, setContainer] = useState<T | null>(null);
  const containerRef = useRef<T | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const suppressClickRef = useRef(false);
  const resetSuppressTimerRef = useRef<number | null>(null);
  const cleanupDragRef = useRef<(() => void) | null>(null);

  const ref = useCallback((node: T | null) => {
    containerRef.current = node;
    setContainer(node);
  }, []);

  const clearSuppressTimer = useCallback(() => {
    if (resetSuppressTimerRef.current !== null) {
      window.clearTimeout(resetSuppressTimerRef.current);
      resetSuppressTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupDragRef.current?.();
      clearSuppressTimer();
    };
  }, [clearSuppressTimer]);

  useEffect(() => {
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
  }, [container, wheelToHorizontal]);

  const onMouseDown = useCallback(
    (event: MouseEvent<T>) => {
      if (event.button !== 0) return;

      const targetContainer = containerRef.current;
      if (
        !targetContainer ||
        targetContainer.scrollWidth <= targetContainer.clientWidth
      ) {
        return;
      }

      clearSuppressTimer();
      suppressClickRef.current = false;
      cleanupDragRef.current?.();

      const startX = event.clientX;
      const startScrollLeft = targetContainer.scrollLeft;
      let hasDragged = false;
      const previousCursor = document.body.style.cursor;

      const handleMouseMove = (moveEvent: globalThis.MouseEvent) => {
        const deltaX = moveEvent.clientX - startX;
        if (!hasDragged && Math.abs(deltaX) < dragThreshold) return;

        if (!hasDragged) {
          hasDragged = true;
          suppressClickRef.current = true;
          setIsDragging(true);
          document.body.style.cursor = 'grabbing';
        }

        moveEvent.preventDefault();
        targetContainer.scrollLeft = startScrollLeft - deltaX;
      };

      const finishDrag = () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', finishDrag);
        window.removeEventListener('blur', finishDrag);
        cleanupDragRef.current = null;

        if (hasDragged) {
          document.body.style.cursor = previousCursor;
          setIsDragging(false);
          // 드래그 직후 마우스를 뗀 자리에서 발생하는 click을 막은 뒤, 컨테이너 밖에서 뗀 경우를 위해 다음 틱에 해제한다.
          resetSuppressTimerRef.current = window.setTimeout(() => {
            suppressClickRef.current = false;
            resetSuppressTimerRef.current = null;
          }, 0);
        }
      };

      cleanupDragRef.current = finishDrag;
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', finishDrag);
      window.addEventListener('blur', finishDrag);
    },
    [clearSuppressTimer, dragThreshold]
  );

  const onClickCapture = useCallback(
    (event: MouseEvent<T>) => {
      if (!suppressClickRef.current) return;

      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
      clearSuppressTimer();
    },
    [clearSuppressTimer]
  );

  const onDragStart = useCallback((event: DragEvent<T>) => {
    event.preventDefault();
  }, []);

  return {
    ref,
    isDragging,
    dragScrollProps: {
      onMouseDown,
      onClickCapture,
      onDragStart,
    },
  };
}
