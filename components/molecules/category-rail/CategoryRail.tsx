'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';

import SlideArrow from '@/shared/assets/icons/slideArrow.svg';

/** 네이티브 스크롤을 유지해 터치와 버튼 포커스 이동을 지원한다. */
export function CategoryRail({
  children,
  revealOnClick = false,
}: {
  children: ReactNode;
  revealOnClick?: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });
  const edgesRef = useRef(edges);

  const syncEdges = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const nextEdges = {
      prev: viewport.scrollLeft > 1,
      next:
        viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 1,
    };
    if (
      nextEdges.prev === edgesRef.current.prev &&
      nextEdges.next === edgesRef.current.next
    )
      return;
    if (
      (!nextEdges.prev && document.activeElement === prevRef.current) ||
      (!nextEdges.next && document.activeElement === nextRef.current)
    ) {
      const buttons = contentRef.current?.querySelectorAll<HTMLButtonElement>(
        'button:not(:disabled)'
      );
      if (document.activeElement === prevRef.current) buttons?.[0]?.focus();
      else buttons?.[buttons.length - 1]?.focus();
    }
    edgesRef.current = nextEdges;
    setEdges(nextEdges);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    syncEdges();
    const onWheel = (event: WheelEvent) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)
      )
        return;
      const canMove =
        event.deltaY < 0
          ? viewport.scrollLeft > 0
          : viewport.scrollLeft + viewport.clientWidth <
            viewport.scrollWidth - 1;
      if (canMove) {
        event.preventDefault();
        viewport.scrollLeft += event.deltaY;
      }
    };
    viewport.addEventListener('wheel', onWheel, { passive: false });
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(syncEdges);
    observer?.observe(viewport);
    if (contentRef.current) observer?.observe(contentRef.current);
    window.addEventListener('resize', syncEdges);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncEdges);
      viewport.removeEventListener('wheel', onWheel);
    };
  }, [syncEdges]);

  const scrollBy = (viewport: HTMLDivElement, left: number) => {
    const reducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    viewport.scrollBy({
      left,
      behavior: reducedMotion ? 'instant' : 'smooth',
    });
  };

  const move = (direction: number) => {
    const viewport = viewportRef.current;
    if (viewport) scrollBy(viewport, direction * viewport.clientWidth * 0.7);
  };

  const revealButton = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('button');
    if (!button) return;

    const viewport = event.currentTarget;
    const viewportBounds = viewport.getBoundingClientRect();
    const buttonBounds = button.getBoundingClientRect();
    // 화살표가 겹쳐 있는 부분을 제외하고 버튼이 보이는 영역을 계산한다.
    const left =
      viewportBounds.left +
      (edges.prev ? (prevRef.current?.offsetWidth ?? 0) : 0);
    const right =
      viewportBounds.right -
      (edges.next ? (nextRef.current?.offsetWidth ?? 0) : 0);

    if (buttonBounds.left < left) {
      scrollBy(viewport, buttonBounds.left - left);
    } else if (buttonBounds.right > right) {
      scrollBy(viewport, buttonBounds.right - right);
    }
  };

  const arrow = (edge: 'prev' | 'next') => (
    <button
      ref={edge === 'prev' ? prevRef : nextRef}
      type="button"
      aria-label={edge === 'prev' ? '이전 분류 보기' : '다음 분류 보기'}
      aria-hidden={!edges[edge]}
      tabIndex={edges[edge] ? 0 : -1}
      onClick={() => move(edge === 'prev' ? -1 : 1)}
      className={`absolute inset-y-0 ${edge === 'prev' ? 'left-0' : 'right-0'} z-10 flex w-6 items-center justify-center bg-white transition-opacity focus-visible:outline-2 focus-visible:outline-primary ${edges[edge] ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      <SlideArrow
        className={`h-3 w-2 opacity-40 ${edge === 'next' ? 'rotate-180' : ''}`}
      />
    </button>
  );

  return (
    <div className="relative min-w-0 flex-1">
      {arrow('prev')}
      <div
        ref={viewportRef}
        onClick={revealOnClick ? revealButton : undefined}
        onScroll={syncEdges}
        className="scroll-px-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div ref={contentRef} className="flex w-max min-w-full">
          {children}
        </div>
      </div>
      {arrow('next')}
    </div>
  );
}
