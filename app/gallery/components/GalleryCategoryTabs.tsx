'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useRef } from 'react';

import { useHorizontalDragScroll } from '@/shared/hooks/useHorizontalDragScroll';

import { GALLERY_CATEGORIES } from './galleryCategories';

function GalleryCategoryTabs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'all';
  const selectedLink = useRef<HTMLAnchorElement>(null);
  const {
    containerRef: railRef,
    canScroll,
    dragHandlers,
  } = useHorizontalDragScroll<HTMLDivElement>({
    syncKey: selectedCategory,
    onOverflowSync: (rail, overflows) => {
      // 공유 링크로 진입하거나 폴드를 접어도 선택한 분류를 바로 볼 수 있게 한다.
      const link = selectedLink.current;
      if (!link || !overflows) return;
      const left = link.offsetLeft;
      const right = left + link.offsetWidth;
      if (left < rail.scrollLeft) rail.scrollLeft = left;
      else if (right > rail.scrollLeft + rail.clientWidth)
        rail.scrollLeft = right - rail.clientWidth;
    },
  });

  return (
    <div className="min-w-0">
      <div
        ref={railRef}
        role="group"
        aria-label="디자인 종류"
        className={`relative -mx-5 flex flex-nowrap items-center gap-2 overflow-x-auto overscroll-x-contain px-5 py-3 select-none scrollbar-hide xl:-mx-2 xl:-my-3 xl:gap-3 xl:px-2 ${canScroll ? 'cursor-grab active:cursor-grabbing' : ''}`}
        {...dragHandlers}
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
