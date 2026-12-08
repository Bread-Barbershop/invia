'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

import { GALLERY_CATEGORIES } from './galleryCategories';

function GalleryCategoryTabs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'all';

  return (
    <div className="w-full min-w-0 md:contents">
      <div
        role="group"
        aria-label="디자인 종류"
        className="flex flex-wrap items-center gap-2 min-[480px]:gap-3"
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
              href={query ? `${pathname}?${query}` : pathname}
              replace
              scroll={false}
              prefetch={false}
              aria-current={selected ? 'page' : undefined}
              className="group inline-flex min-h-11 min-w-11 min-[360px]:max-md:grow max-[360px]:min-w-[25%] min-[360px]:max-md:min-w-[17%] cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1e5ca9]"
            >
              <span
                className={`inline-flex w-full min-h-11 items-center justify-center rounded-full px-3 max-[359px]:px-2.5 min-[360px]:max-[479px]:px-1.5 min-[480px]:max-md:px-4 text-sm/[22px] font-semibold whitespace-nowrap shadow-edit transition-colors min-[480px]:max-md:text-base/[22px] md:h-12 md:min-h-12 md:px-8 md:text-[20px] ${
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
