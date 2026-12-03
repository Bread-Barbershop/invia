import { dashboardCarouselLayout } from '@/app/dashboard/components/carousel/carouselLayout';

/**
 * 공개 홈에서 고정 히어로 컬럼이 마퀴 카드 위를 덮지 않도록 위치를 계산한다.
 *
 * 히어로 컬럼은 `position: fixed`라서 문서 흐름 밖에 떠 있고, 카드는
 * `HomeShowcaseCarousel` 스테이지 아래쪽에 묻혀 올라온다. 예전에는 히어로를
 * `top: 30%`로 고정해서, CTA 버튼과 컬럼의 투명한 아래 영역이 카드 윗부분을
 * 덮어 카드 클릭을 가로챘다(NEW-22).
 *
 * 스테이지 높이는 `min(90%, 944px)`이다(carouselLayout.stageHeight).
 * 히어로 아래 끝은 카드 윗변에서 항상 같은 간격만큼 위에 있지만, 화면 높이가
 * 낮아 그 위치가 헤더를 뚫고 올라가면 헤더 아래에 머문다.
 */

/** DashboardShell 공개 홈 셸의 header(h-14)·footer(h-10) 높이 */
const SHELL_HEADER_PX = 56;
const SHELL_FOOTER_PX = 40;
/** Tailwind 기본 루트 글자 크기 */
const REM_PX = 16;

/** 카드 윗변이 스테이지 위쪽에서 묻혀 시작하는 거리 (carouselLayout.buriedOffset) */
const CARD_BURIED_PX =
  parseFloat(dashboardCarouselLayout.buriedOffset) * REM_PX;
/** 스테이지가 main 높이에서 차지하는 비율 (carouselLayout.stageHeightRatioPercent) */
const STAGE_HEIGHT_RATIO = dashboardCarouselLayout.stageHeightRatioPercent / 100;
/** 스테이지 높이 상한 (carouselLayout.stageHeightCapPx) */
const STAGE_HEIGHT_CAP_PX = dashboardCarouselLayout.stageHeightCapPx;

/**
 * 1920px 설계 너비에서 실측한 히어로 컬럼(패널 304 + 간격 40 + CTA 53) 높이.
 * 화면이 낮을 때 히어로가 헤더를 뚫지 않도록 지키는 기준으로만 쓴다.
 */
export const HOME_HERO_COLUMN_HEIGHT_PX = 397;
/** 히어로가 헤더 바로 아래에서 시작하도록 남기는 간격 */
const HERO_MIN_TOP_GAP_PX = 8;
/** 히어로 아래 끝이 내려갈 수 있는 한계 y (헤더 + 간격 + 히어로 높이) */
export const HOME_HERO_BOTTOM_MIN_PX =
  SHELL_HEADER_PX + HERO_MIN_TOP_GAP_PX + HOME_HERO_COLUMN_HEIGHT_PX;

/** 히어로 아래 끝과 마퀴 카드 윗변 사이에 남기는 간격 */
export const HOME_HERO_CARD_GAP_PX = 16;

/** 비율 구간에서 스테이지 윗변 y의 상수항 */
const RATIO_STAGE_TOP_BASE_PX =
  SHELL_HEADER_PX -
  (SHELL_HEADER_PX + SHELL_FOOTER_PX) * (1 - STAGE_HEIGHT_RATIO);

/** main(헤더·푸터 사이) 영역의 높이 */
function getMainHeight(viewportHeight: number) {
  return viewportHeight - SHELL_HEADER_PX - SHELL_FOOTER_PX;
}

/** 섹션 높이. main 높이의 90%와 944px 중 작은 쪽이다. */
function getStageHeight(viewportHeight: number) {
  return Math.min(
    getMainHeight(viewportHeight) * STAGE_HEIGHT_RATIO,
    STAGE_HEIGHT_CAP_PX
  );
}

/** 스테이지는 main 아래쪽에 붙으므로 윗변은 화면 높이에서 높이를 뺀 위치다. */
function getStageTop(viewportHeight: number) {
  return viewportHeight - SHELL_FOOTER_PX - getStageHeight(viewportHeight);
}

/** 마퀴 카드 맨 윗변의 문서 y 좌표 */
export function getMarqueeCardTop(viewportHeight: number): number {
  return getStageTop(viewportHeight) + CARD_BURIED_PX;
}

/** 고정 히어로 컬럼 아래 끝의 문서 y 좌표 */
export function getHomeHeroBottom(viewportHeight: number): number {
  return Math.max(
    getMarqueeCardTop(viewportHeight) - HOME_HERO_CARD_GAP_PX,
    HOME_HERO_BOTTOM_MIN_PX
  );
}

/**
 * 고정 히어로 컬럼의 `bottom` 값.
 * 카드 윗변은 화면 높이에 따라 움직이므로, 그 위 간격을 유지한 위치를
 * `dvh` 기준 식으로 옮겨 적는다. 화면이 아주 높으면 카드·컨트롤러가 한 덩어리로
 * 더 이상 내려가지 않으므로 `664px`에서 멈추고, 화면이 낮으면 히어로가 헤더 아래에
 * 머물도록 마지막 항이 상한을 건다.
 */
const RATIO_BOTTOM_OFFSET_PX = Number(
  (RATIO_STAGE_TOP_BASE_PX + CARD_BURIED_PX - HOME_HERO_CARD_GAP_PX).toFixed(1)
);
const CAP_BOTTOM_PX =
  STAGE_HEIGHT_CAP_PX - CARD_BURIED_PX + HOME_HERO_CARD_GAP_PX + SHELL_FOOTER_PX;

export const HOME_HERO_BOTTOM_STYLE = `min(calc(${dashboardCarouselLayout.stageHeightRatioPercent}dvh - ${RATIO_BOTTOM_OFFSET_PX}px), ${CAP_BOTTOM_PX}px, calc(100dvh - ${HOME_HERO_BOTTOM_MIN_PX}px))`;
