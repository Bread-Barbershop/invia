/** 행사장 주소를 네이버 지도 검색 경로로 안전하게 전달한다. */
export function buildPlaceMapSearchUrl(address: unknown): string | null {
  if (typeof address !== 'string') return null;
  if (
    [...address].some(
      char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127
    )
  )
    return null;

  const value = address.replace(/\s+/g, ' ').trim();
  if (!value || value.length > 120) return null;
  if (/^(?:https?:)?\/\//i.test(value)) return null;

  try {
    return `https://map.naver.com/p/search/${encodeURIComponent(value)}`;
  } catch {
    // URIError on a lone surrogate should suppress the link instead of breaking render.
    return null;
  }
}
