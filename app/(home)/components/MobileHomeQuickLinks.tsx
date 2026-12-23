'use client';

import Link from 'next/link';

import { trackHomeGalleryClick } from '@/shared/utils/analytics';

import styles from './MobileHome.module.css';

export default function MobileHomeQuickLinks() {
  return (
    <nav aria-label="둘러보기" className={styles.links}>
      <h2 className="sr-only">인비아 둘러보기</h2>
      <Link
        href="/gallery"
        aria-label="초대장 디자인 둘러보기"
        onClick={() => trackHomeGalleryClick('hero_cta')}
      >
        디자인 둘러보기
      </Link>
      <Link href="/editor">직접 만들기</Link>
      <Link href="/faq">자주 묻는 질문</Link>
    </nav>
  );
}
