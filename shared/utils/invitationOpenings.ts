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
const ink = { value: '#3d3029', label: '잉크 브라운' };
const antiqueGold = { value: '#b98b48', label: '앤틱 골드' };
const ivory = { value: '#fff7eb', label: '크림 화이트' };
const rose = { value: '#a55561', label: '로즈' };
const sage = { value: '#526b5e', label: '세이지' };
const violet = { value: '#7a6593', label: '바이올렛' };
const mistBlue = { value: '#cbd8ea', label: '미스트 블루' };
const mutedPink = { value: '#e8b9c5', label: '파우더 핑크' };

function designedOpening(
  label: string,
  description: string,
  first: { value: string; label: string },
  second: { value: string; label: string },
  third: { value: string; label: string },
  fourth: { value: string; label: string },
  fifth: { value: string; label: string }
) {
  return {
    label,
    description,
    colorLabel: '연출 색상',
    colors: [first, second, third, fourth, fifth],
  };
}

export const INVITATION_OPENINGS = {
  direct: { label: '없음' },
  envelope: { label: '편지봉투 열기' },
  ribbon: {
    label: '리본 풀기',
    colorLabel: '리본 색상',
    colors: [
      { value: '#9a4655', label: '로즈' },
      { value: '#c88391', label: '라이트 로즈' },
      { value: '#526b5e', label: '세이지' },
      { value: '#a57a54', label: '샴페인' },
      ribbonIvory,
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
      mistBlue,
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
      sage,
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
      mistBlue,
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
      ink,
    ],
  },
  typewriter: designedOpening(
    '타자기로 쓴 편지',
    '종이 위에 문장이 한 글자씩 완성돼요.',
    ink,
    burgundy,
    sage,
    rose,
    { value: '#59687f', label: '슬레이트 블루' }
  ),
  editorial: designedOpening(
    '에디토리얼 타이포',
    '큰 명조 글자가 한 줄씩 모습을 드러내요.',
    ink,
    rose,
    sage,
    burgundy,
    { value: '#59687f', label: '슬레이트 블루' }
  ),
  goldenLettering: designedOpening(
    '금빛 레터링',
    '고요한 금박 광택이 글자를 따라 흐릅니다.',
    antiqueGold,
    { value: '#c48783', label: '로즈골드' },
    { value: '#b8c3cd', label: '실버' },
    ivory,
    ink
  ),
  verticalLetter: designedOpening(
    '세로 손편지',
    '한지 위에 글줄이 오른쪽부터 풀려요.',
    ink,
    burgundy,
    sage,
    antiqueGold,
    { value: '#4c6474', label: '빈티지 블루' }
  ),
  waxSeal: designedOpening(
    '왁스 씰 봉투',
    '봉인이 열리며 포근한 편지지가 올라옵니다.',
    burgundy,
    antiqueGold,
    rose,
    sage,
    ink
  ),
  curtain: designedOpening(
    '커튼 열림',
    '얇은 천이 열리면서 사진을 보여줘요.',
    ivory,
    rose,
    sage,
    ribbonIvory,
    mistBlue
  ),
  weddingDoor: designedOpening(
    '웨딩홀 문 열기',
    '두 문이 열리며 초대장 표지로 이어집니다.',
    antiqueGold,
    sage,
    rose,
    ivory,
    mistBlue
  ),
  storybook: designedOpening(
    '동화책 펼치기',
    '작은 책의 첫 장에서 사진과 이름을 펼쳐요.',
    sage,
    violet,
    rose,
    antiqueGold,
    ivory
  ),
  filmProjector: designedOpening(
    '필름 영사기',
    '영사기의 따뜻한 빛 속에서 사진이 나타나요.',
    { value: '#eee0c8', label: '필름 아이보리' },
    antiqueGold,
    rose,
    mistBlue,
    { value: '#b8c3cd', label: '실버' }
  ),
  cinematic: designedOpening(
    '시네마틱 타이틀',
    '영화 첫 장면처럼 이름과 날짜가 이어집니다.',
    ivory,
    antiqueGold,
    mistBlue,
    rose,
    sage
  ),
  memoryCollage: designedOpening(
    '추억의 콜라주',
    '여러 사진이 겹쳐 하나의 장면을 완성해요.',
    ink,
    antiqueGold,
    rose,
    sage,
    { value: '#59687f', label: '슬레이트 블루' }
  ),
  floatingBalloons: designedOpening(
    '풍선이 날아올라요',
    '파스텔 풍선이 떠오르며 축하를 전해요.',
    rose,
    violet,
    sage,
    mutedPink,
    mistBlue
  ),
  crayonDiary: designedOpening(
    '크레용 그림일기',
    '종이 위에 작은 꽃과 하트, 별을 그려요.',
    rose,
    violet,
    sage,
    mutedPink,
    { value: '#4c6474', label: '빈티지 블루' }
  ),
  birthdayCandle: designedOpening(
    '생일 촛불',
    '촛불이 켜지며 생일 문구와 이름이 나타나요.',
    rose,
    antiqueGold,
    violet,
    ivory,
    mistBlue
  ),
  starryStory: designedOpening(
    '별빛 동화',
    '달빛 아래 은은한 별이 모습을 드러내요.',
    ivory,
    antiqueGold,
    { value: '#d7c8ee', label: '라벤더' },
    mistBlue,
    violet
  ),
} as const;

export type InvitationOpening = keyof typeof INVITATION_OPENINGS;

export const INVITATION_OPENING_OPTIONS = (
  Object.keys(INVITATION_OPENINGS) as InvitationOpening[]
).map(value => ({ value, label: INVITATION_OPENINGS[value].label }));

export type AdvancedOpening = Exclude<InvitationOpening, 'direct' | 'envelope'>;

export const OPENING_GROUPS: ReadonlyArray<{
  id: string;
  label: string;
  openings: readonly AdvancedOpening[];
}> = [
  {
    id: 'typography',
    label: '타이포그래피',
    openings: [
      'handwriting',
      'typewriter',
      'editorial',
      'goldenLettering',
      'cinematic',
    ],
  },
  {
    id: 'letter',
    label: '손편지',
    openings: [
      'handwriting',
      'typewriter',
      'waxSeal',
      'birthdayPost',
      'verticalLetter',
    ],
  },
  {
    id: 'romance',
    label: '로맨틱',
    openings: ['ribbon', 'curtain', 'weddingDoor', 'dreamBlur'],
  },
  {
    id: 'photo',
    label: '사진·필름',
    openings: [
      'filmProjector',
      'polaroid',
      'dreamBlur',
      'cinematic',
      'memoryCollage',
    ],
  },
  {
    id: 'birthday',
    label: '돌잔치·생일',
    openings: [
      'storybook',
      'birthdayPost',
      'gift',
      'floatingBalloons',
      'crayonDiary',
      'birthdayCandle',
      'starryStory',
    ],
  },
  {
    id: 'party',
    label: '파티',
    openings: [
      'waxSeal',
      'gift',
      'floatingBalloons',
      'crayonDiary',
      'birthdayCandle',
    ],
  },
  {
    id: 'traditional',
    label: '전통 감성',
    openings: ['verticalLetter', 'waxSeal', 'goldenLettering'],
  },
];

export function isInvitationOpening(
  value: unknown
): value is InvitationOpening {
  return typeof value === 'string' && Object.hasOwn(INVITATION_OPENINGS, value);
}

export function isAdvancedOpening(value: unknown): value is AdvancedOpening {
  return isInvitationOpening(value) && 'colors' in INVITATION_OPENINGS[value];
}
