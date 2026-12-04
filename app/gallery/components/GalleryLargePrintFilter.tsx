'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { LargePrintFilter } from '@/features/showcase/components/LargePrintFilter';

import {
  GALLERY_LARGE_PRINT_PARAM,
  isLargePrintFilterOn,
} from './gallerySearchParams';

/**
 * 갤러리 '큰 글씨 표지만 보기' 필터.
 * 에디터 템플릿 선택 패널과 같은 컴포넌트를 써서 기준과 모양을 맞추고,
 * 켜짐 상태는 주소(?largePrint=1)에 남겨 검색어·분류와 함께 이어지게 한다.
 */
function GalleryLargePrintFilter() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const checked = isLargePrintFilterOn(
    searchParams.get(GALLERY_LARGE_PRINT_PARAM)
  );

  const handleChange = (nextChecked: boolean) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (nextChecked) {
      nextParams.set(GALLERY_LARGE_PRINT_PARAM, '1');
    } else {
      nextParams.delete(GALLERY_LARGE_PRINT_PARAM);
    }
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  return (
    <div className="flex h-11 w-fit shrink-0 items-center rounded-full bg-white px-4 shadow-edit md:h-12 md:px-5">
      <LargePrintFilter checked={checked} onChange={handleChange} />
    </div>
  );
}

export default GalleryLargePrintFilter;
