import { isJsonRecord } from './json';

export const AMBIENT_EFFECT_OPTIONS = [
  { value: 'none', label: '효과 없음' },
  { value: 'petals', label: '벚꽃잎', group: '자연' },
  { value: 'cherryBlossoms', label: '벚꽃송이', group: '자연' },
  { value: 'rosePetals', label: '장미꽃잎', group: '자연' },
  { value: 'daisies', label: '작은 데이지', group: '자연' },
  { value: 'greenLeaves', label: '초록 나뭇잎', group: '자연' },
  { value: 'dandelion', label: '민들레 홀씨', group: '자연' },
  { value: 'bokeh', label: '빛망울', group: '빛·몽환' },
  { value: 'fireflies', label: '반딧불', group: '빛·몽환' },
  { value: 'goldDust', label: '금빛 가루', group: '빛·몽환' },
  { value: 'silverSparkles', label: '은빛 반짝이', group: '빛·몽환' },
  { value: 'littleStars', label: '작은 별', group: '빛·몽환' },
  { value: 'aurora', label: '오로라', group: '빛·몽환' },
  { value: 'snow', label: '눈송이', group: '계절' },
  { value: 'firstSnow', label: '첫눈', group: '계절' },
  { value: 'ginkgoLeaves', label: '은행잎', group: '계절' },
  { value: 'mapleLeaves', label: '단풍잎', group: '계절' },
  { value: 'rainfall', label: '빗방울', group: '계절' },
  { value: 'clouds', label: '구름', group: '계절' },
  { value: 'confetti', label: '종이 컨페티', group: '축하·파티' },
  { value: 'goldConfetti', label: '금빛 컨페티', group: '축하·파티' },
  { value: 'ribbons', label: '리본', group: '축하·파티' },
  { value: 'balloons', label: '풍선', group: '축하·파티' },
  { value: 'soapBubbles', label: '비눗방울', group: '축하·파티' },
  { value: 'fireworks', label: '불꽃놀이', group: '축하·파티' },
  { value: 'smallHearts', label: '작은 하트', group: '사랑·동화' },
  { value: 'flyingHearts', label: '날아가는 하트', group: '사랑·동화' },
  { value: 'butterflies', label: '나비', group: '사랑·동화' },
  { value: 'pearls', label: '진주', group: '사랑·동화' },
  { value: 'cottonCandy', label: '솜사탕', group: '사랑·동화' },
  { value: 'crayonStars', label: '크레용 별', group: '사랑·동화' },
] as const satisfies readonly {
  value: string;
  label: string;
  group?: string;
}[];

export type AmbientEffect = (typeof AMBIENT_EFFECT_OPTIONS)[number]['value'];
export type ActiveAmbientEffect = Exclude<AmbientEffect, 'none'>;
export type AmbientPhase = 'opening' | 'body' | 'both';

const AMBIENT_EFFECT_IDS = new Set<string>(
  AMBIENT_EFFECT_OPTIONS.map(item => item.value)
);

export function isAmbientEffect(effect: unknown): effect is AmbientEffect {
  return typeof effect === 'string' && AMBIENT_EFFECT_IDS.has(effect);
}

export const AMBIENT_ORIGINS = [
  { value: 'top', label: '위쪽' },
  { value: 'bottom', label: '아래쪽' },
  { value: 'left', label: '왼쪽' },
  { value: 'right', label: '오른쪽' },
  { value: 'center', label: '가운데' },
  { value: 'edges', label: '가장자리' },
] as const;

export const AMBIENT_MOTION_RANGES = {
  speed: { min: 0.5, max: 2, step: 0.05, initial: 1 },
  density: { min: 0.35, max: 1.5, step: 0.05, initial: 1 },
  size: { min: 0.5, max: 1.8, step: 0.05, initial: 1 },
  opacity: { min: 0.15, max: 1, step: 0.05, initial: 1 },
  rotation: { min: 0, max: 2, step: 0.05, initial: 1 },
  sway: { min: 0, max: 2, step: 0.05, initial: 1 },
  direction: { min: -180, max: 180, step: 5, initial: 90 },
} as const;

export type AmbientMotionSetting = keyof typeof AMBIENT_MOTION_RANGES;

export type AmbientMotion = Partial<Record<AmbientMotionSetting, number>> & {
  palette?: readonly string[];
  origin?: (typeof AMBIENT_ORIGINS)[number]['value'];
};

export function normalizeAmbientPhase(
  value: unknown
): AmbientPhase | undefined {
  if (value === 'opening' || value === 'body' || value === 'both') return value;
}

export function normalizeAmbientMotion(
  value: unknown
): AmbientMotion | undefined {
  if (!isJsonRecord(value)) return undefined;
  const settings: AmbientMotion = {};
  for (const key of Object.keys(
    AMBIENT_MOTION_RANGES
  ) as AmbientMotionSetting[]) {
    const number = value[key];
    if (typeof number !== 'number' || !Number.isFinite(number)) continue;
    const { min, max } = AMBIENT_MOTION_RANGES[key];
    settings[key] = Math.min(max, Math.max(min, number));
  }
  const origin = AMBIENT_ORIGINS.find(origin => origin.value === value.origin);
  if (origin) settings.origin = origin.value;
  if (Array.isArray(value.palette)) {
    const palette = value.palette
      .filter(
        (item): item is string =>
          typeof item === 'string' && /^#[0-9a-f]{6}$/i.test(item)
      )
      .slice(0, 4)
      .map(item => item.toLowerCase());
    if (palette.length) settings.palette = palette;
  }
  if (Object.keys(settings).length) return settings;
}
