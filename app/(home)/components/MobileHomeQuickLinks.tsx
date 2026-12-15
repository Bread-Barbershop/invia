'use client';

import Link from 'next/link';

import { trackHomeGalleryClick } from '@/shared/utils/analytics';

const LINK_CLASS =
  'inline-flex min-h-11 cursor-pointer items-center rounded-full px-1.5 text-xs font-semibold text-[#4d4d4d] underline-offset-4 transition-colors hover:text-black hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e5ca9] min-[375px]:px-2 min-[375px]:text-[13px]';

/**
 * 모바일 홈은 편집기 진입을 안내 모달로 막지만, 갤러리·FAQ는 휴대폰에서도 쓸 수 있다.
 * 막다른 화면이 되지 않도록 둘러보기 경로를 항상 함께 노출한다.
 */
export default function MobileHomeQuickLinks() {
  return (
    <nav
      aria-label="둘러보기"
      className="flex flex-wrap items-center justify-center gap-x-1 text-text-plain"
    >
      {/* 모바일 홈에는 푸터가 없어, 둘러보기 묶음에 문서 구조상 제목을 준다. */}
      <h2 className="sr-only">인비아 둘러보기</h2>
      <Link href="/wedding" className={LINK_CLASS}>
        모바일 청첩장
      </Link>
      <Link
        href="/gallery"
        className={LINK_CLASS}
        onClick={() => trackHomeGalleryClick('quick_link')}
      >
        갤러리 둘러보기
      </Link>
      <Link href="/faq" className={LINK_CLASS}>
        자주 묻는 질문
      </Link>
    </nav>
  );
}
