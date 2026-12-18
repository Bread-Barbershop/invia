'use client';

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useEffectEvent,
  useState,
} from 'react';

import type { ResolvedInvitationEffects } from '@/shared/utils/invitationEffects';
import type { AdvancedOpening } from '@/shared/utils/invitationOpenings';
import type { OpeningCustomization } from '@/shared/utils/openingCustomization';

import { OpeningLoading } from './OpeningLoading';
import { useOpeningDialog } from './useOpeningDialog';

import type { CanvasOpening as CanvasOpeningView } from './openings/CanvasOpening';
import type { InvitationOpeningPoster } from './VisualEffectsPreview';
import type { ComponentProps, ComponentType, RefObject } from 'react';

const OPENING_LOAD_TIMEOUT_MS = 8_000;

type CanvasOpeningOverlayProps = InvitationOpeningPoster & {
  kind: AdvancedOpening;
  color: string;
  message?: string;
  speed: number;
  customization?: OpeningCustomization;
  onComplete: () => void;
  openingAtmosphere?: ResolvedInvitationEffects;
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
  onComplete,
  ...props
}: CanvasOpeningOverlayProps & {
  contained: boolean;
  contentRef?: RefObject<HTMLElement | null>;
}) {
  const { dialogRef, frameRef } = useOpeningDialog(contained, contentRef);
  const [sceneReady, setSceneReady] = useState(false);
  const handleReady = useCallback(() => setSceneReady(true), []);
  const completeOnTimeout = useEffectEvent(onComplete);

  useEffect(() => {
    if (sceneReady) return;
    const timeout = window.setTimeout(
      () => completeOnTimeout(),
      OPENING_LOAD_TIMEOUT_MS
    );
    return () => window.clearTimeout(timeout);
  }, [sceneReady]);

  const stage = (
    <>
      <Suspense fallback={null}>
        <CanvasOpening
          {...props}
          contentRef={contentRef}
          onReady={handleReady}
          onComplete={onComplete}
        />
      </Suspense>
      {!sceneReady && <OpeningLoading />}
    </>
  );

  if (contained) {
    return (
      <div
        ref={frameRef}
        role="dialog"
        aria-label="초대장 오프닝"
        tabIndex={-1}
        className="absolute inset-0 z-[61] overflow-hidden outline-none"
        onKeyDown={event => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          onComplete();
        }}
      >
        {stage}
      </div>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="초대장 오프닝"
      aria-modal="true"
      data-invia-opening-dialog=""
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-transparent"
      onCancel={event => {
        event.preventDefault();
        onComplete();
      }}
    >
      {stage}
    </dialog>
  );
}
