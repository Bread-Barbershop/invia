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
  const hasHandledInitialLayoutRef = useRef(false);
  const focusedCardIdRef = useRef<string | null>(null);
  // 바로 전 렌더에서 보던 카드. 목록이 줄거나 늘었을 때 돌아갈 자리를 정하는 데 쓴다.
  const previousSelectionRef = useRef<{ id: string | null; index: number }>({
    id: null,
    index: startIndex,
  });
  const currentSelection = {
    id: items[selectedIndex]?.id ?? null,
    index: selectedIndex,
  };
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'center',
    containScroll: false,
    duration: 40,
    loop: false,
    slidesToScroll: 1,
    startIndex,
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

    if (!hasHandledInitialLayoutRef.current) {
      hasHandledInitialLayoutRef.current = true;
      return;
    }

    emblaApi.reInit();

    if (items.length === 0) {
      return;
    }

    // 목록 길이만 보고 목록 끝으로 이동하면, 초대장을 지울 때마다 선택이 마지막 카드로
    // 튄다. 보던 카드(없으면 같은 순번)를 유지한다. 아직 고른 카드가 없는 첫 로드 때는
    // 지금까지처럼 startIndex(가장 최근 초대장)로 이동한다.
    const previous = previousSelectionRef.current;
    const nextIndex = previous.id
      ? resolveIndexAfterItemsChange({
          previousIndex: previous.index,
          previousSelectedId: previous.id,
          ids: items.map(item => item.id),
        })
      : Math.max(0, Math.min(startIndex, items.length - 1));
    emblaApi.scrollTo(nextIndex, true);
  }, [emblaApi, items, startIndex]);

  useEffect(() => {
    previousSelectionRef.current = currentSelection;
    // currentSelection 은 items·selectedIndex 에서 계산되므로 이 둘만 보면 된다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, selectedIndex]);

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
