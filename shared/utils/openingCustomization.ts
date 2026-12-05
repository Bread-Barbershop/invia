import type { InvitationType } from '@/shared/types/block';

import {
  normalizeOpeningPosterCrop,
  type AdvancedOpening,
  type OpeningPosterCrop,
} from './invitationOpenings';
import { isJsonRecord } from './json';

export const OPENING_FONTS = [
  'Pretendard',
  '고운 바탕',
  'Hahmlet',
  'Cormorant Garamond',
  'Allura',
  '나눔 스퀘어',
] as const;

export type OpeningTextStyle = {
  fontFamily?: (typeof OPENING_FONTS)[number];
  fontSize?: number;
  color?: string;
  letterSpacing?: number;
  lineHeight?: number;
  align?: 'left' | 'center' | 'right';
  entrance?: 'scene' | 'fade' | 'reveal';
  characterInterval?: number;
};

export type OpeningPhotoSelection = { blockId: string; index: number };

export type OpeningCustomization = {
  enabled?: boolean;
  subtitle?: string;
  showNames?: boolean;
  showDate?: boolean;
  textStyle?: OpeningTextStyle;
  backgroundColor?: string;
  texture?: 'paper' | 'linen' | 'none';
  photoSource?: 'cover' | 'gallery' | 'none';
  photoSelection?: OpeningPhotoSelection;
  photoCrop?: OpeningPosterCrop;
  duration?: number;
  /** @deprecated Retained for saved invitations. Openings start automatically. */
  trigger?: 'auto' | 'tap';
  transition?: 'fade' | 'zoom' | 'cut';
  skipOnRevisit?: boolean;
  sealText?: string;
  filmCountdown?: boolean;
};

const PHOTO_OPENINGS: ReadonlySet<AdvancedOpening> = new Set([
  'handwriting',
  'polaroid',
  'dreamBlur',
  'gift',
  'birthdayPost',
  'waxSeal',
  'curtain',
  'weddingDoor',
  'storybook',
  'filmProjector',
  'cinematic',
  'memoryCollage',
]);
const DETAILED_TEXT_OPENINGS: ReadonlySet<AdvancedOpening> = new Set([
  'typewriter',
  'editorial',
  'goldenLettering',
  'verticalLetter',
  'waxSeal',
  'storybook',
  'filmProjector',
  'cinematic',
  'memoryCollage',
  'floatingBalloons',
  'crayonDiary',
  'birthdayCandle',
  'starryStory',
]);
const BACKGROUND_OPENINGS: ReadonlySet<AdvancedOpening> = new Set([
  ...DETAILED_TEXT_OPENINGS,
  'curtain',
  'weddingDoor',
]);
const TEXT_ENTRANCE_OPENINGS: ReadonlySet<AdvancedOpening> = new Set([
  'editorial', 'goldenLettering', 'verticalLetter', 'filmProjector', 'cinematic',
  'floatingBalloons', 'crayonDiary', 'birthdayCandle', 'starryStory',
]);

export function openingCustomizationCapabilities(opening: AdvancedOpening) {
  return {
    photos: PHOTO_OPENINGS.has(opening),
    galleryPhotos: PHOTO_OPENINGS.has(opening) && opening !== 'birthdayPost',
    typography: DETAILED_TEXT_OPENINGS.has(opening),
    background: BACKGROUND_OPENINGS.has(opening),
    textEntrance: TEXT_ENTRANCE_OPENINGS.has(opening),
    textAlignment: !['verticalLetter', 'waxSeal', 'storybook'].includes(opening),
  };
}

export const OPENING_PHRASES: Partial<
  Record<InvitationType, readonly string[]>
> = {
  wedding: [
    "We're Getting Married",
    'The Beginning of Forever',
    'Our Love Story Begins',
    'Two Hearts, One Promise',
    'Together, Forever',
    '우리의 가장 아름다운 시작',
    '서로의 모든 계절이 되어',
    '드디어, 우리 결혼해요',
  ],
  firstBirthday: [
    'My First Birthday',
    'One Year of Love',
    '세상에서 가장 소중한 첫 번째 생일',
    '너를 만난 지 벌써 일 년',
  ],
  bridalShower: ['Bride to Be', 'A Little Party Before Forever'],
  birthday: ['Make a Wish', "Let's Celebrate"],
  homeParty: ["You're Invited"],
  seminar: ['A New Beginning'],
  exhibition: ['Beyond the Ordinary'],
  yearEnd: ["Here's to New Beginnings"],
};

const TYPOGRAPHY_PHRASES = {
  typewriter: '한 사람을 만나, 평생을 함께하기로 했어요',
  editorial: 'The Beginning of Forever',
  goldenLettering: '우리의 가장 아름다운 시작',
  verticalLetter: '서로의 모든 계절이 되어',
};

