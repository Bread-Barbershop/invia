const ALLOWED_HOSTS = [
  'map.naver.com',
  'naver.me',
  'map.kakao.com',
  'kko.to',
  'tmap.co.kr',
  'www.tmap.co.kr',
  'maps.google.com',
  'www.google.com',
];

/**
 * 지하철역·정류장 이름처럼 지도에서 바로 검색할 수 있는 키워드만 뽑아냅니다.
 * "압구정역 2번 출구" → "압구정역", "3호선 압구정역" → "3호선 압구정역".
 * 지도 검색어로 쓸 수 없는 문장은 null을 반환해 링크를 만들지 않습니다.
 */
const STATION_KEYWORD =
  /([가-힣A-Za-z0-9][가-힣A-Za-z0-9.\s]{0,24}?(?:역|정류장|터미널|Station|station))(?=\s|$|[(),·])/;

export function safeNavigationUrl(input: unknown): string | null {
  if (typeof input !== 'string' || input.trim().length === 0 || input.length > 2048) return null;
  try {
    const url = new URL(input);
    if (
      url.protocol !== 'https:' ||
      !ALLOWED_HOSTS.includes(url.hostname.toLowerCase()) ||
      (url.username || url.password)
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * 하차 역·정류장 검색 키워드만 뽑아냅니다.
 * 링크 라벨에 검색 대상을 그대로 드러내는 데도 같은 키워드를 씁니다.
 */
export function getStationMapSearchKeyword(station: unknown): string | null {
  if (typeof station !== 'string') return null;
  const value = station.trim();
  if (!value || value.length > 80) return null;

  const keyword = value
    .match(STATION_KEYWORD)?.[1]
    ?.replace(/\s+/g, ' ')
    .trim();
  return keyword || null;
}

/**
 * 호스트가 내비게이션 링크를 직접 넣지 않아도, 하객이 하차 역·정류장을
 * 한 번에 지도에서 찾아볼 수 있도록 네이버 지도 검색 링크를 만듭니다.
 */
export function buildStationMapSearchUrl(station: unknown): string | null {
  const keyword = getStationMapSearchKeyword(station);
  if (!keyword) return null;

  return `https://map.naver.com/p/search/${encodeURIComponent(keyword)}`;
}

/**
 * 예식장 주소만으로 네이버 지도 검색 링크를 만듭니다.
 * 주소는 하객 화면에 이미 공개된 값만 검색어로 쓰고, URL처럼 보이는
 * 값이나 제어 문자가 섞인 값은 링크를 만들지 않습니다.
 */
export function buildVenueMapSearchUrl(address: unknown): string | null {
  if (typeof address !== 'string') return null;
  const value = address.replace(/\s+/g, ' ').trim();
  if (!value || value.length > 120) return null;
  if (
    [...value].some(
      char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127
    )
  )
    return null;
  if (/^(?:https?:)?\/\//i.test(value)) return null;

  return `https://map.naver.com/p/search/${encodeURIComponent(value)}`;
}

export interface VenueMapSearch {
  address: string;
}

function hasVenueCoordinates(lng: unknown, lat: unknown): boolean {
  return (
    typeof lng === 'number' &&
    Number.isFinite(lng) &&
    Math.abs(lng) <= 180 &&
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    Math.abs(lat) <= 90 &&
    (lng !== 0 || lat !== 0)
  );
}

/**
 * 장소 블록에 예식장 주소는 있지만 지도·내비가 화면에 뜨지 않는 경우에만
 * 교통 블록에서 주소 검색 링크를 함께 제공할 수 있게 대상을 돌려줍니다.
 * 장소 블록의 지도 표시 조건(openMap && 좌표 있음)과 같은 기준입니다.
 */
export function resolveVenueMapSearch(
  placeProps: unknown
): VenueMapSearch | null {
  if (typeof placeProps !== 'object' || placeProps === null) return null;
  const { placeAddress, openMap, lng, lat } = placeProps as {
    placeAddress?: unknown;
    openMap?: unknown;
    lng?: unknown;
    lat?: unknown;
  };
  if (openMap === true && hasVenueCoordinates(lng, lat)) return null;
  if (!buildVenueMapSearchUrl(placeAddress)) return null;

  return { address: (placeAddress as string).replace(/\s+/g, ' ').trim() };
}
