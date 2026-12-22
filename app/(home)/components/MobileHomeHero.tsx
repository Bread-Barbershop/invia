'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';

import NoticeConfirmButton from '@/components/atoms/button/NoticeConfirmButton';
import DashboardNavigation from '@/features/session/components/DashboardNavigation';
import HomeButton from '@/features/session/components/HomeButton';
import { useShowcasePreview } from '@/features/showcase/components/ShowcasePreviewProvider';
import homeBackgroundImage from '@/shared/assets/images/home/home-background.png';
import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';
import { getShowcaseCardLabel } from '@/shared/data/showcaseCardLabel';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { trackHomeGalleryClick } from '@/shared/utils/analytics';
import { REVEAL_DURATION_SECONDS } from '@/shared/utils/motionSettings';

import MobileHomeQuickLinks from './MobileHomeQuickLinks';
import { MobileShowcaseCardStack } from './MobileShowcaseCardStack';
import { showcaseItems } from './showcaseItems';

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
  const [isPcGuideOpen, setIsPcGuideOpen] = useState(false);
  const closePcGuide = () => setIsPcGuideOpen(false);
  const backdropDismiss = useBackdropDismiss<HTMLDivElement>(closePcGuide);
  const openPreview = useShowcasePreview();
  // 카드 이름표는 템플릿 데이터에서 다시 만들어 "세미나 세미나" 같은 중복을 막는다.
  const showcaseCards = useMemo(
    () =>
      showcaseItems.map(item => ({
        ...item,
        alt: getShowcaseCardLabel(item.id),
      })),
    []
  );
  useMobileHomeViewport();

  return (
    <>
      {/* 위아래 여백을 균등하게 나누되 위쪽에는 헤더와 간격을 먼저 확보한다. */}
      <section className="fixed inset-0 isolate grid h-[var(--mobile-home-viewport-height,100dvh)] w-full grid-cols-1 grid-rows-[minmax(max-content,1fr)_minmax(0,max-content)_minmax(1.5rem,1fr)] justify-items-center overflow-x-hidden overflow-y-auto text-[#171717]">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${homeBackgroundImage.src})` }}
        />

        {/* 다른 화면과 같은 헤더를 두어 모바일 홈에서도 메뉴로 이동할 수 있게 한다. */}
        <header className="relative z-20 mb-2 flex h-14 w-full items-center justify-between self-start px-4 lg:justify-start lg:gap-8 lg:px-10">
          <HomeButton className="max-lg:px-0" />
          <DashboardNavigation responsive />
        </header>

        <div className="flex min-h-0 w-full max-w-[375px] flex-col items-center px-5">
          <section
            className="
              flex w-fit max-w-full shrink-0 items-center justify-center px-8 py-4
              max-[375px]:px-5 [@media(max-height:740px)]:py-3
              rounded-[32px] border-x border-white/30 bg-white/6
              shadow-2xl backdrop-blur-xs supports-backdrop-filter:bg-white/6
            "
            style={{
              boxShadow: 'inset 8px 8px 16px rgba(0, 0, 0, 0.06)',
            }}
          >
            <div className="flex min-w-0 flex-col items-start gap-2 text-left text-text-plain [@media(max-height:740px)]:gap-1.5">
              <p className="select-none text-[13px] font-medium leading-none tracking-[-0.01em] [@media(max-height:740px)]:text-[12px]">
                제작부터 공유까지 무료
              </p>
              <p
                aria-hidden="true"
                className="select-none break-keep text-[length:clamp(24px,min(8.3vw,4dvh),32px)] font-black leading-[1.12] tracking-[-0.01em]"
              >
                우리의 이야기
                <br />첫 시작은 초대장으로
              </p>
              <p className="max-w-full select-none text-balance break-keep text-[12px] font-medium leading-[1.5] tracking-[-0.01em]">
                초대장과 사진은 내 Google Drive에 저장돼요.
              </p>
            </div>
          </section>

          {/*
           * 문서당 h2는 하나만 둔다. 모바일 분기는 데스크톱 분기와 함께 DOM에 있으므로
           * 같은 h2를 또 두면 문서 개요가 중복되고, 화면에 보이지 않는 분기 때문에
           * 제목 목록에도 같은 말이 두 번 생긴다. 카드 묶음은 role=group의 이름으로 묶는다. (NEW-45)
           */}
          <MobileShowcaseCardStack
            cards={showcaseCards}
            onPreview={openPreview}
          />

          {/*
           * 모바일 방문자는 PC 제작 화면에 막히므로, 휴대폰에서도 끝까지 볼 수 있는
           * 갤러리 둘러보기를 첫 화면의 주 행동으로 둔다. 제작 진입은 PC 안내와 함께
           * 보조 행동으로 남겨, 버튼이 막다른 길이 되지 않게 한다. (P3)
           */}
          <div className="mx-auto mt-[27px] grid w-fit max-w-full shrink-0 auto-rows-fr gap-2 [@media(max-height:740px)]:mt-4">
            <Link
              href="/gallery"
              onClick={() => trackHomeGalleryClick('hero_cta')}
              className="
                inline-flex min-h-12 cursor-pointer items-center justify-center
                rounded-full bg-[#121212] px-10 py-[13.5px] text-[14px] font-semibold
                leading-none tracking-[-0.01em] text-white transition-all
                hover:bg-[#202020] active:bg-[#0D0D0D]
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e5ca9]
              "
            >
              초대장 디자인 둘러보기
            </Link>

            <button
              type="button"
              onClick={() => setIsPcGuideOpen(true)}
              aria-haspopup="dialog"
              className="
                inline-flex min-h-12 cursor-pointer items-center justify-center
                rounded-full border border-black/15 bg-white px-5 py-3
                text-[14px] font-semibold leading-none tracking-[-0.01em]
                text-[#33363a] transition-colors hover:border-black/25
                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e5ca9]
              "
            >
              무료로 제작하기 (PC)
            </button>
          </div>

          <MobileHomeQuickLinks />
        </div>
      </section>

      <AnimatePresence>
        {isPcGuideOpen && (
          <motion.div
            className="fixed inset-0 z-[50000] flex items-center justify-center overflow-y-auto bg-[rgb(0_0_0_/_16%)] px-5 py-5"
            {...backdropDismiss}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: REVEAL_DURATION_SECONDS, ease: 'easeOut' }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-pc-guide-title"
              aria-describedby="mobile-pc-guide-description"
              className="box-border flex h-fit max-h-[calc(100dvh-40px)] w-full max-w-[475px] flex-col items-center overflow-hidden rounded-[12px] bg-white px-5 py-[10px] pt-6 text-center text-text-plain shadow-[0_18px_60px_rgba(0,0,0,0.12)]"
              onClick={event => event.stopPropagation()}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: REVEAL_DURATION_SECONDS, ease: 'easeOut' }}
            >
              <div className="min-h-0 w-full flex-1 overflow-y-auto overscroll-contain">
                <h2
                  id="mobile-pc-guide-title"
                  className="break-keep text-[20px] font-bold leading-7 tracking-[-0.01em] text-balance"
                >
                  초대장은 PC에서 만들어 주세요
                </h2>
                <p
                  id="mobile-pc-guide-description"
                  className="mt-6 break-keep text-[14px] font-medium leading-[22px] text-balance"
                >
                  <span className="block">
                    브라우저 창의 너비가 {DESKTOP_CONTENT_MIN_WIDTH}px
                    이상이어야 해요.
                  </span>
                  <span className="block">
                    PC에서도 이 안내가 보이면 창을 최대화해 주세요.
                  </span>
                </p>
              </div>
              <NoticeConfirmButton
                className="mt-1.5 min-h-11 leading-none"
                onClick={closePcGuide}
              >
                알겠어요
              </NoticeConfirmButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default MobileHomeHero;
