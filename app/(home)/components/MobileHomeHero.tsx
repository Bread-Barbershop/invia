'use client';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, useRef, type CSSProperties } from 'react';

import DashboardNavigation from '@/features/session/components/DashboardNavigation';
import HomeButton from '@/features/session/components/HomeButton';
import { useShowcasePreview } from '@/features/showcase/components/ShowcasePreviewProvider';
import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';

import styles from './MobileHome.module.css';
import MobileHomeQuickLinks from './MobileHomeQuickLinks';
import { MobileShowcaseCardStack } from './MobileShowcaseCardStack';

const MOBILE_HOME_QUERY = '(max-width: 1339px)';

type ScrollLockSnapshot = {
  bodyOverflow: string;
  bodyOverscrollBehavior: string;
  htmlOverflow: string;
  htmlOverscrollBehavior: string;
};

function useMobileHomeViewport() {
  const scrollLockSnapshotRef = useRef<ScrollLockSnapshot | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_HOME_QUERY);
    const root = document.documentElement;
    const body = document.body;

    const updateViewportHeight = () => {
      if (!mediaQuery.matches) return;

      const viewportHeight =
        window.visualViewport?.height ?? window.innerHeight;
      root.style.setProperty(
        '--mobile-home-viewport-height',
        `${Math.round(viewportHeight)}px`
      );
    };

    const lockScroll = () => {
      if (scrollLockSnapshotRef.current) return;

      scrollLockSnapshotRef.current = {
        bodyOverflow: body.style.overflow,
        bodyOverscrollBehavior: body.style.overscrollBehavior,
        htmlOverflow: root.style.overflow,
        htmlOverscrollBehavior: root.style.overscrollBehavior,
      };

      root.style.overflow = 'hidden';
      root.style.overscrollBehavior = 'none';
      body.style.overflow = 'hidden';
      body.style.overscrollBehavior = 'none';
    };

    const unlockScroll = () => {
      const snapshot = scrollLockSnapshotRef.current;
      if (!snapshot) return;

      root.style.overflow = snapshot.htmlOverflow;
      root.style.overscrollBehavior = snapshot.htmlOverscrollBehavior;
      body.style.overflow = snapshot.bodyOverflow;
      body.style.overscrollBehavior = snapshot.bodyOverscrollBehavior;
      root.style.removeProperty('--mobile-home-viewport-height');
      scrollLockSnapshotRef.current = null;
    };

    const syncMobileViewport = () => {
      if (mediaQuery.matches) {
        lockScroll();
        updateViewportHeight();
        return;
      }

      unlockScroll();
    };

    syncMobileViewport();

    mediaQuery.addEventListener('change', syncMobileViewport);
    window.addEventListener('resize', syncMobileViewport);
    window.addEventListener('orientationchange', syncMobileViewport);
    window.visualViewport?.addEventListener('resize', updateViewportHeight);
    window.visualViewport?.addEventListener('scroll', updateViewportHeight);

    return () => {
      mediaQuery.removeEventListener('change', syncMobileViewport);
      window.removeEventListener('resize', syncMobileViewport);
      window.removeEventListener('orientationchange', syncMobileViewport);
      window.visualViewport?.removeEventListener(
        'resize',
        updateViewportHeight
      );
      window.visualViewport?.removeEventListener(
        'scroll',
        updateViewportHeight
      );
      unlockScroll();
    };
  }, []);
}

function MobileHomeHero() {
  const openPreview = useShowcasePreview();
  const [index, setIndex] = useState(0);
  const current = INVITATION_TEMPLATES[index];
  useMobileHomeViewport();

  return (
    <section
      className={styles.home}
      style={{ '--cover-tone': current.colors.accent } as CSSProperties}
    >
      <header className="relative z-20 flex h-14 w-full items-center justify-between px-4 lg:justify-start lg:gap-8 lg:px-10">
        <HomeButton className="max-lg:px-0" />
        <DashboardNavigation responsive />
      </header>
      <div className={styles.layout}>
        <div className={styles.intro}>
          <p>제작부터 공유까지 무료</p>
          <p aria-hidden="true" className={styles.title}>
            우리의 이야기, <br />첫 시작은 초대장으로
          </p>
        </div>
        <MobileShowcaseCardStack onChange={setIndex} onPreview={openPreview} />
        <button
          type="button"
          className={styles.caption}
          aria-haspopup="dialog"
          onClick={() => openPreview(current.id)}
        >
          <span key={current.id} aria-live="polite">
            {current.name}
          </span>
          <span>
            미리보기
            <ArrowUpRight aria-hidden="true" size={14} />
          </span>
        </button>
        <div className={styles.actions}>
          <Link
            className={styles.start}
            href={`/editor?template=${encodeURIComponent(current.id)}`}
          >
            이 디자인으로 만들기 <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <MobileHomeQuickLinks />
          <p>초대장과 사진은 내 Google Drive에 저장돼요.</p>
        </div>
      </div>
    </section>
  );
}

export default MobileHomeHero;
