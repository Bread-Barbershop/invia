import { SHOWCASE_INVITATIONS } from './showcaseInvitations';

/**
 * 검색엔진에 공개(색인 허용)하는 대표 템플릿.
 *
 * 네이버 SEO P0 작업에서 "공개 템플릿 64개인데 검색 가능한 문서는 3개" 문제를 다루면서,
 * 64장을 한꺼번에 색인시키면 한 장짜리 유사 문서가 대량으로 생길 위험이 있어
 * 카테고리를 고루 덮는 대표 18개만 먼저 연다.
 * 나머지는 계속 `noindex`이고, 품질을 확인한 템플릿부터 이 목록에 추가한다.
 *
 * 추가할 때: 카테고리 편중이 생기지 않게 하고, 20개를 넘기지 않는다
 * (`shared/data/showcaseIndexable.test.ts`가 검사한다).
 */
export const SHOWCASE_INDEXABLE_IDS: readonly string[] = [
  // 웨딩 — 대표 키워드('무료 모바일 청첩장', '모바일 청첩장 만들기')를 받는 기본 디자인
  'showcase-0', // 클래식 모먼트
  'showcase-1', // 어반 모노크롬
  'showcase-4', // 로맨틱 레터
  'showcase-6', // 콰이어트 프로미스
  'showcase-44', // 정갈한 혼례 초대
  'showcase-58', // 겨울 정원에서
  // 돌잔치 — 행사형 키워드
  'showcase-25', // 비단에 담은 첫돌
  'showcase-27', // 꼬마 선장의 항해일지
  'showcase-31', // 첫돌 우체국
  'showcase-63', // 백일, 한 해의 마지막 식탁 (2026-12-02 추가)
  // 생일·환갑 계열
  'showcase-42', // 칠순 감사연
  'showcase-43', // 팔순 가족 잔치
  // 브라이덜샤워
  'showcase-47', // 화이트 리본 티파티
  'showcase-50', // 포레 온실 브런치 샤워
  // 홈파티
  'showcase-52', // 토요일의 긴 점심
  // 전시·팝업
  'showcase-55', // 연무장길 오프닝 나이트
  // 송년·신년
  'showcase-60', // 12월의 마지막 병
  // 세미나·모임
  'showcase-38', // 프리즘 광학 세미나
  'showcase-59', // 다시, 같은 테이블
  'showcase-65', // 편지 쓰는 겨울 (2026-12-03 추가)
] as const;

/** 사이트맵에 함께 실을 수 있는 대표 템플릿 수의 상한(한 장짜리 유사 문서 방지). */
export const SHOWCASE_INDEXABLE_LIMIT = 20;

/**
 * 최근에 발행했지만 아직 색인하지 않기로 한 템플릿과 그 이유.
 *
 * 새 템플릿을 `SHOWCASE_INVITATIONS`에 추가하면
 * `shared/data/showcaseIndexable.test.ts`가 "색인할지 정했는지"를 검사하므로,
 * 색인 목록(`SHOWCASE_INDEXABLE_IDS`)에 넣거나 여기에 이유와 함께 남겨야 한다.
 * (= 발행 체크리스트 ①: 새 템플릿은 sitemap 대표 포함 여부를 한 번은 판단한다.)
 */
export const SHOWCASE_INDEX_REVIEWED_THROUGH = 62;

export const SHOWCASE_INDEX_HOLDOUTS: Readonly<Record<string, string>> = {
  // 상한(20개)이 찼고, 아래 템플릿은 다음 교체 주기에 다시 본다.
  'showcase-64': '상한 도달 — 세미나 대표는 38·59·65로 유지',
  'showcase-66': '상한 도달 — 웨딩 대표 6종 유지, 다음 교체 후보',
  'showcase-67': '상한 도달 — 전시·팝업 대표는 55로 유지, 다음 교체 후보',
  'showcase-68': '상한 도달 — 생일 대표 2종 유지, 다음 교체 후보',
};

const showcaseIdSet = new Set(SHOWCASE_INDEXABLE_IDS);

/** 이 템플릿 문서를 검색 결과에 노출해도 되는지. */
export function isShowcaseIndexable(id: string) {
  return showcaseIdSet.has(id);
}

/** 사이트맵에 넣을 대표 템플릿을 공개 순서대로 돌려준다. */
export function getShowcaseIndexableEntries() {
  return SHOWCASE_INVITATIONS.filter(design => showcaseIdSet.has(design.id));
}

/** `showcase-63` → 63. 목록 판단 테스트에서만 쓴다. */
export function getShowcaseNumber(id: string) {
  const match = /^showcase-(\d+)$/.exec(id);
  return match ? Number(match[1]) : NaN;
}
