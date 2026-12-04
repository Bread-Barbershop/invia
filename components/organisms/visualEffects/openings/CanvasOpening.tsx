'use client';

import { useEffect, useRef, useState } from 'react';

import type { ResolvedInvitationEffects } from '@/shared/utils/invitationEffects';
import {
  INTERACTIVE_OPENING_ACTIONS,
  normalizeOpeningEventType,
} from '@/shared/utils/invitationOpenings';
import {
  defaultOpeningMessage,
  type OpeningCustomization,
} from '@/shared/utils/openingCustomization';

import { AmbientParticles } from '../ParticleLayer';

import styles from './CanvasOpening.module.css';
import {
  mountOpeningPlayer,
  type OpeningMode,
  type OpeningOptions,
} from './openingPlayer';

type CanvasOpeningProps = OpeningOptions & {
  onComplete: () => void;
  openingAtmosphere?: ResolvedInvitationEffects;
};

function openingCrop(x?: number, y?: number, width?: number, height?: number) {
  if (
    x !== undefined &&
    y !== undefined &&
    width !== undefined &&
    height !== undefined
  ) {
    return { x, y, width, height };
  }
}

export function CanvasOpening({
  kind,
  color,
  message,
  speed,
  posterUrl,
  photoUrl,
  photoUrls,
  customization,
  posterNames,
  posterTitle,
  posterDate,
  posterOccasion,
  posterEventType,
  posterPhotoCrop,
  stampCrop,
  galleryPreview,
  onComplete,
  openingAtmosphere,
}: CanvasOpeningProps) {
  const stage = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const player = useRef<ReturnType<typeof mountOpeningPlayer> | null>(null);
  const complete = useRef(onComplete);
  const [mode, setMode] = useState<OpeningMode>('idle');
  const [firstName, secondName] = posterNames ?? [];
  const photoList = JSON.stringify(photoUrls ?? []);
  const customizationData = JSON.stringify(customization ?? {});
  const isKnot = kind === 'gift' || kind === 'ribbon';
  const {
    x: cropX,
    y: cropY,
    width: cropWidth,
    height: cropHeight,
  } = posterPhotoCrop ?? {};
  const {
    x: stampX,
    y: stampY,
    width: stampWidth,
    height: stampHeight,
  } = stampCrop ?? {};

  useEffect(() => {
    complete.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    primary.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!stage.current || !canvas.current) return;
    const configuration = JSON.parse(customizationData) as OpeningCustomization;
    const showNames = configuration.showNames !== false;
    const mounted = mountOpeningPlayer(
      stage.current,
      canvas.current,
      {
        kind,
        color,
        message:
          message ??
          defaultOpeningMessage(
            kind,
            normalizeOpeningEventType(posterEventType)
          ),
        speed,
        posterUrl,
        photoUrl,
        photoUrls: JSON.parse(photoList) as string[],
        customization: configuration,
        posterNames: (showNames ? [firstName, secondName] : []).filter(
          (name): name is string => !!name
        ),
        posterTitle: showNames ? posterTitle : undefined,
        posterDate: configuration.showDate === false ? undefined : posterDate,
        posterOccasion,
        posterEventType,
        galleryPreview,
        posterPhotoCrop: openingCrop(cropX, cropY, cropWidth, cropHeight),
        stampCrop: openingCrop(stampX, stampY, stampWidth, stampHeight),
      },
      setMode,
      () => complete.current()
    );
    player.current = mounted;
    return () => {
      mounted.dispose();
      player.current = null;
    };
  }, [
    kind,
    color,
    message,
    speed,
    posterUrl,
    photoUrl,
    photoList,
    customizationData,
    firstName,
    secondName,
    posterTitle,
    posterDate,
    posterOccasion,
    posterEventType,
    galleryPreview,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    stampX,
    stampY,
    stampWidth,
    stampHeight,
  ]);

  const action =
    mode === 'playing'
      ? '일시 정지'
      : mode === 'paused'
        ? '이어서 보기'
        : (INTERACTIVE_OPENING_ACTIONS[kind] ?? '연출 보기');

  return (
    <div
      className={styles.root}
      data-opening={kind}
      hidden={mode === 'done'}
      lang="ko"
    >
      <button
        ref={stage}
        type="button"
        className={styles.stage}
        tabIndex={-1}
        aria-label={action}
        onClick={event => player.current?.stageClick(event.detail === 0)}
        onPointerDownCapture={event => {
          if (event.isPrimary) player.current?.resetStageClick();
        }}
      >
        <canvas ref={canvas} className={styles.canvas} aria-hidden />
        {isKnot && (
          <span
            className={styles.tail}
            hidden={mode !== 'idle'}
            aria-hidden
            onPointerDown={event => {
              if (
                event.button === 0 &&
                event.isPrimary &&
                player.current?.beginDrag(event)
              ) {
                event.currentTarget.setPointerCapture?.(event.pointerId);
              }
            }}
            onPointerMove={event => player.current?.moveDrag(event)}
            onPointerUp={event => player.current?.endDrag(event.pointerId)}
            onPointerCancel={event =>
              player.current?.endDrag(event.pointerId, true)
            }
            onLostPointerCapture={event =>
              player.current?.endDrag(event.pointerId, true)
            }
          />
        )}
      </button>
      {openingAtmosphere && (
        <AmbientParticles
          effects={openingAtmosphere}
          placement={openingAtmosphere.ambientScope}
          phase="opening"
          paused={mode === 'paused'}
        />
      )}
      <div className={styles.controls}>
        <button
          ref={primary}
          type="button"
          data-invia-opening-action=""
          onClick={() => player.current?.toggle()}
        >
          {action}
        </button>
        <button type="button" onClick={() => player.current?.finish()}>
          건너뛰기
        </button>
      </div>
    </div>
  );
}
