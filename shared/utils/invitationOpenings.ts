export const OPENING_MESSAGE_MAX_LENGTH = 80;
export const OPENING_SPEED_MIN = 0.5;
export const OPENING_SPEED_MAX = 2;
export const DEFAULT_OPENING_SPEED = 1;

const ribbonIvory = { value: '#efe0c9', label: '아이보리' };
const burgundy = { value: '#831c3c', label: '버건디' };

export const INVITATION_OPENINGS = {
  direct: { label: '바로 시작' },
  envelope: { label: '편지봉투 열기' },
  ribbon: {
    label: '리본 풀기',
    colors: [
      { value: '#9a4655', label: '로즈' },
      { value: '#c88391', label: '라이트 로즈' },
      { value: '#526b5e', label: '세이지' },
      { value: '#a57a54', label: '샴페인' },
    ],
  },
  gift: {
    label: '선물 상자 열기',
    colors: [
      { value: '#8e2524', label: '딥 레드' },
      ribbonIvory,
      { value: '#b96982', label: '더스티 핑크' },
      { value: '#59687f', label: '슬레이트 블루' },
      burgundy,
    ],
  },
} as const;

export type InvitationOpening = keyof typeof INVITATION_OPENINGS;

export const INVITATION_OPENING_OPTIONS = (
  Object.keys(INVITATION_OPENINGS) as InvitationOpening[]
).map(value => ({ value, label: INVITATION_OPENINGS[value].label }));

export type KnotOpening = 'ribbon' | 'gift';

export function isInvitationOpening(
  value: unknown
): value is InvitationOpening {
  return typeof value === 'string' && Object.hasOwn(INVITATION_OPENINGS, value);
}

export function isKnotOpening(value: unknown): value is KnotOpening {
  return value === 'ribbon' || value === 'gift';
}
