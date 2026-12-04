'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';

const CATEGORIES = [
  { label: '전체', value: 'all' },
  { label: '결혼식', value: 'wedding' },
  { label: '생일', value: 'birthday' },
  { label: '세미나', value: 'seminar' },
  { label: '돌잔치', value: 'firstBirthday' },
  { label: '브라이덜샤워', value: 'bridalShower' },
  { label: '홈파티', value: 'homeParty' },
  { label: '전시·팝업', value: 'exhibition' },
  { label: '송년·신년', value: 'yearEnd' },
] as const;

function GalleryCategoryTabs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'all';
  const selectedRef = useRef<HTMLAnchorElement>(null);

  // 좁은 화면에서는 칩을 한 줄로 두고 옆으로 넘긴다. (IDEA-28)
  // 주소로 바로 들어온 분류(예: ?category=yearEnd)가 화면 밖에 있으면 보이게 끌어온다.
  useEffect(() => {
    selectedRef.current?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
    });
  }, [selectedCategory]);

  return (
    <div className="relative min-w-0 md:contents">
      <div
        role="group"
        aria-label="디자인 종류"
        className="-mx-5 flex flex-nowrap snap-x scroll-px-5 gap-1.5 overflow-x-auto px-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:gap-3 md:overflow-visible md:px-0 md:scroll-px-0"
      >
        {CATEGORIES.map(category => {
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
              ref={selected ? selectedRef : undefined}
              href={query ? `${pathname}?${query}` : pathname}
              replace
              scroll={false}
              prefetch={false}
              aria-current={selected ? 'page' : undefined}
              className="group inline-grid min-h-11 min-w-11 shrink-0 snap-start cursor-pointer place-content-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1e5ca9]"
            >
              <span
                className={`inline-flex min-h-8 items-center justify-center rounded-full px-3 text-sm/[22px] font-[550] whitespace-nowrap transition-colors max-[370px]:px-2 md:h-12 md:px-8 md:text-[20px] md:font-semibold md:shadow-edit ${
                  selected
                    ? 'bg-black text-white'
                    : 'bg-[#f2f2f2] text-[#494949] group-hover:bg-black/10 md:bg-white md:text-text-plain md:group-hover:bg-[#FAFAFB]'
                }`}
              >
                {category.label}
              </span>
            </Link>
          );
        })}
      </div>
      {/* 옆으로 더 있을 수 있다는 것을 오른쪽 끝의 풀림으로 알려 준다. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#fcfcfc] to-transparent max-[380px]:w-6 md:hidden"
      />
    </div>
  );
}

export default GalleryCategoryTabs;
