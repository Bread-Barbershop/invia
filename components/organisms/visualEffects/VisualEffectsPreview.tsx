'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';

import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import {
  isDarkInvitationBackground,
  parseInvitationBackgroundColor,
} from '@/shared/utils/invitationBackgroundColor';
import type { ResolvedInvitationEffects } from '@/shared/utils/invitationEffects';
import type { OpeningPosterCrop } from '@/shared/utils/invitationOpeningPoster';
import { isAdvancedOpening } from '@/shared/utils/invitationOpenings';

import { CanvasOpeningOverlay } from './CanvasOpeningOverlay';
import { AmbientParticles } from './ParticleLayer';
import { useOpeningDialog } from './useOpeningDialog';

import type { AnimationEvent, CSSProperties, RefObject } from 'react';

type EffectsScope = 'viewport' | 'frame' | 'editor';

const ENVELOPE_DURATION_MS = 2600;

/** 봉투에서 나온 편지지가 실제 표지 자리에 정확히 놓이도록 크기와 위치를 맞춘다. */
function useEnvelopeLetter(
  contentRef?: RefObject<HTMLElement | null>,
  posterUrl?: string
) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [liveUrl, setLiveUrl] = useState<string>();

  useEffect(() => {
    const card = cardRef.current;
    const stage = card?.parentElement;
    if (!card || !stage) return;
    let frame = 0;
    let active = true;

    void import('./openings/openingPosterBounds').then(
      ({ openingPosterBounds, openingPosterSource }) => {
        // 표지는 봉투가 열리는 도중에 늦게 뜨거나 자리를 옮길 수 있다.
        const fit = () => {
          if (!active) return;
          frame = requestAnimationFrame(fit);
          const content = contentRef?.current;
          const { offsetWidth: width, offsetHeight: height } = card;
          if (!width || !height) return;
          const cover = openingPosterBounds(stage, content) ?? {
            x: 0,
            y: 0,
            width: stage.clientWidth,
            height: stage.clientHeight,
          };
          const scale = (width * 0.88) / cover.width;
          const folded = (visible: number) =>
            `${Math.max(0, cover.height - (height * visible) / scale)}px`;
          const values = {
            width: `${cover.width}px`,
            height: `${cover.height}px`,
            x: `${cover.x - card.offsetLeft}px`,
            y: `${cover.y - card.offsetTop}px`,
            scale: `${scale}`,
            inset: `${width * 0.06}px`,
            rest: `${height * 0.12}px`,
            rise: `${height * -0.3}px`,
            tucked: folded(0.82),
            raised: folded(1.24),
            drop: `${stage.clientHeight - card.offsetTop + height}px`,
          };
          for (const [name, value] of Object.entries(values))
            card.style.setProperty(`--letter-${name}`, value);
          setLiveUrl(openingPosterSource(stage, content));
        };
        fit();
      },
      () => undefined
    );
    return () => {
      active = false;
      cancelAnimationFrame(frame);
    };
  }, [contentRef]);

  return { cardRef, letterUrl: posterUrl ?? liveUrl };
}

function EnvelopeIntro({
  speed,
  easing,
  scope,
  contentRef,
  backgroundColor = '#F8F5EE',
  openingAtmosphere,
  posterUrl,
  onOpened,
}: {
  speed: number;
  easing: string;
  scope: EffectsScope;
  contentRef?: RefObject<HTMLElement | null>;
  backgroundColor?: string;
  openingAtmosphere?: ResolvedInvitationEffects;
  posterUrl?: string;
  onOpened: () => void;
}) {
  const duration = ENVELOPE_DURATION_MS / speed;
  const contained = scope !== 'viewport';
  const { dialogRef, frameRef } = useOpeningDialog(contained, contentRef);
  const { cardRef, letterUrl } = useEnvelopeLetter(contentRef, posterUrl);

  useEffect(() => {
    const timeout = window.setTimeout(onOpened, duration + 80);
    return () => window.clearTimeout(timeout);
  }, [duration, onOpened]);

  const backdrop = parseInvitationBackgroundColor(backgroundColor);
  const tint =
    backdrop &&
    `rgba(${backdrop.r}, ${backdrop.g}, ${backdrop.b}, ${backdrop.a})`;
  const coverProps = {
    'aria-label': '봉투 오프닝',
    'data-invia-intro-dark':
      isDarkInvitationBackground(backgroundColor) || undefined,
    className: contained ? 'invia-intro invia-intro-preview' : 'invia-intro',
    style: {
      '--intro-duration': `${duration / 1000}s`,
      '--motion-easing': easing,
      '--intro-paper': tint,
    } as CSSProperties,
    onAnimationEnd: (event: AnimationEvent<HTMLElement>) => {
      if (event.target === event.currentTarget) onOpened();
    },
  };

  const envelope = (
    <>
      {openingAtmosphere && (
        <AmbientParticles
          effects={openingAtmosphere}
          placement={openingAtmosphere.ambientScope}
          phase="opening"
        />
      )}
      <p className="invia-intro-greeting" lang="en">
        You’re invited
      </p>
      <div ref={cardRef} className="invia-intro-card" aria-hidden="true">
        <span className="invia-intro-back" />
        <span className="invia-intro-flap" />
        <span className="invia-intro-letter">
          {letterUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={letterUrl} alt="" decoding="sync" />
          )}
        </span>
        <span className="invia-intro-pocket" />
        <span className="invia-intro-seal">✦</span>
      </div>
    </>
  );

  if (contained) {
    return (
      <div
        {...coverProps}
        ref={frameRef}
        role="dialog"
        tabIndex={-1}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onOpened();
          }
        }}
      >
        {envelope}
      </div>
    );
  }

  return (
    <dialog
      {...coverProps}
      ref={dialogRef}
      aria-modal="true"
      onCancel={event => {
        event.preventDefault();
        onOpened();
      }}
    >
      {envelope}
    </dialog>
  );
}

