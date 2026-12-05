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
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';
import { normalizeAmbientMotion } from '@/shared/utils/invitationAmbient';
import {
  isDarkInvitationBackground,
  parseInvitationBackgroundColor,
} from '@/shared/utils/invitationBackgroundColor';
import {
  resolveBlockAmbientEffect,
  type ResolvedInvitationEffects,
} from '@/shared/utils/invitationEffects';
import type { OpeningPosterCrop } from '@/shared/utils/invitationOpeningPoster';
import { isAdvancedOpening } from '@/shared/utils/invitationOpenings';
import {
  boundedMotionNumber,
  MOTION_EASINGS,
  resolveMotionEasing,
} from '@/shared/utils/motionSettings';

import { CanvasOpeningOverlay } from './CanvasOpeningOverlay';
import { AmbientParticles, ParticleLayer } from './ParticleLayer';
import { useOpeningDialog } from './useOpeningDialog';

import type {
  AnimationEvent,
  CSSProperties,
  HTMLAttributes,
  RefObject,
} from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  blockInfo: EditorBlock<'visualEffects'>;
  titleClassName?: string;
}

type EffectsScope = 'viewport' | 'frame' | 'editor';

function EnvelopeIntro({
  speed,
  easing,
  scope,
  contentRef,
  backgroundColor = '#F8F5EE',
  openingAtmosphere,
  onOpened,
}: {
  speed: number;
  easing: string;
  scope: EffectsScope;
  contentRef?: RefObject<HTMLElement | null>;
  backgroundColor?: string;
  openingAtmosphere?: ResolvedInvitationEffects;
  onOpened: () => void;
}) {
  const duration = 1200 / speed;
  const contained = scope !== 'viewport';
  const { dialogRef, frameRef } = useOpeningDialog(contained, contentRef);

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
      <div className="invia-intro-card" aria-hidden="true">
        <span className="invia-intro-flap" />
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

export function VisualEffectsPreview({
  blockInfo,
  className = '',
  titleClassName,
  ...rest
}: Props) {
  const settings = useEditorStore(state => state.invitationEffects);
  const { effect, showEnvelopeIntro } = blockInfo.props;
  const previewEffect = resolveBlockAmbientEffect(settings, effect);
  const speed = boundedMotionNumber(blockInfo.props.effectSpeed, 0.5, 2, 1);
  const easing =
    MOTION_EASINGS[resolveMotionEasing(blockInfo.props.motionEasing)];
  void titleClassName;
  return (
    <div className={className} {...rest}>
      <div className="relative flex h-60 w-full items-center justify-center overflow-hidden rounded-lg border border-neutral-100 bg-gradient-to-b from-[#fbfaf8] to-white">
        <ParticleLayer
          effect={previewEffect}
          speed={speed}
          easing={easing}
          tuning={normalizeAmbientMotion(settings?.ambientMotion)}
          inline
        />
        <p className="relative z-10 rounded-lg bg-white/80 px-4 py-2 text-xs text-text-secondary">
          {previewEffect === 'none' ? '배경 효과 없음' : '배경 효과 미리보기'}
          {settings?.opening === undefined &&
            showEnvelopeIntro &&
            ' · 봉투 오프닝 사용'}
        </p>
      </div>
    </div>
  );
}
