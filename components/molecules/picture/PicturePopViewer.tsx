import useEmblaCarousel from 'embla-carousel-react';
import { X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';

import { GalleryImage } from '@/components/organisms/gallery/components/GalleryImage';
import GalleryNavButtons from '@/components/organisms/gallery/components/GalleryNavButtons';
import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { cn } from '@/shared/utils/cn';

interface Props {
  isOpen: boolean;
  images: string[];
  ratio: '1:1' | '4:3' | '3:4' | '16:9' | '9:16';
  startIndex: number;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

export const PicturePopViewer = ({
  isOpen,
  images,
  startIndex = 0,
  onClose,
  ratio = '1:1',
}: Props) => {
  const backdropDismiss = useBackdropDismiss<HTMLDivElement>(onClose);
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const pathname = usePathname();

  const initialIndex = useMemo(() => {
    if (!images.length) return 0;
    return Math.max(0, Math.min(startIndex, images.length - 1));
  }, [startIndex, images.length]);

  const isLoop = images.length > 1;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    startIndex: initialIndex,
    loop: isLoop,
    align: 'center',
    containScroll: isLoop ? false : 'trimSnaps',
    watchDrag: true,
  });

  const dialogRef = useRef<HTMLDivElement>(null);

  // Embla 상태를 직접 구독해 시작 위치와 페이지 번호를 항상 일치시킨다.
  const subscribeToSelection = useCallback(
    (notify: () => void) => {
      if (!emblaApi) return () => {};
      emblaApi.on('select', notify);
      emblaApi.on('reInit', notify);
      return () => {
        emblaApi.off('select', notify);
        emblaApi.off('reInit', notify);
      };
    },
    [emblaApi]
  );
  const getSelectedIndex = useCallback(
    () => (isOpen && emblaApi ? emblaApi.selectedScrollSnap() : initialIndex),
    [isOpen, emblaApi, initialIndex]
  );
  const selectedIndex = useSyncExternalStore(
    subscribeToSelection,
    getSelectedIndex,
    () => initialIndex
  );

  // 다이얼로그가 열릴 때 포커스를 이동하고, 닫힐 때 원래 요소로 돌려놓는다.
  useEffect(() => {
    if (!isOpen || !isClient) return;
    const previousFocus = document.activeElement;
    dialogRef.current?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [isOpen, isClient]);

  // isOpen 또는 startIndex 변경 시 해당 슬라이드로 이동 (embla select 이벤트가 selectedIndex를 갱신)
  useEffect(() => {
    if (!isOpen || !emblaApi) return;
    const target = Math.max(0, Math.min(startIndex, images.length - 1));
    emblaApi.scrollTo?.(target, true);
  }, [isOpen, startIndex, emblaApi, images.length]);

  const ratioData = useMemo(() => {
    switch (ratio) {
      case '1:1':
        return { style: { aspectRatio: '1 / 1' }, value: 1 };
      case '4:3':
        return { style: { aspectRatio: '4 / 3' }, value: 4 / 3 };
      case '3:4':
        return { style: { aspectRatio: '3 / 4' }, value: 3 / 4 };
      case '16:9':
        return { style: { aspectRatio: '16 / 9' }, value: 16 / 9 };
      case '9:16':
        return { style: { aspectRatio: '9 / 16' }, value: 9 / 16 };
      default:
        return { style: { aspectRatio: '1 / 1' }, value: 1 };
    }
  }, [ratio]);

  // 키보드 조작: Escape(닫기), ArrowLeft(이전), ArrowRight(다음)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        emblaApi?.scrollPrev();
      } else if (e.key === 'ArrowRight') {
        emblaApi?.scrollNext();
      } else if (e.key === 'Tab') {
        const dialog = dialogRef.current;
        const buttons = dialog?.querySelectorAll<HTMLButtonElement>(
          'button:not([disabled])'
        );
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === dialog)
        ) {
          e.preventDefault();
          last.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last || document.activeElement === dialog)
        ) {
          e.preventDefault();
          first.focus();
        } else if (!dialog?.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, emblaApi]);

  if (!isOpen || !isClient) return null;

  const portalElement =
    document.getElementById('preview-container') ||
    (typeof document !== 'undefined' ? document.body : null);
  if (!portalElement) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="사진 확대 보기"
      ref={dialogRef}
      tabIndex={-1}
      className={cn(
        'modal-reveal inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex justify-center items-center flex-col px-4 select-none',
        pathname?.startsWith('/editor') ? 'absolute' : 'fixed'
      )}
      {...backdropDismiss}
    >
      <button
        type="button"
        aria-label="닫기"
        onClick={e => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-[max(12px,env(safe-area-inset-top))] right-[max(12px,env(safe-area-inset-right))] z-50 grid size-11 place-items-center rounded-full bg-black/60 text-white shadow-lg focus-visible:outline-white motion-safe:transition-transform active:scale-95"
      >
        <X aria-hidden="true" size={21} />
      </button>

      {/* 이미지 뷰어 컨테이너 */}
      <div
        className={cn(
          'w-full relative mx-auto flex items-center justify-center'
        )}
        style={{
          ...ratioData.style,
          maxWidth: `calc(85vh * ${ratioData.value})`,
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Embla 캐러셀 뷰포트 */}
        <div
          className="relative w-full h-full overflow-hidden rounded-lg bg-black/20"
          ref={emblaRef}
        >
          <div className="flex h-full touch-pan-y">
            {images.map((src, idx) => (
              <div
                key={idx}
                className="flex-[0_0_100%] min-w-0 relative h-full flex items-center justify-center select-none"
              >
                {/* 현재 사진과 양옆 사진은 미리 불러와 넘길 때 비지 않게 합니다. */}
                <GalleryImage
                  src={src}
                  alt={`갤러리 사진 ${idx + 1} / ${images.length}`}
                  errorLabel={`갤러리 사진 ${idx + 1} / ${images.length}을 불러오지 못했어요`}
                  loading={
                    Math.abs(idx - selectedIndex) <= 1 ? 'eager' : 'lazy'
                  }
                  fetchPriority={idx === selectedIndex ? 'high' : 'auto'}
                  className="object-cover select-none"
                />
              </div>
            ))}
            {images.length === 0 && (
              <div className="w-full h-full bg-gray-900 text-white flex-center">
                이미지를 불러올 수 없습니다.
              </div>
            )}
          </div>
        </div>

        {/* 이전 / 다음 (< >) 버튼 */}
        {images.length > 1 && (
          <GalleryNavButtons
            emblaApi={emblaApi}
            className="pointer-events-none"
            buttonClassName="w-10 h-10 bg-black/50 hover:bg-black/80 text-white border-white/20 shadow-lg active:scale-90"
          />
        )}
      </div>

      {/* 페이지 인디케이터 (1 / 5) — 넘길 때마다 화면 읽기 프로그램에도 알린다. */}
      {images.length > 1 && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="mt-3 px-3 py-1 bg-black/50 backdrop-blur-sm text-white/90 text-xs font-medium rounded-full pointer-events-none"
        >
          <span aria-hidden="true">
            {selectedIndex + 1} / {images.length}
          </span>
          <span className="sr-only">
            총 {images.length}장 중 {selectedIndex + 1}번째 사진
          </span>
        </div>
      )}
    </div>,
    portalElement
  );
};
