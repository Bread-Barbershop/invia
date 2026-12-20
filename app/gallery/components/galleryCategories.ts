/** 갤러리 분류 칩과 결과 안내 문구가 함께 쓰는 분류 목록. */
export const GALLERY_CATEGORIES = [
  { label: '전체', value: 'all' },
  { label: '결혼식', value: 'wedding' },
  { label: '생일', value: 'birthday' },
  { label: '세미나', value: 'seminar' },
  { label: '돌잔치', value: 'firstBirthday' },
  { label: '브라이덜샤워', value: 'bridalShower' },
  { label: '홈파티', value: 'homeParty' },
  { label: '전시·팝업', value: 'exhibition' },
  { label: '송년·신년', value: 'yearEnd' },
] as const;

export type GalleryCategoryValue = Exclude<
  (typeof GALLERY_CATEGORIES)[number]['value'],
  'all'
>;

export function isGalleryCategoryValue(
  value: string
): value is GalleryCategoryValue {
  return GALLERY_CATEGORIES.some(
    category => category.value !== 'all' && category.value === value
  );
}

/** 주소의 분류 값을 화면에 보여 줄 이름으로 바꾼다. */
export function galleryCategoryLabel(category: string): string | undefined {
  if (!category || category === 'all') return undefined;
  return GALLERY_CATEGORIES.find(item => item.value === category)?.label;
}
