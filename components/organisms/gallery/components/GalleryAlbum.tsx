import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { cn } from '@/shared/utils/cn';

import { GalleryItemVariants } from '../GalleryCarouselType';
import { useGallerySwipeClick } from '../hooks/useGallerySwipeClick';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

import styles from './galleryAlbum.module.css';
import { GalleryPhotoCard } from './GalleryPhotoCard';

import type { GalleryTemplateProps } from '../types/galleryType';
import type { PointerEvent } from 'react';

type AlbumStyle = 'light' | 'curtain' | 'print';
type Direction = -1 | 1;

const buttonStyle =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full cursor-pointer transition-colors hover:bg-black/5 focus-visible:outline-2 motion-reduce:transition-none';

function GalleryAlbum({
  effect,
  preview,
  ratio,
  imageClick,
  isAutoPlay,
}: GalleryTemplateProps & { effect: AlbumStyle }) {
  const count = preview.length;
  const reduceMotion = usePrefersReducedMotion();
  const [turn, setTurn] = useState({ page: 0, previous: -1, direction: 1 });
  const page = Math.min(turn.page, count - 1);
  const [paused, setPaused] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const { handlePointerDown, handleCardClick } =
    useGallerySwipeClick(imageClick);
  const canPlay = isAutoPlay && count > 1 && !reduceMotion;
  const playing = canPlay && !paused;
  // 편집기에서 자동 재생을 다시 켰을 때 이전의 수동 정지를 이어받지 않는다.
  if (!isAutoPlay && paused) setPaused(false);

  const step = useCallback(
    (direction: Direction) => {
      if (count < 2) return;
      setTurn(last => {
        const previous = Math.min(last.page, count - 1);
        return {
          previous,
          direction,
          page: (previous + direction + count) % count,
        };
      });
    },
    [count]
  );

  // 화면 밖이거나 브라우저가 백그라운드에 있으면 다음 사진을 요청하지 않는다.
  useEffect(() => {
    const target = stage.current;
    if (!playing || !target) return;
    let visible = typeof IntersectionObserver === 'undefined';
    let timer: number | undefined;
    const schedule = () => {
      window.clearInterval(timer);
      if (visible && !document.hidden) {
        timer = window.setInterval(() => {
          if (!pointer.current) step(1);
        }, 5000);
      }
    };
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            schedule();
          });
    observer?.observe(target);
    document.addEventListener('visibilitychange', schedule);
    schedule();
    return () => {
      window.clearInterval(timer);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [playing, step]);

  const move = (direction: Direction) => {
    if (canPlay) setPaused(true);
    step(direction);
  };

  const startSwipe = (event: PointerEvent<HTMLDivElement>) => {
    if (event.isPrimary === false || event.button !== 0) return;
    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    // 탭은 원래 사진에 전달하고, 사진 밖에서 끝난 스와이프도 받는다.
    if (event.target instanceof Element) {
      event.target.setPointerCapture?.(event.pointerId);
    }
    handlePointerDown(event);
  };

  const endSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    pointer.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      move(dx < 0 ? 1 : -1);
    }
  };

  if (!count) return null;

  // 앞뒤 한 장을 미리 준비해 전환 중에도 같은 이미지 노드를 재사용한다.
  const nearby = new Set([
    page,
    (page + count - 1) % count,
    (page + 1) % count,
  ]);

  return (
    <div className="w-full px-4" role="group" aria-label="사진 갤러리">
      <div
        ref={stage}
        className={cn(
          styles.stage,
          styles[effect],
          'touch-pan-y touch-pinch-zoom select-none'
        )}
        data-backward={turn.direction === -1}
        onFocus={() => {
          if (canPlay) setPaused(true);
        }}
        onPointerDown={startSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={() => {
          pointer.current = null;
        }}
      >
        <div className={cn(styles.frame, GalleryItemVariants({ ratio }))}>
          {Array.from(nearby, index => {
            const current = page === index;
            const layer = current
              ? 'current'
              : turn.previous === index
                ? 'outgoing'
                : 'ready';
            return (
              <div
                key={index}
                className={styles.layer}
                data-layer={layer}
                data-turn={turn.previous !== -1 && count > 1}
                aria-hidden={!current}
                inert={!current}
              >
                <GalleryPhotoCard
                  className={cn(
                    'relative size-full overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white',
                    imageClick && 'cursor-zoom-in'
                  )}
                  src={preview[index]}
                  imageClassName="object-cover"
                  slideIndex={index}
                  total={count}
                  onOpen={
                    current && imageClick
                      ? (i, event) => {
                          if (canPlay) setPaused(true);
                          handleCardClick(i, event);
                        }
                      : undefined
                  }
                />
              </div>
            );
          })}
        </div>
      </div>
      {count > 1 && (
        <div className="mt-2 flex items-center justify-center gap-2 tabular-nums">
          <button
            className={buttonStyle}
            type="button"
            aria-label="이전 사진"
            onClick={event => {
              event.stopPropagation();
              move(-1);
            }}
          >
            <ArrowLeft size={18} strokeWidth={1.4} aria-hidden />
          </button>
          <span
            aria-live={playing ? 'off' : 'polite'}
            aria-atomic="true"
            className="flex items-center gap-3 text-[0.85em]"
          >
            <span className="sr-only">사진 </span>
            {String(page + 1).padStart(2, '0')}
            <span className="sr-only"> / </span>
            <span aria-hidden className="relative h-px w-14 bg-current/20">
              <span
                className="absolute inset-0 origin-left bg-current motion-safe:transition-transform motion-safe:duration-(--duration-photo)"
                style={{ transform: `scaleX(${(page + 1) / count})` }}
              />
            </span>
            <span className="opacity-65">{String(count).padStart(2, '0')}</span>
          </span>
          <button
            className={buttonStyle}
            type="button"
            aria-label="다음 사진"
            onClick={event => {
              event.stopPropagation();
              move(1);
            }}
          >
            <ArrowRight size={18} strokeWidth={1.4} aria-hidden />
          </button>
          {canPlay && (
            <button
              className={buttonStyle}
              type="button"
              aria-label={paused ? '사진 자동 재생' : '사진 자동 재생 일시정지'}
              onClick={event => {
                event.stopPropagation();
                setPaused(previous => !previous);
              }}
            >
              {paused ? (
                <Play size={15} aria-hidden />
              ) : (
                <Pause size={15} aria-hidden />
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function LightAlbum(props: GalleryTemplateProps) {
  return <GalleryAlbum {...props} effect="light" />;
}

export function CurtainAlbum(props: GalleryTemplateProps) {
  return <GalleryAlbum {...props} effect="curtain" />;
}

export function PrintAlbum(props: GalleryTemplateProps) {
  return <GalleryAlbum {...props} effect="print" />;
}
