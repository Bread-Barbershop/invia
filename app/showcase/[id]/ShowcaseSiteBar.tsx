'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import InviaLogo from '@/shared/assets/logo/invia-logo.svg';
import type { ShowcaseInvitation } from '@/shared/data/showcaseInvitations';

import { useEmbeddedShowcasePreview } from './isEmbeddedShowcasePreview';
import styles from './ShowcaseSiteBar.module.css';

import type { CSSProperties } from 'react';

type Props = {
  templateId: string;
  palette: ShowcaseInvitation['palette'];
};

/**
 * /showcase/:id 상단의 미니 헤더이자 제작 전환 바. (NEW-36 · IDEA-26)
 * 검색·공유로 초대장에 바로 들어온 방문자가 홈·갤러리로 돌아가거나
 * 같은 디자인으로 제작을 시작할 수 있게 한다.
 */
export default function ShowcaseSiteBar({ templateId, palette }: Props) {
  // 갤러리·홈의 미리보기 모달 iframe 안에서는 초대장만 보여야 한다.
  const embedded = useEmbeddedShowcasePreview();

  if (embedded) return null;

  const [background, , ink] = palette;

  return (
    <header
      data-showcase-site-bar=""
      className={styles.bar}
      style={
        {
          '--showcase-bar-background': background,
          '--showcase-bar-ink': ink,
        } as CSSProperties
      }
    >
      <div className={styles.inner}>
        <div className={styles.leading}>
          <Link href="/" aria-label="INVIA 홈으로 이동" className={styles.logo}>
            <InviaLogo
              className={styles.logoMark}
              focusable="false"
              aria-hidden="true"
            />
          </Link>
          <span aria-hidden="true" className={styles.divider} />
          <nav aria-label="쇼케이스 둘러보기" className={styles.nav}>
            <Link href="/" className={styles.navLink}>
              홈
            </Link>
            <Link href="/gallery" className={styles.navLink}>
              갤러리
            </Link>
          </nav>
        </div>

        <Link
          href={`/editor?template=${encodeURIComponent(templateId)}`}
          className={styles.cta}
        >
          이 템플릿으로 만들기
          <ArrowRight aria-hidden="true" className={styles.ctaIcon} size={14} />
        </Link>
      </div>
    </header>
  );
}
