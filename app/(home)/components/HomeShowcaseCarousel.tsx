'use client';

import AutoScroll from 'embla-carousel-auto-scroll';
import useEmblaCarousel from 'embla-carousel-react';
import { useContext, useEffect, useMemo, useState } from 'react';

import { dashboardCarouselLayout } from '@/app/dashboard/components/carousel/carouselLayout';
import CarouselTrack from '@/app/dashboard/components/carousel/CarouselTrack';
import CarouselController from '@/app/dashboard/components/carousel/controller/CarouselController';
import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import {
  ShowcasePreviewOpenContext,
  useShowcasePreview,
} from '@/features/showcase/components/ShowcasePreviewProvider';
import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';
import { getShowcaseCardLabel } from '@/shared/data/showcaseCardLabel';

import {
  HOME_CARD_BASE_OFFSET_STYLE,
  HOME_CARD_HOVER_LIFT_STYLE,
} from './homeHeroLayout';

import type { showcaseItems } from './showcaseItems';

function isCarouselControl(target: EventTarget | null) {
  return (
    target instanceof Element && !!target.closest('button, [role="button"]')
  );
}

export default function HomeShowcaseCarousel({
  items,
}: {
  items: typeof showcaseItems;
}) {
  const openPreview = useShowcasePreview();
  const isPreviewOpen = useContext(ShowcasePreviewOpenContext);
  const reducedMotion = usePrefersReducedMotion();
  const [pointerOverCardOrControl, setPointerOverCardOrControl] =
    useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [plugins] = useState(() => [
    AutoScroll({ speed: 0.45, startDelay: 0, playOnInit: false }),
  ]);
  // 카드 이름표는 템플릿 데이터에서 다시 만든다("세미나 세미나" 같은 중복 방지).
  const cards = useMemo(
    () => items.map(item => ({ ...item, alt: getShowcaseCardLabel(item.id) })),
    [items]
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      dragFree: true,
      watchDrag: (_, event) => isCarouselControl(event.target),
      active: false,
      breakpoints: {
        [`(min-width: ${DESKTOP_CONTENT_MIN_WIDTH}px)`]: { active: true },
      },
    },
    plugins
  );
  const paused =
    reducedMotion ||
    pointerOverCardOrControl ||
    keyboardFocused ||
    isPreviewOpen;

  useEffect(() => {
    if (!emblaApi) return;
    const syncPlayback = () => {
      const scroll = emblaApi.plugins()?.autoScroll;
      if (!scroll || emblaApi.scrollSnapList().length < 2) return;
      if (paused) scroll.stop();
      else scroll.play();
    };
    syncPlayback();
    emblaApi.on('reInit', syncPlayback);
    return () => {
      emblaApi.off('reInit', syncPlayback);
    };
  }, [emblaApi, paused]);

  return (
    <section
      aria-labelledby="home-showcase-title"
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden"
      style={{ height: dashboardCarouselLayout.stageHeight }}
      onPointerOver={event =>
        setPointerOverCardOrControl(isCarouselControl(event.target))
      }
      onPointerLeave={() => setPointerOverCardOrControl(false)}
      onFocus={event =>
        setKeyboardFocused(event.target.matches(':focus-visible'))
      }
      onBlur={() => setKeyboardFocused(false)}
    >
      {/* 디자인은 카드로만 보이므로, 문서 구조를 설명하는 제목을 함께 둔다. (네이버 SEO P0-5) */}
      <h2 id="home-showcase-title" className="sr-only">
        대표 초대장 디자인
      </h2>
      <CarouselTrack
        emblaRef={emblaRef}
        items={cards}
        isReady={Boolean(emblaApi)}
        selectedIndex={-1}
        baseOffset={HOME_CARD_BASE_OFFSET_STYLE}
        selectedLift={HOME_CARD_HOVER_LIFT_STYLE}
        preloadItemCount={5}
        showPreviewLabel
        onSelect={index => openPreview(items[index].id)}
      />
      <div className="absolute inset-x-0 bottom-0 z-10">
        <CarouselController
          previousLabel="이전 초대장 디자인"
          nextLabel="다음 초대장 디자인"
          onMove={direction => {
            if (direction === 'left') emblaApi?.scrollPrev(reducedMotion);
            else emblaApi?.scrollNext(reducedMotion);
          }}
        />
      </div>
    </section>
  );
}