export type InvitationOpeningPoster = {
  posterUrl?: string;
  posterTitle?: string;
  posterNames?: readonly string[];
  posterDate?: string;
  posterOccasion?: string;
  posterEventType?: string;
  photoUrl?: string;
  photoUrls?: readonly string[];
  posterPhotoCrop?: OpeningPosterCrop;
  stampCrop?: OpeningPosterCrop;
  galleryPreview?: boolean;
};

type InvitationVisualEffectsProps = InvitationOpeningPoster & {
  effects: ResolvedInvitationEffects;
  scope?: EffectsScope;
  contentRef?: RefObject<HTMLElement | null>;
  backgroundColor?: string;
  onOpeningComplete?: () => void;
  openingVisitKey?: string;
};

function sawOpening(key: string | undefined) {
  if (!key) return false;
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function InvitationEffectsLayers({
  effects,
  scope = 'viewport',
  contentRef,
  backgroundColor,
  onOpeningComplete,
  openingVisitKey,
  ...poster
}: InvitationVisualEffectsProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { opening, advancedOpening } = effects;
  const visitKey =
    scope === 'viewport' &&
    openingVisitKey &&
    advancedOpening?.customization?.skipOnRevisit
      ? `invia:opening:${openingVisitKey}:${opening}`
      : undefined;
  const [opened, setOpened] = useState(
    () => opening === 'direct' || sawOpening(visitKey)
  );
  const revealed = useRef(false);
  const reveal = useCallback(() => {
    if (revealed.current) return;
    revealed.current = true;
    setOpened(true);
    if (visitKey) {
      try {
        window.localStorage.setItem(visitKey, '1');
      } catch {
        // Browser privacy settings can disable local storage.
      }
    }
    onOpeningComplete?.();
  }, [onOpeningComplete, visitKey]);
  const contained = scope !== 'viewport';
  const showOpening = !opened && !prefersReducedMotion;

  useEffect(() => {
    if (opened || !prefersReducedMotion) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) reveal();
    });
    return () => {
      cancelled = true;
    };
  }, [opened, prefersReducedMotion, reveal]);

  return (
    <>
      {(isAdvancedOpening(opening) ? opened : scope !== 'editor') && (
        <AmbientParticles
          effects={effects}
          placement="screen"
          contained={contained}
        />
      )}
      {showOpening && isAdvancedOpening(opening) && advancedOpening && (
        <CanvasOpeningOverlay
          {...poster}
          {...advancedOpening}
          kind={opening}
          contentRef={contentRef}
          contained={contained}
          openingAtmosphere={effects}
          onComplete={reveal}
        />
      )}
      {showOpening && opening === 'envelope' && (
        <EnvelopeIntro
          {...effects.openingMotion}
          scope={scope}
          contentRef={contentRef}
          backgroundColor={backgroundColor}
          openingAtmosphere={effects}
          posterUrl={poster.posterUrl}
          onOpened={reveal}
        />
      )}
      {opened && visitKey && !prefersReducedMotion && (
        <button
          type="button"
          className="fixed bottom-4 left-4 z-40 min-h-11 rounded-full border border-black/15 bg-white/95 px-4 text-xs font-medium text-neutral-800 shadow-sm"
          onClick={() => {
            revealed.current = false;
            setOpened(false);
          }}
        >
          오프닝 다시 보기
        </button>
      )}
    </>
  );
}

const subscribeToHydration = () => () => {};

export function InvitationVisualEffects({
  effects,
  scope = 'viewport',
  ...props
}: InvitationVisualEffectsProps) {
  const mounted = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false
  );
  if (
    !mounted ||
    (effects.opening === 'direct' &&
      (effects.ambientScope !== 'screen' || !effects.ambient.length))
  )
    return null;
  const layers = (
    <InvitationEffectsLayers
      key={effects.opening}
      effects={effects}
      scope={scope}
      {...props}
    />
  );
  return scope === 'viewport' ? createPortal(layers, document.body) : layers;
}
