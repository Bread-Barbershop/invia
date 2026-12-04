'use client';

import { useEffect, useRef, useState } from 'react';

import styles from './KnotOpening.module.css';
import {
  mountOpeningPlayer,
  type OpeningMode,
  type OpeningOptions,
} from './openingPlayer';

type KnotOpeningProps = OpeningOptions & { onComplete: () => void };

export function KnotOpening({
  kind,
  color,
  message,
  speed,
  posterUrl,
  photoUrl,
  posterTitle,
  posterDate,
  posterOccasion,
  posterPhotoCrop,
  onComplete,
}: KnotOpeningProps) {
  const stage = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const player = useRef<ReturnType<typeof mountOpeningPlayer> | null>(null);
  const complete = useRef(onComplete);
  const [mode, setMode] = useState<OpeningMode>('idle');
  const {
    x: cropX,
    y: cropY,
    width: cropWidth,
    height: cropHeight,
  } = posterPhotoCrop ?? {};

  useEffect(() => {
    complete.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    primary.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!stage.current || !canvas.current) return;
    const mounted = mountOpeningPlayer(
      stage.current,
      canvas.current,
      {
        kind,
        color,
        message,
        speed,
        posterUrl,
        photoUrl,
        posterTitle,
        posterDate,
        posterOccasion,
        posterPhotoCrop:
          cropX !== undefined &&
          cropY !== undefined &&
          cropWidth !== undefined &&
          cropHeight !== undefined
            ? { x: cropX, y: cropY, width: cropWidth, height: cropHeight }
            : undefined,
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
    posterTitle,
    posterDate,
    posterOccasion,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
  ]);

  const action =
    mode === 'playing'
      ? '일시 정지'
      : mode === 'paused'
        ? '이어서 보기'
        : kind === 'gift'
          ? '매듭 풀기'
          : '리본 풀기';

  return (
    <div className={styles.root} hidden={mode === 'done'} lang="ko">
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
      </button>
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
