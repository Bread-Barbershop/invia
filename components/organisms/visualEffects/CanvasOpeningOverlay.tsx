'use client';

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import type { AdvancedOpening } from '@/shared/utils/invitationOpenings';

import { OpeningLoading } from './OpeningLoading';

import type { CanvasOpening as CanvasOpeningView } from './openings/CanvasOpening';
import type { InvitationOpeningPoster } from './VisualEffectsPreview';
import type { ComponentProps, ComponentType, RefObject } from 'react';

type CanvasOpeningOverlayProps = InvitationOpeningPoster & {
  kind: AdvancedOpening;
  color: string;
  message?: string;
  speed: number;
  onComplete: () => void;
  showPlaybackControls?: boolean;
};

function OpeningUnavailable({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    onComplete();
  }, [onComplete]);
  return null;
}

const CanvasOpening = lazy<
  ComponentType<ComponentProps<typeof CanvasOpeningView>>
>(() =>
  import('./openings/CanvasOpening').then(
    module => ({ default: module.CanvasOpening }),
    () => ({ default: OpeningUnavailable })
  )
);

export function CanvasOpeningOverlay({
  contained,
  contentRef,
  ...props
}: CanvasOpeningOverlayProps & {
  contained: boolean;
  contentRef?: RefObject<HTMLElement | null>;
}) {
  const overlayRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const markSceneReady = useCallback(() => setSceneReady(true), []);
  const waitsForScene = props.showPlaybackControls === false;

  useLayoutEffect(() => {
    if (contained) {
      const previousFocus = document.activeElement;
      const content = contentRef?.current;
      const wasInert = content?.hasAttribute('inert') ?? false;
      content?.setAttribute('inert', '');
      const frame = frameRef.current;
      const action = frame?.querySelector<HTMLElement>(
        '[data-invia-opening-action]'
      );
      (action ?? frame)?.focus({ preventScroll: true });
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
    <Suspense fallback={<OpeningLoading />}>
      <CanvasOpening
        {...props}
        onReady={waitsForScene ? markSceneReady : undefined}
      />
      {waitsForScene && !sceneReady && <OpeningLoading />}
    </Suspense>
  );

  if (contained) {
    return (
      <div
        ref={frameRef}
        role="dialog"
        aria-label="초대장 오프닝"
        tabIndex={-1}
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
