/** 갤러리 검색어를 담는 주소 매개변수 이름. */
export const GALLERY_QUERY_PARAM = 'q';

/**
 * '큰 글씨 표지만 보기' 필터를 담는 주소 매개변수 이름.
 * 에디터 템플릿 선택 패널의 LargePrintFilter와 같은 기준(largePrint 표지)을 쓴다.
 */
export const GALLERY_LARGE_PRINT_PARAM = 'largePrint';

/** 주소의 큰 글씨 필터 값을 켜짐 여부로 읽는다. */
export function isLargePrintFilterOn(value: string | null): boolean {
  return value === '1' || value === 'true';
}

export function readGalleryFilters(
  getParam: (name: string) => string | null | undefined
) {
  return {
    category: getParam('category') || 'all',
    query: getParam(GALLERY_QUERY_PARAM)?.trim() ?? '',
    largePrintOnly: isLargePrintFilterOn(
      getParam(GALLERY_LARGE_PRINT_PARAM) ?? null
    ),
  };
}
