'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type PointerEvent } from 'react';

import { GALLERY_CATEGORIES } from './galleryCategories';

function GalleryCategoryTabs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'all';
  const railRef = useRef<HTMLDivElement>(null);
  const selectedLink = useRef<HTMLAnchorElement>(null);
  const [canScroll, setCanScroll] = useState(false);
  const dragStart = useRef<{
    pointerId: number;
    x: number;
    scrollLeft: number;
  } | null>(null);
  const didDrag = useRef(false);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    // 공유 링크로 진입하거나 폴드를 접어도 선택한 분류를 바로 볼 수 있게 한다.
    const revealSelection = () => {
      const overflows = rail.scrollWidth > rail.clientWidth;
      setCanScroll(overflows);
      const link = selectedLink.current;
      if (!link || !overflows) return;
      const left = link.offsetLeft;
      const right = left + link.offsetWidth;
      if (left < rail.scrollLeft) rail.scrollLeft = left;
      else if (right > rail.scrollLeft + rail.clientWidth)
        rail.scrollLeft = right - rail.clientWidth;
    };
    revealSelection();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(revealSelection)
        : null;
    observer?.observe(rail);
    return () => observer?.disconnect();
  }, [selectedCategory]);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    didDrag.current = false;
    if (
      !canScroll ||
      event.pointerType !== 'mouse' ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;

    dragStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      scrollLeft: event.currentTarget.scrollLeft,
    };
    // 눌렀던 요소에서 포인터를 캡처해야 짧게 클릭했을 때 링크가 그대로 동작한다.
    if (event.target instanceof Element)
      event.target.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const distance = event.clientX - start.x;
    if (!didDrag.current && Math.abs(distance) < 5) return;
    didDrag.current = true;
    event.currentTarget.scrollLeft = start.scrollLeft - distance;
  };

  return (
    <div className="min-w-0">
      <div
        ref={railRef}
        role="group"
        aria-label="디자인 종류"
        className={`relative -mx-5 flex flex-nowrap items-center gap-2 overflow-x-auto overscroll-x-contain px-5 py-3 select-none scrollbar-hide xl:-mx-2 xl:-my-3 xl:gap-3 xl:px-2 ${canScroll ? 'cursor-grab active:cursor-grabbing' : ''}`}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onLostPointerCapture={() => {
          dragStart.current = null;
        }}
        onClickCapture={event => {
          if (didDrag.current && event.detail > 0) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        {GALLERY_CATEGORIES.map(category => {
          const selected = category.value === selectedCategory;
          const nextParams = new URLSearchParams(searchParams);

          if (category.value === 'all') {
            nextParams.delete('category');
          } else {
            nextParams.set('category', category.value);
          }

          const query = nextParams.toString();

          return (
            <Link
              key={category.value}
              ref={selected ? selectedLink : undefined}
              draggable={false}
              href={query ? `${pathname}?${query}` : pathname}
              replace
              scroll={false}
              prefetch={false}
              aria-current={selected ? 'page' : undefined}
              className={`group inline-flex min-h-11 min-w-11 shrink-0 rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1e5ca9] ${canScroll ? 'cursor-inherit' : 'cursor-pointer'}`}
            >
              <span
                className={`inline-flex w-full min-h-11 items-center justify-center rounded-full px-4 text-sm/[22px] font-semibold whitespace-nowrap shadow-edit transition-colors sm:text-base xl:min-h-12 xl:px-8 xl:text-[20px] ${
                  selected
                    ? 'bg-black text-white'
                    : 'bg-white text-text-plain group-hover:bg-[#FAFAFB]'
                }`}
              >
                {category.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default GalleryCategoryTabs;
