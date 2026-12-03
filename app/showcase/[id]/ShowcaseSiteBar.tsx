'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useSyncExternalStore, type CSSProperties } from 'react';

import InviaLogo from '@/shared/assets/logo/invia-logo.svg';
import type { ShowcaseInvitation } from '@/shared/data/showcaseInvitations';

import { isEmbeddedShowcasePreview } from './isEmbeddedShowcasePreview';
import styles from './ShowcaseSiteBar.module.css';

type Props = {
  templateId: string;
  palette: ShowcaseInvitation['palette'];
};

const subscribeToEmbedState = () => () => {};

/**
 * /showcase/:id 상단의 미니 헤더이자 제작 전환 바. (NEW-36 · IDEA-26)
 * 검색·공유로 초대장에 바로 들어온 방문자가 홈·갤러리로 돌아가거나
 * 같은 디자인으로 제작을 시작할 수 있게 한다.
 */
export default function ShowcaseSiteBar({ templateId, palette }: Props) {
  // 갤러리·홈의 미리보기 모달은 이 페이지를 iframe으로 띄운다.
  // 그 안에서는 초대장 자체만 보여야 하므로 사이트 바를 그리지 않는다.
  const embedded = useSyncExternalStore(
    subscribeToEmbedState,
    isEmbeddedShowcasePreview,
    () => false
  );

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
