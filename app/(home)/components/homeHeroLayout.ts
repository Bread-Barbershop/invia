import { dashboardCarouselLayout } from '@/app/dashboard/components/carousel/carouselLayout';

/**
 * 공개 홈에서 고정 히어로 컬럼이 마퀴 카드 위를 덮지 않도록 위치를 계산한다.
 *
 * 히어로 컬럼은 `position: fixed`라서 문서 흐름 밖에 떠 있고, 카드는
 * `HomeShowcaseCarousel` 스테이지 아래쪽에 묻혀 올라온다. 예전에는 히어로를
 * `top: 30%`로 고정해서, CTA 버튼과 컬럼의 투명한 아래 영역이 카드 윗부분을
 * 덮어 카드 클릭을 가로챘다(NEW-22).
 */

/** DashboardShell 공개 홈 셸의 header(h-14)·footer(h-10) 높이 */
const SHELL_HEADER_PX = 56;
const SHELL_FOOTER_PX = 40;
/** Tailwind 기본 루트 글자 크기 */
const REM_PX = 16;

/** 카드 윗변이 스테이지 위쪽에서 묻혀 시작하는 거리 (carouselLayout.buriedOffset) */
const CARD_BURIED_PX =
  parseFloat(dashboardCarouselLayout.buriedOffset) * REM_PX;
/** 캐러셀 스테이지가 main 높이에서 차지하는 비율 (carouselLayout.stageHeight) */
const STAGE_HEIGHT_RATIO =
  parseFloat(dashboardCarouselLayout.stageHeight) / 100;

/** 히어로 아래 끝과 마퀴 카드 윗변 사이에 남기는 간격 */
export const HOME_HERO_CARD_GAP_PX = 16;

/** 마퀴 카드 맨 윗변의 문서 y 좌표 */
export function getMarqueeCardTop(viewportHeight: number): number {
  const mainHeight = viewportHeight - SHELL_HEADER_PX - SHELL_FOOTER_PX;
  const stageTop = SHELL_HEADER_PX + mainHeight * (1 - STAGE_HEIGHT_RATIO);
  return stageTop + CARD_BURIED_PX;
}

/** 고정 히어로 컬럼 아래 끝의 문서 y 좌표 */
export function getHomeHeroBottom(viewportHeight: number): number {
  return getMarqueeCardTop(viewportHeight) - HOME_HERO_CARD_GAP_PX;
}

/**
 * 고정 히어로 컬럼의 `bottom` 값.
 * 카드 윗변은 뷰포트 높이에 대해 같은 비율로 움직이므로, 히어로 아래 끝을
 * `dvh` 기준으로 고정하면 화면 높이가 달라져도 간격이 유지된다.
 */
const HERO_BOTTOM_OFFSET_PX =
  SHELL_HEADER_PX -
  (SHELL_HEADER_PX + SHELL_FOOTER_PX) * (1 - STAGE_HEIGHT_RATIO) +
  CARD_BURIED_PX -
  HOME_HERO_CARD_GAP_PX;

export const HOME_HERO_BOTTOM_STYLE = `calc(${
  STAGE_HEIGHT_RATIO * 100
}dvh - ${HERO_BOTTOM_OFFSET_PX}px)`;
