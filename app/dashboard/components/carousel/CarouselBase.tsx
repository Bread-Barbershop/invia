'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import type {
  InvitationPreviewTarget,
  InviteListItem,
} from '@/app/dashboard/types';
import type { CardActionFailureMessage } from '@/app/dashboard/utils/cardActionMessage';

import {
  dashboardCarouselLayout,
  dashboardCarouselStageStyle,
} from './carouselLayout';
import { resolveIndexAfterItemsChange } from './carouselSelection';
import CarouselTrack from './CarouselTrack';
import {
  CarouselCardItem,
  type ShareAudienceLink,
  type ShareAudienceWithKakao,
} from './carouselTypes';
import CarouselController from './controller/CarouselController';

function haveSameCardIds(
  previousIds: readonly string[],
  nextIds: readonly string[]
) {
  return (
    previousIds.length === nextIds.length &&
    previousIds.every((id, index) => id === nextIds[index])
  );
}

type CarouselBaseProps = {
  items: CarouselCardItem[];
  startIndex?: number;
  showHeader?: boolean;
  showSideActions?: boolean;
  showCenterActions?: boolean;
  stageHeight?: string;
  selectedLift?: string;
  focusCardId?: string | null;
  onClone?: (invite: InviteListItem) => void;
  onDelete?: (folderId: string) => void | Promise<void>;
  onPreview?: (target: InvitationPreviewTarget) => void;
  onUpdate?: (folderId: string, uuid?: string) => void;
  onToggleVisibility?: (
    folderId: string,
    nextVisible: boolean
  ) => void | Promise<void>;
  onOpenLinkShare?: ShareAudienceLink;
  onShare?: ShareAudienceWithKakao;
  getGuestUrl?: (folderId: string) => string | null;
  isDeleting?: (folderId: string) => boolean;
  isSharing?: (folderId: string) => boolean;
  isVisibilityUpdating?: (folderId: string) => boolean;
  getVisibilityError?: (folderId: string) => CardActionFailureMessage | null;
};

function CarouselBase({
  items,
  startIndex = 0,
  showHeader = false,
  showSideActions = false,
  showCenterActions = false,
  stageHeight = dashboardCarouselLayout.stageHeight,
  selectedLift,
  focusCardId,
  onClone,
  onDelete,
  onPreview,
  onUpdate,
  onToggleVisibility,
  onOpenLinkShare,
  onShare,
  getGuestUrl,
  isDeleting,
  isSharing,
  isVisibilityUpdating,
  getVisibilityError,
}: CarouselBaseProps) {
  const [selectedIndex, setSelectedIndex] = useState(startIndex);
  const focusedCardIdRef = useRef<string | null>(null);
  const [initialStartIndex] = useState(startIndex);
  const previousItemIdsRef = useRef(items.map(item => item.id));
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'center',
    containScroll: false,
    duration: 40,
    loop: false,
    slidesToScroll: 1,
    // 카드 목록은 ID 순서 변경 effect에서 직접 재초기화한다.
    watchSlides: false,
    startIndex: initialStartIndex,
  });

  useEffect(() => {
    if (!emblaApi) return;

    const syncSelectedIndex = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    syncSelectedIndex();
    emblaApi.on('select', syncSelectedIndex);
    emblaApi.on('reInit', syncSelectedIndex);

    return () => {
      emblaApi.off('select', syncSelectedIndex);
      emblaApi.off('reInit', syncSelectedIndex);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    const ids = items.map(item => item.id);
    const previousIds = previousItemIdsRef.current;
    if (haveSameCardIds(previousIds, ids)) return;

    const previousIndex = emblaApi.selectedScrollSnap();
    const previousSelectedId = previousIds[previousIndex] ?? null;
    previousItemIdsRef.current = ids;
    // Embla의 자동 슬라이드 감지는 끄고, 카드 ID 순서가 바뀐 경우에만 재초기화한다.
    emblaApi.reInit();

    if (ids.length === 0) return;

    // 보던 카드가 남아 있으면 ID로 찾고, 삭제됐으면 같은 순번을 유지한다.
    // 빈 목록에서 첫 카드들이 들어온 경우에만 startIndex(가장 최근 카드)를 사용한다.
    const nextIndex =
      previousIds.length === 0
        ? Math.max(0, Math.min(startIndex, ids.length - 1))
        : resolveIndexAfterItemsChange({
            previousIndex,
            previousSelectedId,
            ids,
          });
    emblaApi.scrollTo(nextIndex, true);
  }, [emblaApi, items, startIndex]);

  useEffect(() => {
    if (!emblaApi || !focusCardId || focusedCardIdRef.current === focusCardId) {
      return;
    }

    const index = items.findIndex(item => item.id === focusCardId);
    if (index < 0) return;

    focusedCardIdRef.current = focusCardId;
    emblaApi.scrollTo(index, true);
    const slide = emblaApi.slideNodes()[index];
    const cardButton = slide?.querySelector<HTMLElement>('[data-card-select]');
    (cardButton ?? slide)?.focus({ preventScroll: true });
  }, [emblaApi, focusCardId, items]);

  const handleSelect = useCallback(
    (index: number) => {
      emblaApi?.scrollTo(index);
    },
    [emblaApi]
  );

  const handleMove = useCallback(
    (direction: 'left' | 'right') => {
      if (!emblaApi || items.length === 0) return;

      const currentIndex = emblaApi.selectedScrollSnap();
      const delta = direction === 'left' ? -1 : 1;
      const nextIndex = Math.max(
        0,
        Math.min(currentIndex + delta, items.length - 1)
      );

      emblaApi?.scrollTo(nextIndex);
    },
    [emblaApi, items.length]
  );

  return (
    <section
      className="relative left-1/2 w-screen -translate-x-1/2"
      style={{ ...dashboardCarouselStageStyle, height: stageHeight }}
    >
      <CarouselTrack
        emblaRef={emblaRef}
        items={items}
        isReady={Boolean(emblaApi)}
        selectedIndex={selectedIndex}
        showHeader={showHeader}
        showSideActions={showSideActions}
        showCenterActions={showCenterActions}
        selectedLift={selectedLift}
        onSelect={handleSelect}
        onClone={onClone}
        onDelete={onDelete}
        onPreview={onPreview}
        onUpdate={onUpdate}
        onToggleVisibility={onToggleVisibility}
        onOpenLinkShare={onOpenLinkShare}
        onShare={onShare}
        getGuestUrl={getGuestUrl}
        isDeleting={isDeleting}
        isSharing={isSharing}
        isVisibilityUpdating={isVisibilityUpdating}
        getVisibilityError={getVisibilityError}
      />
      <div className="absolute inset-x-0 bottom-0 z-10">
        <CarouselController onMove={handleMove} />
      </div>
    </section>
  );
}

export default CarouselBase;
