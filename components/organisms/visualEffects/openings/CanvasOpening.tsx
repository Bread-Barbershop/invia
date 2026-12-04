'use client';

import { useEffect, useRef, useState } from 'react';

import styles from './CanvasOpening.module.css';
import {
  mountOpeningPlayer,
  type OpeningMode,
  type OpeningOptions,
} from './openingPlayer';

type CanvasOpeningProps = OpeningOptions & {
  onComplete: () => void;
  showPlaybackControls?: boolean;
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
  onReady,
  kind,
  color,
  message,
  speed,
  posterUrl,
  photoUrl,
  posterNames,
  posterTitle,
  posterDate,
  posterOccasion,
  posterEventType,
  posterPhotoCrop,
  stampCrop,
  galleryPreview,
  onComplete,
  showPlaybackControls = true,
}: CanvasOpeningProps) {
  const stage = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const player = useRef<ReturnType<typeof mountOpeningPlayer> | null>(null);
  const complete = useRef(onComplete);
  const [mode, setMode] = useState<OpeningMode>('idle');
  const [firstName, secondName] = posterNames ?? [];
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
    const openingAction = showPlaybackControls ? primary.current : stage.current;
    openingAction?.focus({ preventScroll: true });
  }, [showPlaybackControls]);

  useEffect(() => {
    if (!stage.current || !canvas.current) return;
    const mounted = mountOpeningPlayer(
      stage.current,
      canvas.current,
      {
        onReady,
        kind,
        color,
        message,
        speed,
        posterUrl,
        photoUrl,
        posterNames: [firstName, secondName].filter(
          (name): name is string => !!name
        ),
        posterTitle,
        posterDate,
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
    onReady,
    kind,
    color,
    message,
    speed,
    posterUrl,
    photoUrl,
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
        : kind === 'gift'
          ? '매듭 풀기'
          : kind === 'ribbon'
            ? '리본 풀기'
            : kind === 'birthdayPost'
              ? '봉투 열기'
              : '연출 보기';
  const stageCanPlay = showPlaybackControls || mode === 'idle';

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
        tabIndex={showPlaybackControls ? -1 : undefined}
        data-invia-opening-action={showPlaybackControls ? undefined : ''}
        aria-label={stageCanPlay ? action : '초대장 오프닝 재생 중'}
        aria-disabled={stageCanPlay ? undefined : true}
        onClick={
          stageCanPlay
            ? event => player.current?.stageClick(event.detail === 0)
            : undefined
        }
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
      {showPlaybackControls && (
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
      )}
    </div>
  );
}
