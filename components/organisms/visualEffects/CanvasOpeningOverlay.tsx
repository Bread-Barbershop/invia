'use client';

import { lazy, Suspense, useLayoutEffect, useRef } from 'react';

import type { AdvancedOpening } from '@/shared/utils/invitationOpenings';

import type { InvitationOpeningPoster } from './VisualEffectsPreview';
import type { RefObject } from 'react';

type CanvasOpeningOverlayProps = InvitationOpeningPoster & {
  kind: AdvancedOpening;
  color: string;
  message?: string;
  speed: number;
  onComplete: () => void;
  showPlaybackControls?: boolean;
};

function OpeningFallback({
  onComplete,
  showPlaybackControls = true,
}: Pick<CanvasOpeningOverlayProps, 'onComplete' | 'showPlaybackControls'>) {
  return (
    <div className="absolute inset-0 flex items-end justify-center bg-[#f7f3ed] p-8">
      <button
        type="button"
        className="min-h-11 rounded-full border border-black/15 bg-white px-6 text-sm text-neutral-800"
        data-invia-opening-action
        onClick={onComplete}
      >
        {showPlaybackControls ? '건너뛰기' : '초대장 보기'}
      </button>
    </div>
  );
}

const CanvasOpening = lazy(() =>
  import('./openings/CanvasOpening').then(
    module => ({ default: module.CanvasOpening }),
    () => ({ default: OpeningFallback })
  )
);

export function CanvasOpeningOverlay({
  contained,
  contentRef,
  showPlaybackControls = true,
  ...props
}: CanvasOpeningOverlayProps & {
  contained: boolean;
  contentRef?: RefObject<HTMLElement | null>;
}) {
  const overlayRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (contained) {
      const previousFocus = document.activeElement;
      const content = contentRef?.current;
      const wasInert = content?.hasAttribute('inert') ?? false;
      content?.setAttribute('inert', '');
      frameRef.current
        ?.querySelector<HTMLElement>('[data-invia-opening-action]')
        ?.focus({ preventScroll: true });
      return () => {
        content?.toggleAttribute('inert', wasInert);
        if (previousFocus instanceof HTMLElement) {
          previousFocus.focus({ preventScroll: true });
        }
      };
    }

    const dialog = overlayRef.current;
    if (!dialog) return;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, [contained, contentRef]);

  const stage = (
    <Suspense
      fallback={
        showPlaybackControls ? (
          <OpeningFallback onComplete={props.onComplete} />
        ) : (
          <div className="absolute inset-0 bg-[#f7f3ed]" aria-hidden="true" />
        )
      }
    >
      <CanvasOpening {...props} showPlaybackControls={showPlaybackControls} />
    </Suspense>
  );

  if (contained) {
    return (
      <div
        ref={frameRef}
        role="dialog"
        aria-label="초대장 오프닝"
        className="absolute inset-0 z-[61] overflow-hidden"
        onKeyDown={event => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          props.onComplete();
        }}
      >
        {stage}
      </div>
    );
  }

  return (
    <dialog
      ref={overlayRef}
      aria-label="초대장 오프닝"
      aria-modal="true"
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-transparent"
      onCancel={event => {
        event.preventDefault();
        props.onComplete();
      }}
    >
      {stage}
    </dialog>
  );
}
