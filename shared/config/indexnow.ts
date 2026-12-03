export const SITE_HOST = 'invia.co.kr';

/**
 * IndexNow 소유 확인 키.
 * `public/{키}.txt` 파일 내용과 같아야 하며, 키를 바꾸면 파일 이름도 함께 바꾼다.
 * 규칙: 16진수 문자(a-f, A-F, 0-9)와 하이픈, 8~128자.
 */
export const INDEXNOW_KEY = '15822091324fefd6aaca9b819301d1f0';

/** 키 파일 위치. 루트에 두면 생략할 수 있지만, 명시해 두면 다른 검색엔진도 같은 값으로 확인한다. */
export const INDEXNOW_KEY_LOCATION = `https://${SITE_HOST}/${INDEXNOW_KEY}.txt`;

/**
 * 갱신을 알릴 IndexNow 엔드포인트.
 * 네이버는 자체 엔드포인트를 쓰고, 공용 엔드포인트는 제출을 참여 검색엔진(Bing 등)에 함께 전달한다.
 */
export const INDEXNOW_ENDPOINTS = [
  'https://searchadvisor.naver.com/indexnow',
  'https://api.indexnow.org/indexnow',
] as const;

/** 한 번에 보낼 수 있는 URL 수(IndexNow 규격). */
export const INDEXNOW_MAX_URLS_PER_REQUEST = 10_000;
