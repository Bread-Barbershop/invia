/**
 * 내비게이션 링크로 열어도 되는 지도 서비스 규칙.
 * 호스트는 소문자 정확 일치로만 비교하고(endsWith·부분 일치 금지), 경로는
 * 경계를 고정해 지도 외 페이지가 섞여 들어오지 않게 합니다.
 */
interface NavigationHostRule {
  host: string;
  /** 지정하면 이 경로 규칙을 만족할 때만 허용합니다. */
  allowPath?: (pathname: string) => boolean;
}

// google 호스트는 /maps 경계(/maps 또는 /maps/...)일 때만 허용한다.
const isMapsPath = (pathname: string) =>
  pathname === '/maps' || pathname.startsWith('/maps/');

// 단축 도메인은 지정한 경로 경계(/maps, /kgs) 안에서만 허용한다.
const isPathWithin = (base: string) => (pathname: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

// maps.app.goo.gl 단축 링크는 경로에 공유 토큰이 하나 이상 있어야 한다.
const hasShareToken = (pathname: string) => /^\/[^/]/.test(pathname);

const NAVIGATION_HOST_RULES: NavigationHostRule[] = [
  { host: 'map.naver.com' },
  { host: 'naver.me' },
  { host: 'map.kakao.com' },
  { host: 'kko.to' },
  { host: 'tmap.co.kr' },
  { host: 'www.tmap.co.kr' },
  { host: 'maps.google.com' },
  { host: 'google.com', allowPath: isMapsPath },
  { host: 'www.google.com', allowPath: isMapsPath },
  { host: 'www.google.co.kr', allowPath: isMapsPath },
  { host: 'maps.google.co.kr', allowPath: isMapsPath },
  { host: 'maps.app.goo.gl', allowPath: hasShareToken },
  { host: 'goo.gl', allowPath: isPathWithin('/maps') },
  { host: 'g.co', allowPath: isPathWithin('/kgs') },
];

function isAllowedNavigationUrl(hostname: string, pathname: string) {
  return NAVIGATION_HOST_RULES.some(
    rule =>
      rule.host === hostname && (!rule.allowPath || rule.allowPath(pathname))
  );
}

/**
 * 지하철역·정류장 이름처럼 지도에서 바로 검색할 수 있는 키워드만 뽑아냅니다.
 * "압구정역 2번 출구" → "압구정역", "3호선 압구정역" → "3호선 압구정역".
 * 지도 검색어로 쓸 수 없는 문장은 null을 반환해 링크를 만들지 않습니다.
 */
const STATION_KEYWORD =
  /([가-힣A-Za-z0-9][가-힣A-Za-z0-9.\s]{0,24}?(?:역|정류장|터미널|Station|station))(?=\s|$|[(),·])/;

export function safeNavigationUrl(input: unknown): string | null {
  if (
    typeof input !== 'string' ||
    input.trim().length === 0 ||
    input.length > 2048
  )
    return null;
  try {
    const url = new URL(input);
    if (
      url.protocol !== 'https:' ||
      !isAllowedNavigationUrl(url.hostname.toLowerCase(), url.pathname) ||
      url.username ||
      url.password
    ) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

/** 하차 역·정류장 설명에서 검색 가능한 이름만 추출한다. */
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

export function buildStationMapSearchUrl(station: unknown): string | null {
  const keyword = getStationMapSearchKeyword(station);
  if (!keyword) return null;
  return `https://map.naver.com/p/search/${encodeURIComponent(keyword)}`;
}
