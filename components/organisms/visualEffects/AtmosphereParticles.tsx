'use client';

import type {
  ActiveAmbientEffect,
  AmbientMotion,
} from '@/shared/utils/invitationAmbient';

import { ambientGlyph } from './ambientGlyphs';
import { ambientPreset } from './ambientPresets';

import type { CSSProperties } from 'react';

import './atmosphere.css';

const MAX_PARTICLES = 32;

function spread(index: number, salt: number) {
  let hash = Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(salt, 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 16), 0x7feb352d);
  hash = Math.imul(hash ^ (hash >>> 15), 0x846ca68b);
  return ((hash ^ (hash >>> 16)) >>> 0) / 0x100000000;
}

function birthPoint(origin: AmbientMotion['origin'], x: number, y: number) {
  if (origin === 'top') return [x * 108 - 4, -14 + y * 11];
  if (origin === 'bottom') return [x * 108 - 4, 103 + y * 11];
  if (origin === 'left') return [-15 + x * 11, y * 108 - 4];
  if (origin === 'right') return [104 + x * 11, y * 108 - 4];
  if (origin === 'center') return [29 + x * 42, 28 + y * 44];
  if (origin === 'edges')
    return [x < 0.5 ? x * 45 : 100 - (1 - x) * 45, 5 + y * 77];
  return [5 + x * 90, 6 + y * 88];
}

function entryEdge(x: number, y: number): AmbientMotion['origin'] {
  if (Math.abs(x) > Math.abs(y)) return x > 0 ? 'left' : 'right';
  return y > 0 ? 'top' : 'bottom';
}

export function AtmosphereParticles({
  effect,
  speed,
  tuning,
}: {
  effect: ActiveAmbientEffect;
  speed: number;
  tuning?: AmbientMotion;
}) {
  const preset = ambientPreset(effect);
  const palette = tuning?.palette ?? preset.palette;
  const glyphs = palette.map(color => ambientGlyph(preset.glyph, color));
  const count = Math.min(
    MAX_PARTICLES,
    Math.max(1, Math.round(preset.count * (tuning?.density ?? 1)))
  );
  const multiplier = tuning?.speed ?? speed;
  const trajectory = Math.hypot(...preset.flow);
  const radians =
    tuning?.direction === undefined
      ? undefined
      : (tuning.direction * Math.PI) / 180;
  const [dx, dy] =
    radians === undefined
      ? preset.flow
      : [Math.cos(radians) * trajectory, Math.sin(radians) * trajectory];
  const origin =
    tuning?.origin ??
    preset.origin ??
    (trajectory > 0.8 ? entryEdge(dx, dy) : undefined);

  return Array.from({ length: count }, (_, i) => {
    const depth = spread(i, 4);
    const span = spread(i, 11);
    const duration = (preset.seconds * (0.72 + span * 0.58)) / multiplier;
    const edgeLight = effect === 'aurora' && origin === 'edges';
    const [x, y] = edgeLight
      ? [i % 2 ? 97 : 3, 18 + spread(i, 9) * 62]
      : birthPoint(origin, spread(i, 1), spread(i, 9));
    const travelX =
      edgeLight && radians === undefined ? (x > 50 ? dx : -dx) * 0.38 : dx;
    const age = (i + spread(i, 14)) / count;
    const tilt = (spread(i, 2) - 0.5) * 58;
    const rotation =
      (preset.turn ?? 0) * (tuning?.rotation ?? 1) * (0.7 + span * 0.6);
    const sway =
      (preset.sway ?? 9) *
      (tuning?.sway ?? 1) *
      (i % 2 ? -1 : 1) *
      (0.55 + depth);
    const distance = origin && trajectory < 0.8 && !preset.origin ? 2.3 : 1;
    const style = {
      '--ambient-x': `${x}%`,
      '--ambient-y': `${y}%`,
      '--ambient-dx': `${travelX * distance * 100}cqw`,
      '--ambient-dy': `${dy * distance * 100}cqh`,
      '--ambient-turn': `${rotation}deg`,
      '--ambient-tilt': `${tilt}deg`,
      '--ambient-sway': `${sway}px`,
      '--ambient-size': `${preset.size * (0.62 + depth * 0.82) * (tuning?.size ?? 1)}px`,
      '--ambient-time': `${duration}s`,
      '--ambient-delay': `${-duration * age}s`,
      '--ambient-detail-time': `${(2 + depth * 3.8) / multiplier}s`,
      '--ambient-alpha':
        (preset.alpha ?? 0.8) * (tuning?.opacity ?? 1) * (0.44 + depth * 0.56),
    } as CSSProperties;
    return (
      <span
        key={i}
        className={`invia-atmosphere-particle invia-atmosphere-${preset.track}`}
        style={style}
      >
        <span
          className={`invia-atmosphere-art invia-atmosphere-art-${preset.glyph}`}
          style={{ backgroundImage: glyphs[i % glyphs.length] }}
        />
      </span>
    );
  });
}