export function defaultOpeningMessage(
  opening: AdvancedOpening,
  eventType?: InvitationType
) {
  if (!Object.hasOwn(TYPOGRAPHY_PHRASES, opening)) return;
  if (eventType === 'wedding')
    return TYPOGRAPHY_PHRASES[opening as keyof typeof TYPOGRAPHY_PHRASES];
  if (eventType === 'firstBirthday') return '세상에서 가장 소중한 첫 번째 생일';
  return (eventType && OPENING_PHRASES[eventType]?.[0]) || '당신을 초대합니다';
}

function enumValue<T extends string>(value: unknown, options: readonly T[]) {
  return options.find(option => option === value);
}

function numberRange(value: unknown, min: number, max: number) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : undefined;
}

function hexColor(value: unknown) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
    ? value.toLowerCase()
    : undefined;
}

function booleanValue(value: unknown) {
  return typeof value === 'boolean' ? value : undefined;
}

function shortText(value: unknown, maxLength: number) {
  return typeof value === 'string'
    ? Array.from(value.trim()).slice(0, maxLength).join('') || undefined
    : undefined;
}

function sanitized<T extends object>(value: T): T | undefined {
  const entries = Object.entries(value).filter(
    ([, entry]) => entry !== undefined
  );
  return entries.length ? (Object.fromEntries(entries) as T) : undefined;
}

function normalizePhotoSelection(
  value: unknown
): OpeningPhotoSelection | undefined {
  if (
    !isJsonRecord(value) ||
    typeof value.blockId !== 'string' ||
    !value.blockId ||
    value.blockId.length > 128 ||
    typeof value.index !== 'number' ||
    !Number.isInteger(value.index) ||
    value.index < 0 ||
    value.index >= 500
  )
    return;
  return { blockId: value.blockId, index: value.index };
}

export function normalizeOpeningCustomization(
  input: unknown,
  opening: AdvancedOpening
): OpeningCustomization | undefined {
  if (!isJsonRecord(input)) return;
  const capabilities = openingCustomizationCapabilities(opening);
  const photoSource = capabilities.photos
    ? enumValue(
        input.photoSource,
        capabilities.galleryPhotos
          ? ['cover', 'gallery', 'none']
          : ['cover', 'none']
      )
    : undefined;
  const type = input.textStyle;
  const textStyle =
    capabilities.typography && isJsonRecord(type)
      ? sanitized<OpeningTextStyle>({
          fontFamily: enumValue(type.fontFamily, OPENING_FONTS),
          fontSize: numberRange(type.fontSize, 28, 96),
          color: hexColor(type.color),
          letterSpacing:
            opening === 'verticalLetter'
              ? undefined
              : numberRange(type.letterSpacing, -2, 14),
          lineHeight: numberRange(type.lineHeight, 0.9, 2),
        align: capabilities.textAlignment
          ? enumValue(type.align, ['left', 'center', 'right'])
          : undefined,
          entrance: capabilities.textEntrance
            ? enumValue(type.entrance, ['scene', 'fade', 'reveal'])
            : undefined,
          characterInterval:
            opening === 'typewriter'
              ? numberRange(type.characterInterval, 18, 140)
              : undefined,
        })
      : undefined;
  return sanitized<OpeningCustomization>({
    enabled: booleanValue(input.enabled),
    subtitle: capabilities.typography
      ? shortText(input.subtitle, 100)
      : undefined,
    showNames: booleanValue(input.showNames),
    showDate: booleanValue(input.showDate),
    textStyle,
    backgroundColor: capabilities.background
      ? hexColor(input.backgroundColor)
      : undefined,
    texture: capabilities.background
      ? enumValue(input.texture, ['paper', 'linen', 'none'])
      : undefined,
    photoSource,
    photoSelection:
      photoSource === 'gallery'
        ? normalizePhotoSelection(input.photoSelection)
        : undefined,
    photoCrop:
      capabilities.photos &&
      photoSource !== 'none' &&
      opening !== 'birthdayPost'
        ? normalizeOpeningPosterCrop(input.photoCrop)
        : undefined,
    duration: numberRange(input.duration, 1, 5),
    trigger: enumValue(input.trigger, ['auto', 'tap']),
    transition: enumValue(input.transition, ['fade', 'zoom', 'cut']),
    skipOnRevisit: booleanValue(input.skipOnRevisit),
    sealText: opening === 'waxSeal' ? shortText(input.sealText, 4) : undefined,
    filmCountdown:
      opening === 'filmProjector'
        ? booleanValue(input.filmCountdown)
        : undefined,
  });
}
