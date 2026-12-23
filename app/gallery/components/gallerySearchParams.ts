export const PICKS_PARAM = 'picks';

/** 갤러리 검색어를 담는 주소 매개변수 이름. */
export const GALLERY_QUERY_PARAM = 'q';

export function readGalleryFilters(
  getParam: (name: string) => string | null | undefined
) {
  return {
    category: getParam('category') || 'all',
    query: getParam(GALLERY_QUERY_PARAM)?.trim() ?? '',
  };
}
