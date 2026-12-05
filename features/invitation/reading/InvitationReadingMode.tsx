'use client';

import { Minus, Plus, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import {
  POSTER_CANVAS_HEIGHT,
  POSTER_CANVAS_WIDTH,
} from '@/shared/constants/posterCanvas';
import { useResolvedImageSource } from '@/shared/hooks/useResolvedImageSource';
import { cn } from '@/shared/utils/cn';

import styles from './InvitationReadingMode.module.css';

import type { ReadingPosterDetails } from './readingPoster';

export function ReadingModeToolbar({
  children,
  phoneFrame = false,
}: {
  children: ReactNode;
  phoneFrame?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="초대장 보기 설정"
      className={cn(styles.toolbar, phoneFrame && styles.phoneToolbar)}
    >
      {children}
    </div>
  );
}

export function ReadingModeToggle({
  large,
  onToggle,
}: {
  large: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={large}
      onClick={onToggle}
      className={styles.control}
    >
      <span className={styles.pill}>
        <span className={styles.glyph} aria-hidden="true">
          가<sup>{large ? '−' : '+'}</sup>
        </span>
        {large ? '기본 글씨' : '큰 글씨'}
      </span>
    </button>
  );
}

export function ReadableInvitationPoster({
  large,
  source,
  details,
  children,
}: {
  large: boolean;
  source?: string;
  details?: ReadingPosterDetails;
  children: ReactNode;
}) {
  const src = useResolvedImageSource(source);
  const [zoomOpen, setZoomOpen] = useState(false);
  const reflow = large ? details : undefined;
  const crop = reflow?.photoCrop;

  return (
    <>
      {reflow ? (
        <div
          className={cn(
            styles.readingPoster,
            reflow.tone === 'sky' && styles.skyPoster,
            reflow.recipient && styles.postalPoster
          )}
        >
          <div className={styles.posterHeading}>
            {reflow.occasion && reflow.title && (
              <p className={styles.occasion}>{reflow.occasion}</p>
            )}
            {(reflow.title || reflow.occasion) && (
              <h1 className={styles.title}>
                {reflow.title || reflow.occasion}
              </h1>
            )}
            {reflow.date && <p className={styles.date}>{reflow.date}</p>}
            {reflow.venue && <p>{reflow.venue}</p>}
          </div>
          {crop && src && (
            <div
              className={styles.posterCrop}
              style={{
                aspectRatio: `${crop.width * POSTER_CANVAS_WIDTH} / ${crop.height * POSTER_CANVAS_HEIGHT}`,
              }}
            >
              {/* This is the same flattened image the standard cover uses, clipped to its public photo frame. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt="초대장 표지 사진"
                width={POSTER_CANVAS_WIDTH}
                height={POSTER_CANVAS_HEIGHT}
                style={{
                  width: `${100 / crop.width}%`,
                  left: `${(-100 * crop.x) / crop.width}%`,
                  transform: `translateY(${-100 * crop.y}%)`,
                }}
              />
            </div>
          )}
          {(reflow.recipient || reflow.message || reflow.sender) && (
            <div className={styles.letter}>
              {reflow.recipient && (
                <p className={styles.recipient}>{reflow.recipient}</p>
              )}
              {reflow.message && <p>{reflow.message}</p>}
              {reflow.sender && (
                <p className={styles.sender}>
                  보낸 사람 <strong>{reflow.sender}</strong>
                </p>
              )}
            </div>
          )}
          {src && (
            <button
              type="button"
              className={styles.openOriginal}
              onClick={() => setZoomOpen(true)}
            >
              원본 표지 확대
            </button>
          )}
        </div>
      ) : (
        <div className={styles.originalPoster}>
          {children}
          {src && (
            <button
              type="button"
              className={styles.zoomTarget}
              aria-label="원본 표지 확대"
              onClick={() => setZoomOpen(true)}
            >
              {large && <span className={styles.pill}>원본 표지 확대</span>}
            </button>
          )}
        </div>
      )}
      {zoomOpen && src && (
        <PosterZoom src={src} onClose={() => setZoomOpen(false)} />
      )}
    </>
  );
}

function PosterZoom({ src, onClose }: { src: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [zoom, setZoom] = useState(2);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    close.current?.focus();
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const element = viewport.current;
    if (element)
      element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
  }, [zoom]);

  return createPortal(
    <dialog
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="원본 표지 확대"
      className={styles.zoomDialog}
      onCancel={event => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') event.stopPropagation();
      }}
    >
      <div className={styles.zoomToolbar}>
        <button
          type="button"
          disabled={zoom <= 1}
          aria-label="축소"
          onClick={() => setZoom(value => Math.max(1, value - 0.5))}
        >
          <Minus size={18} aria-hidden />
        </button>
        <output aria-live="polite">{Math.round(zoom * 100)}%</output>
        <button
          type="button"
          disabled={zoom >= 4}
          aria-label="확대"
          onClick={() => setZoom(value => Math.min(4, value + 0.5))}
        >
          <Plus size={18} aria-hidden />
        </button>
        <button type="button" ref={close} aria-label="닫기" onClick={onClose}>
          <X size={20} aria-hidden />
        </button>
      </div>
      <div
        ref={viewport}
        className={styles.zoomViewport}
        onPointerDown={event => {
          if (event.pointerType !== 'mouse' || event.button !== 0) return;
          const element = event.currentTarget;
          element.setPointerCapture(event.pointerId);
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            left: element.scrollLeft,
            top: element.scrollTop,
          };
        }}
        onPointerMove={event => {
          const origin = drag.current;
          if (!origin) return;
          event.currentTarget.scrollLeft =
            origin.left + origin.x - event.clientX;
          event.currentTarget.scrollTop = origin.top + origin.y - event.clientY;
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        tabIndex={0}
        role="region"
        aria-label="확대한 표지. 스크롤 또는 드래그로 이동"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          draggable={false}
          src={src}
          alt="확대한 초대장 원본 표지"
          width={POSTER_CANVAS_WIDTH}
          height={POSTER_CANVAS_HEIGHT}
          style={{ width: `${zoom * 100}%` }}
        />
      </div>
    </dialog>,
    document.body
  );
}
