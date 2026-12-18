'use client';

import { useEffect, useRef, type RefObject } from 'react';

import type { ResolvedInvitationEffects } from '@/shared/utils/invitationEffects';
import { normalizeOpeningEventType } from '@/shared/utils/invitationOpenings';
import {
  defaultOpeningMessage,
  type OpeningCustomization,
} from '@/shared/utils/openingCustomization';

import { AmbientParticles } from '../ParticleLayer';

import styles from './CanvasOpening.module.css';
import { mountOpeningPlayer, type OpeningOptions } from './openingPlayer';

type CanvasOpeningProps = OpeningOptions & {
  contentRef?: RefObject<HTMLElement | null>;
  onReady?: () => void;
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
  contentRef,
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
  onReady,
  onComplete,
  openingAtmosphere,
}: CanvasOpeningProps) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const callbacks = useRef({ onReady, onComplete });
  const [firstName, secondName] = posterNames ?? [];
  const photoList = JSON.stringify(photoUrls ?? []);
  const customizationData = JSON.stringify(customization ?? {});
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
    callbacks.current = { onReady, onComplete };
  }, [onReady, onComplete]);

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
      () => callbacks.current.onReady?.(),
      () => callbacks.current.onComplete(),
      contentRef?.current
    );
    return mounted.dispose;
  }, [
    contentRef,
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

  return (
    <div ref={stage} className={styles.root} data-opening={kind} aria-hidden>
      <canvas ref={canvas} className={styles.canvas} />
      {openingAtmosphere && (
        <AmbientParticles
          effects={openingAtmosphere}
          placement={openingAtmosphere.ambientScope}
          phase="opening"
        />
      )}
    </div>
  );
}
