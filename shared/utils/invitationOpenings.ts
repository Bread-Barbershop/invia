import type { InvitationType } from '@/shared/types/block';

import { isJsonRecord } from './json';

export const OPENING_MESSAGE_MAX_LENGTH = 80;
export const OPENING_SPEED_MIN = 0.5;
export const OPENING_SPEED_MAX = 2;
export const DEFAULT_OPENING_SPEED = 1;
export const INVITATION_STAMP_PHOTO_WIDTH = 98;
export const INVITATION_STAMP_PHOTO_HEIGHT = 102;
export const INVITATION_STAMP_PHOTO_ASPECT =
  INVITATION_STAMP_PHOTO_WIDTH / INVITATION_STAMP_PHOTO_HEIGHT;

export type OpeningPosterCrop = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function normalizeOpeningPosterCrop(
  value: unknown
): OpeningPosterCrop | undefined {
  if (!isJsonRecord(value)) return;
  const { x, y, width, height } = value;
  if (
    typeof x !== 'number' ||
    typeof y !== 'number' ||
    typeof width !== 'number' ||
    typeof height !== 'number' ||
    ![x, y, width, height].every(Number.isFinite) ||
    x < 0 ||
    y < 0 ||
    width <= 0 ||
    height <= 0 ||
    x + width > 1 ||
    y + height > 1
  )
    return;
  return { x, y, width, height };
}

export const POSTAL_OPENING_OCCASIONS = {
  wedding: '저희 결혼식에 초대합니다',
  firstBirthday: '첫 생일을 함께해 주세요',
  birthday: '생일 파티에 초대합니다',
  bridalShower: '결혼을 함께 축하해 주세요',
  homeParty: '우리 집에 놀러 오세요',
  yearEnd: '한 해의 인사를 나눠요',
  exhibition: '전시에 초대합니다',
  seminar: '세미나에 초대합니다',
  etc: '초대합니다',
} satisfies Record<InvitationType, string>;

export function normalizeOpeningEventType(value: unknown) {
  return typeof value === 'string' &&
    Object.hasOwn(POSTAL_OPENING_OCCASIONS, value)
    ? (value as InvitationType)
    : undefined;
}

const ribbonIvory = { value: '#efe0c9', label: '아이보리' };
const burgundy = { value: '#831c3c', label: '버건디' };

export const INVITATION_OPENINGS = {
  direct: { label: '바로 시작' },
  envelope: { label: '편지봉투 열기' },
  ribbon: {
    label: '리본 풀기',
    colorLabel: '리본 색상',
    colors: [
      { value: '#9a4655', label: '로즈' },
      { value: '#c88391', label: '라이트 로즈' },
      { value: '#526b5e', label: '세이지' },
      { value: '#a57a54', label: '샴페인' },
    ],
  },
  gift: {
    label: '선물 상자 열기',
    colorLabel: '포장 끈 색상',
    colors: [
      { value: '#8e2524', label: '딥 레드' },
      ribbonIvory,
      { value: '#b96982', label: '더스티 핑크' },
      { value: '#59687f', label: '슬레이트 블루' },
      burgundy,
    ],
  },
  handwriting: {
    label: '시그니처 손글씨',
    colorLabel: '손글씨 색상',
    colors: [
      { value: '#fff7eb', label: '크림 화이트' },
      { value: '#ffffff', label: '퓨어 화이트' },
      { value: '#fde4e1', label: '라이트 로즈' },
      { value: '#244265', label: '네이비' },
    ],
  },
  polaroid: {
    label: '폴라로이드 인화',
    colorLabel: '문구 색상',
    colors: [
      { value: '#282421', label: '잉크 블랙' },
      { value: '#59687f', label: '슬레이트 블루' },
      { value: '#725644', label: '세피아' },
      burgundy,
    ],
  },
  dreamBlur: {
    label: '드림 블러',
    colorLabel: '문구 색상',
    colors: [
      { value: '#fff7eb', label: '크림 화이트' },
      { value: '#ffffff', label: '퓨어 화이트' },
      { value: '#f6e2ba', label: '샴페인' },
      { value: '#e5ebd5', label: '라이트 세이지' },
    ],
  },
  birthdayPost: {
    label: '우편 초대장',
    colorLabel: '소인 색상',
    colors: [
      { value: '#984e47', label: '우편 레드' },
      { value: '#4c6474', label: '빈티지 블루' },
      { value: '#526b5e', label: '세이지' },
      burgundy,
    ],
  },
} as const;

export type InvitationOpening = keyof typeof INVITATION_OPENINGS;

export const INVITATION_OPENING_OPTIONS = (
  Object.keys(INVITATION_OPENINGS) as InvitationOpening[]
).map(value => ({ value, label: INVITATION_OPENINGS[value].label }));

export type AdvancedOpening = Exclude<InvitationOpening, 'direct' | 'envelope'>;

export function isInvitationOpening(
  value: unknown
): value is InvitationOpening {
  return typeof value === 'string' && Object.hasOwn(INVITATION_OPENINGS, value);
}

export function isAdvancedOpening(value: unknown): value is AdvancedOpening {
  return isInvitationOpening(value) && 'colors' in INVITATION_OPENINGS[value];
}
