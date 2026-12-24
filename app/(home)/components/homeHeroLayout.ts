import { dashboardCarouselLayout } from '@/app/dashboard/components/carousel/carouselLayout';

/**
 * 공개 홈(데스크톱)의 히어로 컬럼과 마퀴 카드 위치를 함께 계산한다.
 *
 * 히어로 컬럼은 `position: fixed`라서 문서 흐름 밖에 떠 있고, 카드는
 * `HomeShowcaseCarousel` 스테이지 안에서 올라온다. 예전에는 히어로를
 * `top: 30%`로 고정해서, CTA 버튼과 컬럼의 투명한 아래 영역이 카드 윗부분을
 * 덮어 카드 클릭을 가로챘다(NEW-22).
 *
 * 그 뒤로는 카드를 스테이지 아래쪽에 깊이 묻어 두고 히어로를 그 위에 붙였는데,
 * 노트북 화면(예: 1440×900)에서는 화면 위쪽이 비고 카드는 절반만 보였다.
 * 지금은 히어로를 헤더 바로 아래에 두고 카드를 그 밑으로 끌어올린다.
 * 화면이 아주 높을 때만 카드가 아래쪽 컨트롤 바 위에 온전히 놓이도록 내린다.
 */

/** DashboardShell 공개 홈 셸의 header(h-14)·footer(h-10) 높이 */
const SHELL_HEADER_PX = 56;
const SHELL_FOOTER_PX = 40;

/** 캐러셀 스테이지가 main 높이에서 차지하는 비율 (carouselLayout.stageHeight) */
const STAGE_HEIGHT_RATIO =
  parseFloat(dashboardCarouselLayout.stageHeight) / 100;
const CARD_HEIGHT_PX = parseFloat(dashboardCarouselLayout.cardHeight);
const CONTROLLER_HEIGHT_PX = parseFloat(
  dashboardCarouselLayout.controllerHeight
);

/** 히어로 글자 크기의 기준이 되는 설계 너비. 이보다 좁으면 비율대로 줄어든다. */
const HERO_DESIGN_WIDTH_PX = 1920;
/** 설계 너비에서 실측한 히어로 컬럼 높이 (패널 304 + 간격 40 + CTA 53) */
export const HOME_HERO_DESIGN_HEIGHT_PX = 397;
/** 헤더 아래 끝과 히어로 위 끝 사이 간격 */
export const HOME_HERO_TOP_GAP_PX = 32;
/** 히어로 아래 끝과 마퀴 카드 윗변 사이에 남기는 간격 */
export const HOME_HERO_CARD_GAP_PX = 16;
/** 화면이 높을 때 카드 아래 끝과 컨트롤 바 사이에 남기는 간격 */
const CARD_CONTROLLER_GAP_PX = 15;
/** 마우스를 올린 카드가 스테이지 윗변에서 띄워 두는 간격. 이보다 올라가면 위가 잘린다. */
export const HOME_CARD_HOVER_TOP_GAP_PX = 16;
/** 카드가 이미 다 보일 때도 반응이 느껴지도록 올리는 최소 거리 */
export const HOME_CARD_HOVER_MIN_LIFT_PX = 12;

/** 카드 윗변이 가장 높이 올라올 수 있는 위치에서 히어로 높이를 뺀 값 */
const CARD_TOP_BASE_PX =
  SHELL_HEADER_PX + HOME_HERO_TOP_GAP_PX + HOME_HERO_CARD_GAP_PX;
/** 카드 전체와 컨트롤 바, 푸터가 차지하는 화면 아래쪽 높이 */
const CARD_FULL_VIEW_PX =
  CARD_HEIGHT_PX +
  CARD_CONTROLLER_GAP_PX +
  CONTROLLER_HEIGHT_PX +
  SHELL_FOOTER_PX;
/** 스테이지 윗변 = STAGE_TOP_BASE_PX + 뷰포트 높이 × (1 - 스테이지 비율) */
const STAGE_TOP_BASE_PX =
  SHELL_HEADER_PX -
  (SHELL_HEADER_PX + SHELL_FOOTER_PX) * (1 - STAGE_HEIGHT_RATIO);

