/**
 * 갤러리 분류 칩과 결과 안내 문구가 함께 쓰는 분류 목록.
 * 주소의 `?category=` 값과 화면에 보여 줄 이름을 한 곳에서 관리한다.
 */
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

const GALLERY_CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  GALLERY_CATEGORIES.map(({ value, label }) => [value, label])
);

/**
 * 주소의 분류 값을 화면에 보여 줄 이름으로 바꾼다.
 * '전체'와 모르는 값은 좁혀진 범위가 아니므로 이름을 돌려주지 않는다.
 */
export function galleryCategoryLabel(category: string): string | undefined {
  if (!category || category === 'all') return undefined;
  return GALLERY_CATEGORY_LABELS[category];
}
