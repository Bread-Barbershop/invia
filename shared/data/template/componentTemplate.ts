export const galleryAlbumNames = {
  galleryType8: '기본 3×3',
  galleryType9: '빛의 잔상',
  galleryType10: '비단 커튼',
  galleryType11: '겹친 인화지',
} as const;

export type GalleryAlbumType = keyof typeof galleryAlbumNames;

export function isGalleryAlbumType(type?: string): type is GalleryAlbumType {
  return !!type && Object.hasOwn(galleryAlbumNames, type);
}

export const galleryNames = {
  galleryType1: '가운데 확대',
  galleryType2: '부채꼴 카드',
  galleryType3: '아코디언',
  galleryType4: '기본 슬라이드',
  galleryType5: '폴라로이드',
  galleryType6: '3열 모아보기',
  galleryType7: '2열 모아보기',
  ...galleryAlbumNames,
} as const;

export const galleryTemplate = Object.keys(galleryNames);

export const calendarCardNames = {
  calendarType6: '영문 서명 달력',
  calendarType7: '한지 책력',
  calendarType8: '주간 티켓',
  calendarType9: '큰 글씨 달력',
  calendarType10: '달빛 밤하늘',
  calendarType11: '손편지',
  calendarType12: '노을 하늘',
  calendarType13: '들꽃 정원',
} as const;

export type CalendarCardType = keyof typeof calendarCardNames;

export function isCalendarCardType(type?: string): type is CalendarCardType {
  return !!type && Object.hasOwn(calendarCardNames, type);
}

export const calendarNames = {
  calendarType1: '기본 달력',
  calendarType2: '한 주 달력',
  calendarType3: '카드 달력',
  calendarType4: '손그림 동그라미',
  calendarType5: '세로 일정',
  ...calendarCardNames,
} as const;

export const calendarTemplate = Object.keys(calendarNames);

export const shareUrlTemplate: string[] = [];
