export const SITE_URL = 'https://invia.co.kr';
export const DEFAULT_OG_IMAGE_PATH = '/opengraph-image.png';

/** 브라우저 탭·검색 결과에 노출되는 서비스 이름 (한글명 + 영문명) */
export const SERVICE_NAME = '인비아(Invia)';

export const DEFAULT_TITLE = '인비아(Invia) | 무료 모바일 청첩장, 초대장의 새로운 기준';

export const DEFAULT_DESCRIPTION =
  '무료 모바일 청첩장부터 돌잔치·생일·세미나·브라이덜샤워·홈파티·전시·팝업·송년·신년 초대장까지, 인비아(Invia)에서 예쁜 디자인을 골라 링크로 마음을 전하세요.';

/**
 * 사이트맵 `lastmod`에 쓰는 실제 콘텐츠 수정일.
 * 매번 빌드 시각(`new Date()`)을 넣으면 검색엔진이 "항상 바뀌는 페이지"로 보고
 * `lastmod` 신호를 무시하게 되므로, 문구·구성·메타를 실제로 고친 날만 적는다.
 * 페이지 내용을 고쳤으면 이 날짜를 함께 올린다.
 */
export const CONTENT_UPDATED_AT = '2026-12-04';

/**
 * 공개 템플릿(초대장 디자인) 내용을 마지막으로 고친 날.
 * 새 대표 템플릿을 발행해 이 날짜보다 최신이 되면 함께 올린다.
 */
export const SHOWCASE_CONTENT_UPDATED_AT = '2026-12-04';

/**
 * 대표 템플릿별 실제 수정일. 여기에 없는 템플릿은 `SHOWCASE_CONTENT_UPDATED_AT`을 쓴다.
 * 새 템플릿을 색인 목록에 넣을 때 그 템플릿이 발행된 날을 여기에 적으면,
 * 사이트맵의 `lastmod`가 한 상수로 뭉개지지 않는다.
 */
export const SHOWCASE_LAST_MODIFIED: Readonly<Record<string, string>> = {
  'showcase-63': '2026-12-02',
  'showcase-65': '2026-12-03',
};

/**
 * 사이트 전역 `WebSite` 구조화 데이터.
 * 검색엔진이 '인비아'와 'Invia'를 같은 서비스로 인식하도록 한글명·영문명을 함께 알린다.
 */
export const WEBSITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '인비아',
  alternateName: ['Invia'],
  url: SITE_URL,
  description: DEFAULT_DESCRIPTION,
  inLanguage: 'ko-KR',
} as const;

/** `<script type="application/ld+json">`에 넣을 때 HTML이 조기 종료되지 않도록 `<`를 이스케이프한다. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
