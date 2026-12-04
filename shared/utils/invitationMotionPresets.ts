import type { InvitationType } from '@/shared/types/block';

import {
  OPENING_PHRASES,
  type OpeningCustomization,
} from './openingCustomization';

import type { ActiveAmbientEffect, AmbientMotion } from './invitationAmbient';
import type { InvitationEffectsSettings } from './invitationEffects';
import type { AdvancedOpening } from './invitationOpenings';

type MotionPreset = {
  id: string;
  label: string;
  opening: AdvancedOpening;
  ambientEffect: ActiveAmbientEffect;
  openingColor: string;
  openingSpeed: number;
  ambientMotion: AmbientMotion;
  openingCustomization?: OpeningCustomization;
  weddingMessage?: string;
  childMessage?: string;
};

export const INVITATION_MOTION_PRESETS = [
  {
    id: 'softFocus',
    label: '몽글몽글',
    opening: 'dreamBlur',
    ambientEffect: 'bokeh',
    openingColor: '#fff7eb',
    openingSpeed: 0.95,
    ambientMotion: {
      palette: ['#dbc3a8', '#e1c8ce', '#c8d0bb'],
      density: 0.65,
      speed: 0.75,
      opacity: 0.56,
    },
  },
  {
    id: 'ourSpring',
    label: '우리의 봄',
    opening: 'handwriting',
    ambientEffect: 'petals',
    openingColor: '#ffffff',
    openingSpeed: 0.96,
    ambientMotion: {
      palette: ['#e3a5b3', '#f0c3ca', '#efdbce'],
      density: 0.65,
      speed: 0.85,
      sway: 1.05,
    },
  },
  {
    id: 'foreverPromise',
    label: '영원이라는 약속',
    opening: 'editorial',
    ambientEffect: 'goldDust',
    openingColor: '#493927',
    openingSpeed: 0.91,
    weddingMessage: 'The Beginning of Forever',
    ambientMotion: {
      palette: ['#b08246', '#dfbb7d', '#c8a380'],
      density: 0.64,
      opacity: 0.65,
    },
    openingCustomization: {
      backgroundColor: '#f8f3e8',
      texture: 'paper',
      textStyle: { fontFamily: 'Cormorant Garamond', letterSpacing: 0.5 },
    },
  },
  {
    id: 'roseLetter',
    label: '너에게 보내는 편지',
    opening: 'waxSeal',
    ambientEffect: 'rosePetals',
    openingColor: '#873f4f',
    openingSpeed: 0.93,
    weddingMessage: '우리의 가장 아름다운 시작',
    ambientMotion: {
      palette: ['#bc788a', '#d19ca3', '#af5f77'],
      density: 0.68,
      speed: 0.8,
    },
    openingCustomization: { backgroundColor: '#f6ede5', texture: 'linen' },
  },
  {
    id: 'summerMemory',
    label: '그해 우리의 여름',
    opening: 'polaroid',
    ambientEffect: 'soapBubbles',
    openingColor: '#59687f',
    openingSpeed: 1,
    ambientMotion: {
      palette: ['#96babd', '#b6a7c6', '#abc3d3'],
      density: 0.68,
      opacity: 0.57,
    },
  },
  {
    id: 'ourFilm',
    label: '영화 같은 우리',
    opening: 'cinematic',
    ambientEffect: 'silverSparkles',
    openingColor: '#f2ecdf',
    openingSpeed: 0.9,
    weddingMessage: 'Our Love Story Begins',
    ambientMotion: {
      palette: ['#a3acbb', '#c2c8ce', '#9b94a6'],
      density: 0.63,
      speed: 0.8,
    },
    openingCustomization: {
      backgroundColor: '#25272d',
      texture: 'none',
      textStyle: { fontFamily: 'Cormorant Garamond', letterSpacing: 1 },
    },
  },
  {
    id: 'firstSnow',
    label: '첫눈에 반하다',
    opening: 'typewriter',
    ambientEffect: 'firstSnow',
    openingColor: '#47414b',
    openingSpeed: 0.94,
    weddingMessage: '한 사람을 만나, 평생을 함께하기로 했어요',
    ambientMotion: {
      palette: ['#a8bbc8', '#c4d0df', '#dedeea'],
      density: 0.74,
      speed: 0.72,
    },
    openingCustomization: { backgroundColor: '#f1f0eb', texture: 'paper' },
  },
  {
    id: 'dreamGarden',
    label: '꿈꾸는 정원',
    opening: 'curtain',
    ambientEffect: 'butterflies',
    openingColor: '#edf0e6',
    openingSpeed: 0.93,
    ambientMotion: {
      palette: ['#949d83', '#c2a0b3', '#bba47e'],
      density: 0.59,
      speed: 0.82,
    },
    openingCustomization: { backgroundColor: '#f4f3eb', texture: 'linen' },
  },
  {
    id: 'firstBirthday',
    label: '너의 첫 번째 생일',
    opening: 'gift',
    ambientEffect: 'confetti',
    openingColor: '#c88391',
    openingSpeed: 1.03,
    childMessage: '너를 만난 지 벌써 일 년',
    ambientMotion: {
      palette: ['#d89aa8', '#e9c58b', '#aabd9f', '#b2b7d7'],
      density: 0.82,
      speed: 0.85,
    },
  },
  {
    id: 'littleStar',
    label: '작은 별 이야기',
    opening: 'storybook',
    ambientEffect: 'littleStars',
    openingColor: '#59667f',
    openingSpeed: 0.94,
    childMessage: '세상에서 가장 소중한 첫 번째 생일',
    ambientMotion: {
      palette: ['#c8a26e', '#b2a0b7', '#a0b0c5'],
      density: 0.6,
      opacity: 0.71,
    },
    openingCustomization: { backgroundColor: '#f2edf2', texture: 'paper' },
  },
  {
    id: 'giftOfLove',
    label: '행복을 선물할게',
    opening: 'ribbon',
    ambientEffect: 'smallHearts',
    openingColor: '#ad626f',
    openingSpeed: 0.97,
    ambientMotion: {
      palette: ['#c793a3', '#dfaeb8', '#c68085'],
      density: 0.59,
      speed: 0.76,
    },
  },
  {
    id: 'autumnPromise',
    label: '가을의 약속',
    opening: 'verticalLetter',
    ambientEffect: 'ginkgoLeaves',
    openingColor: '#504036',
    openingSpeed: 0.89,
    weddingMessage: '서로의 모든 계절이 되어',
    ambientMotion: {
      palette: ['#ba8942', '#d2a65a', '#d5b47b'],
      density: 0.65,
      speed: 0.82,
    },
    openingCustomization: { backgroundColor: '#f2e8d9', texture: 'paper' },
  },
] as const satisfies readonly MotionPreset[];

