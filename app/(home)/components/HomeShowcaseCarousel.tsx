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

import type { showcaseItems } from './showcaseItems';
import type { UseEmblaCarouselType } from 'embla-carousel-react';

type EmblaApi = UseEmblaCarouselType[1];

/** 카드(미리보기를 여는 버튼)만 자동 넘김을 잠시 멈춘다. 화살표·토글은 멈추지 않는다. */
function isShowcaseCard(target: EventTarget | null) {
  return target instanceof Element && !!target.closest('[data-carousel-card]');
}

function isCarouselControl(target: EventTarget | null) {
  return target instanceof Element && !!target.closest('button, [role="button"]');
}

/**
 * 지금 몇 번째 카드가 보이는지 알려 주는 표시.
 * 카운터 하나 때문에 카드 69장이 다시 그려지지 않도록 따로 구독한다.
 */
function ShowcasePositionIndicator({
  emblaApi,
  total,
}: {
  emblaApi: EmblaApi;
  total: number;
}) {
  const [position, setPosition] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const sync = () => setPosition(emblaApi.selectedScrollSnap?.() ?? 0);
    sync();
    emblaApi.on('select', sync);
    emblaApi.on('reInit', sync);
    return () => {
      emblaApi.off('select', sync);
      emblaApi.off('reInit', sync);
    };
  }, [emblaApi]);

  return (
    <span
      aria-hidden="true"
      className="min-w-14 text-center font-pretendard text-sm tabular-nums text-white/70"
    >
      {(position % total) + 1} / {total}
    </span>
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
  // 사용자가 멈춤 버튼으로 직접 세운 상태. 포인터를 떼도 유지된다.
  const [userPaused, setUserPaused] = useState(false);
  const [pointerOverCard, setPointerOverCard] = useState(false);
  const [cardFocused, setCardFocused] = useState(false);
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
    userPaused ||
    pointerOverCard ||
    cardFocused ||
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
      onPointerOver={event => setPointerOverCard(isShowcaseCard(event.target))}
      onPointerLeave={() => setPointerOverCard(false)}
      onFocus={event =>
        setCardFocused(
          isShowcaseCard(event.target) &&
            event.target instanceof Element &&
            event.target.matches(':focus-visible')
        )
      }
      onBlur={() => setCardFocused(false)}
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
        preloadItemCount={5}
        showPreviewLabel
        onSelect={index => openPreview(items[index].id)}
      />
      <div className="absolute inset-x-0 bottom-0 z-10">
        <CarouselController
          previousLabel="이전 초대장 디자인"
          nextLabel="다음 초대장 디자인"
          // 동작 줄이기 설정에서는 마퀴가 처음부터 서므로 토글을 두지 않는다.
          autoScroll={
            reducedMotion
              ? undefined
              : { paused: userPaused, onToggle: () => setUserPaused(v => !v) }
          }
          onMove={direction => {
            if (direction === 'left') emblaApi?.scrollPrev(reducedMotion);
            else emblaApi?.scrollNext(reducedMotion);
          }}
        />
        <div className="pointer-events-none absolute inset-y-0 right-6 flex items-center">
          <ShowcasePositionIndicator emblaApi={emblaApi} total={cards.length} />
        </div>
      </div>
    </section>
  );
}
