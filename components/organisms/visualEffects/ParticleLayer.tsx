'use client';

import { lazy, Suspense, useEffect, useRef } from 'react';

import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import {
  isAmbientEffect,
  type AmbientMotion,
  type AmbientPhase,
} from '@/shared/utils/invitationAmbient';
import type {
  AmbientScope,
  ResolvedInvitationEffects,
} from '@/shared/utils/invitationEffects';

import type { ComponentProps, ComponentType, CSSProperties } from 'react';

import './visualEffects.css';

type AtmosphereProps = ComponentProps<
  typeof import('./AtmosphereParticles').AtmosphereParticles
>;

const AtmosphereParticles = lazy<ComponentType<AtmosphereProps>>(() =>
  import('./AtmosphereParticles').then(
    module => ({ default: module.AtmosphereParticles }),
    () => ({ default: () => null })
  )
);

const PALETTE = ['#cbb584', '#e4cfcb', '#bac8b6', '#f4e8d4'];
const PARTICLES = Array.from({ length: 24 }, (_, i) => i);

const PRESETS = {
  petals: { count: 18, size: 8, spread: 6, duration: 14 },
  snow: { count: 24, size: 2, spread: 4, duration: 18 },
  confetti: { count: 24, size: 4, spread: 4, duration: 11 },
  bokeh: { count: 10, size: 24, spread: 32, duration: 7 },
} as const;

function isParticleEffect(value: string): value is keyof typeof PRESETS {
  return Object.hasOwn(PRESETS, value);
}

export function ParticleLayer({
  effect,
  speed,
  easing,
  contained = false,
  inline = false,
  tuning,
  phase = 'body',
  paused = false,
  posterRange = false,
}: {
  effect: string;
  speed: number;
  easing: string;
  contained?: boolean;
  inline?: boolean;
  tuning?: AmbientMotion;
  phase?: Exclude<AmbientPhase, 'both'>;
  paused?: boolean;
  posterRange?: boolean;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const layer = useRef<HTMLDivElement>(null);
  const particle =
    isAmbientEffect(effect) && effect !== 'none' ? effect : undefined;
  const active = !reducedMotion && particle !== undefined;
  useEffect(() => {
    if (!active || !layer.current) return;
    const element = layer.current;
    let onScreen = true;
    const sync = () =>
      element.toggleAttribute(
        'data-invia-suspended',
        !onScreen || document.hidden
      );
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            if (!entry) return;
            onScreen = entry.isIntersecting;
            sync();
          });
    sync();
    observer?.observe(element);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [active]);

  if (!active || !particle) return null;
  const preset =
    !tuning && isParticleEffect(effect) ? PRESETS[effect] : undefined;
  return (
    <div
      ref={layer}
      className={[
        'invia-effect-layer',
        contained && 'invia-effect-preview',
        inline && 'invia-effect-inline',
        phase === 'opening' && 'invia-effect-opening',
        posterRange && 'invia-effect-poster-range',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-hidden="true"
      data-invia-ambient={effect}
      data-invia-ambient-phase={phase}
      data-invia-paused={paused || undefined}
      style={{ '--motion-easing': easing } as CSSProperties}
    >
      {!preset ? (
        <Suspense fallback={null}>
          <AtmosphereParticles
            effect={particle}
            speed={speed}
            tuning={tuning}
          />
        </Suspense>
      ) : (
        PARTICLES.slice(0, preset.count).map(i => {
          const seed = (i * 73 + 41) % 101;
          const depth = ((i * 47 + 19) % 97) / 96;
          const duration = (preset.duration * (1.4 - depth * 0.55)) / speed;
          const size = preset.size + depth * preset.spread;
          const style = {
            '--x': String((i * 37 + 13) % 100) + '%',
            '--y': String((i * 29 + 8) % 100) + '%',
            '--duration': `${duration}s`,
            '--delay': `${(-duration * seed) / 100}s`,
            '--sway-duration': `${(3 + (seed % 4)) / speed}s`,
            '--tilt': `${((i * 53) % 140) - 70}deg`,
            '--tumble-duration': `${(4.3 + seed * 0.035) / speed}s`,
            '--sway': `${10 + (seed % 24)}px`,
            '--size': `${size}px`,
            '--alpha': String(0.38 + depth * 0.45),
            '--blur': `${depth < 0.25 ? 0.75 : 0}px`,
            '--particle-color': PALETTE[i % PALETTE.length],
          } as CSSProperties;
          return (
            <span
              key={i}
              className={'invia-effect-particle invia-effect-' + effect}
              style={style}
            >
              <i>
                <b />
              </i>
            </span>
          );
        })
      )}
    </div>
  );
}

export function AmbientParticles({
  effects,
  placement,
  contained = false,
  paused = false,
  phase = 'body',
}: {
  effects: ResolvedInvitationEffects;
  placement: AmbientScope;
  contained?: boolean;
  paused?: boolean;
  phase?: Exclude<AmbientPhase, 'both'>;
}) {
  if (effects.ambientScope !== placement) return null;
  if (effects.ambientPhase !== 'both' && effects.ambientPhase !== phase)
    return null;
  return effects.ambient.map(({ effect, ...motion }) => (
    <ParticleLayer
      key={effect}
      effect={effect}
      {...motion}
      contained={contained || placement === 'poster' || phase === 'opening'}
      phase={phase}
      paused={paused}
      posterRange={phase === 'opening' && placement === 'poster'}
    />
  ));
}