export type InvitationMotionPresetId =
  (typeof INVITATION_MOTION_PRESETS)[number]['id'];

export function normalizeInvitationMotionPreset(value: unknown) {
  return INVITATION_MOTION_PRESETS.find(preset => preset.id === value)?.id;
}

function presetMessage(preset: MotionPreset, eventType?: InvitationType) {
  if (!eventType || (!preset.weddingMessage && !preset.childMessage)) return;
  if (eventType === 'wedding' && preset.weddingMessage)
    return preset.weddingMessage;
  if (eventType === 'firstBirthday' && preset.childMessage)
    return preset.childMessage;
  return OPENING_PHRASES[eventType]?.[0];
}

function keepUserValues<T extends object>(
  values?: T,
  defaults?: T
): Partial<T> {
  return Object.fromEntries(
    Object.entries(values ?? {}).filter(
      ([key, value]) => defaults?.[key as keyof T] !== value
    )
  ) as Partial<T>;
}

export function applyInvitationMotionPreset(
  id: string,
  current?: InvitationEffectsSettings,
  eventType?: InvitationType
): InvitationEffectsSettings | undefined {
  const preset: MotionPreset | undefined = INVITATION_MOTION_PRESETS.find(
    preset => preset.id === id
  );
  if (!preset) return;
  const customization = current?.openingCustomization;
  const previous: MotionPreset | undefined = INVITATION_MOTION_PRESETS.find(
    preset => preset.id === current?.motionPreset
  );
  const previousDefaults = previous?.openingCustomization;
  const previousMessage = previous && presetMessage(previous, eventType);
  const userMessage =
    current?.openingMessage !== previousMessage
      ? current?.openingMessage
      : undefined;
  const textStyle = {
    ...preset.openingCustomization?.textStyle,
    ...keepUserValues(customization?.textStyle, previousDefaults?.textStyle),
  };
  return {
    motionPreset: normalizeInvitationMotionPreset(id),
    opening: preset.opening,
    openingColor: preset.openingColor,
    openingSpeed: preset.openingSpeed,
    openingMessage: userMessage ?? presetMessage(preset, eventType),
    openingCustomization: {
      ...preset.openingCustomization,
      ...keepUserValues(customization, previousDefaults),
      enabled: true,
      textStyle: Object.keys(textStyle).length ? textStyle : undefined,
    },
    ambientEffect: preset.ambientEffect,
    ambientScope: current?.ambientScope ?? 'screen',
    ambientEnabled: true,
    ambientPhase: current?.ambientPhase ?? 'both',
    ambientMotion: preset.ambientMotion,
  };
}