/** 히어로 컬럼의 높이. 글자 크기가 `min(1rem, 100vw / 120)`이라 너비에 비례한다. */
export function getHomeHeroHeight(viewportWidth: number): number {
  return Math.min(
    HOME_HERO_DESIGN_HEIGHT_PX,
    (viewportWidth * HOME_HERO_DESIGN_HEIGHT_PX) / HERO_DESIGN_WIDTH_PX
  );
}

/** 마퀴 카드 맨 윗변의 문서 y 좌표 */
export function getMarqueeCardTop(
  viewportHeight: number,
  viewportWidth: number = HERO_DESIGN_WIDTH_PX
): number {
  return Math.max(
    CARD_TOP_BASE_PX + getHomeHeroHeight(viewportWidth),
    viewportHeight - CARD_FULL_VIEW_PX
  );
}

/** 고정 히어로 컬럼 아래 끝의 문서 y 좌표 */
export function getHomeHeroBottom(
  viewportHeight: number,
  viewportWidth: number = HERO_DESIGN_WIDTH_PX
): number {
  return (
    getMarqueeCardTop(viewportHeight, viewportWidth) - HOME_HERO_CARD_GAP_PX
  );
}

/** 캐러셀 스테이지 윗변의 문서 y 좌표 */
export function getHomeStageTop(viewportHeight: number): number {
  return STAGE_TOP_BASE_PX + viewportHeight * (1 - STAGE_HEIGHT_RATIO);
}

const HERO_HEIGHT_CSS = `min(${HOME_HERO_DESIGN_HEIGHT_PX}px, calc(100vw * ${HOME_HERO_DESIGN_HEIGHT_PX} / ${HERO_DESIGN_WIDTH_PX}))`;
const CARD_TOP_CSS = `max(calc(${CARD_TOP_BASE_PX}px + ${HERO_HEIGHT_CSS}), calc(100dvh - ${CARD_FULL_VIEW_PX}px))`;

/** 고정 히어로 컬럼의 `bottom` 값. 위 함수들과 같은 식을 CSS로 옮긴 것이다. */
export const HOME_HERO_BOTTOM_STYLE = `calc(100dvh - ${CARD_TOP_CSS} + ${HOME_HERO_CARD_GAP_PX}px)`;

/**
 * 마퀴 카드가 스테이지 윗변에서 내려와 시작하는 거리(`--carousel-base-offset`).
 * 대시보드는 `carouselLayout.buriedOffset`을 그대로 쓰고, 홈만 이 값을 쓴다.
 */
export const HOME_CARD_BASE_OFFSET_STYLE = `calc(${CARD_TOP_CSS} - ${STAGE_TOP_BASE_PX}px - ${
  (1 - STAGE_HEIGHT_RATIO) * 100
}dvh)`;

/**
 * 마우스를 올리거나 초점이 간 카드가 올라가는 거리.
 *
 * 컨트롤 바에 가려진 아래쪽이 드러날 만큼만 올리고, 스테이지 윗변을 넘어
 * 표지 위쪽이 잘리지 않도록 막는다. 대시보드의 기본값(20rem)은 카드를 깊이
 * 묻어 두던 예전 배치에 맞춘 값이라 홈에서는 쓰지 않는다.
 */
export function getHomeCardHoverLift(
  viewportHeight: number,
  viewportWidth: number = HERO_DESIGN_WIDTH_PX
): number {
  const cardTop = getMarqueeCardTop(viewportHeight, viewportWidth);
  const hiddenBelow = cardTop - (viewportHeight - CARD_FULL_VIEW_PX);
  const roomAbove =
    cardTop - getHomeStageTop(viewportHeight) - HOME_CARD_HOVER_TOP_GAP_PX;
  return Math.max(
    HOME_CARD_HOVER_MIN_LIFT_PX,
    Math.min(hiddenBelow, roomAbove)
  );
}

/** `getHomeCardHoverLift`와 같은 식을 CSS로 옮긴 것이다. */
export const HOME_CARD_HOVER_LIFT_STYLE = `max(${HOME_CARD_HOVER_MIN_LIFT_PX}px, min(calc(${CARD_TOP_CSS} - (100dvh - ${CARD_FULL_VIEW_PX}px)), calc(${HOME_CARD_BASE_OFFSET_STYLE} - ${HOME_CARD_HOVER_TOP_GAP_PX}px)))`;
