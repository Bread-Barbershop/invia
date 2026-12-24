import { dashboardCarouselLayout } from '@/app/dashboard/components/carousel/carouselLayout';

import {
  HOME_CARD_BASE_OFFSET_STYLE,
  HOME_CARD_HOVER_LIFT_STYLE,
  HOME_CARD_HOVER_MIN_LIFT_PX,
  HOME_CARD_HOVER_TOP_GAP_PX,
  HOME_HERO_BOTTOM_STYLE,
  HOME_HERO_CARD_GAP_PX,
  HOME_HERO_DESIGN_HEIGHT_PX,
  HOME_HERO_TOP_GAP_PX,
  getHomeCardHoverLift,
  getHomeHeroBottom,
  getHomeHeroHeight,
  getHomeStageTop,
  getMarqueeCardTop,
} from './homeHeroLayout';

/** DashboardShell 헤더·푸터 높이 */
const HEADER_PX = 56;
const FOOTER_PX = 40;
const CARD_HEIGHT_PX = parseFloat(dashboardCarouselLayout.cardHeight);
const CONTROLLER_HEIGHT_PX = parseFloat(
  dashboardCarouselLayout.controllerHeight
);
const SAFE_TOP_PX = parseFloat(dashboardCarouselLayout.safeTop) * 16;

/** 데스크톱 홈이 보이는 대표 화면 크기 [너비, 높이] */
const VIEWPORTS: Array<[number, number]> = [
  [1340, 700],
  [1366, 768],
  [1440, 900],
  [1536, 864],
  [1920, 700],
  [1920, 1080],
  [2560, 1440],
];

describe('홈 히어로 위치 계산', () => {
  it('히어로 높이는 설계 너비(1920px)까지 너비에 비례하고 그 뒤로는 고정이다', () => {
    expect(getHomeHeroHeight(1920)).toBe(HOME_HERO_DESIGN_HEIGHT_PX);
    expect(getHomeHeroHeight(2560)).toBe(HOME_HERO_DESIGN_HEIGHT_PX);
    expect(getHomeHeroHeight(1440)).toBeCloseTo(297.75);
  });

  it('1440×900 화면에서 카드가 절반 넘게 보인다', () => {
    const cardTop = getMarqueeCardTop(900, 1440);
    const visible = 900 - FOOTER_PX - cardTop;

    expect(Math.round(cardTop)).toBe(402);
    expect(visible / CARD_HEIGHT_PX).toBeGreaterThan(0.8);
  });

  it.each(VIEWPORTS)(
    '%i×%i 화면에서 히어로 아래 끝이 카드 윗변보다 정확히 간격만큼 위에 있다',
    (width, height) => {
      const cardTop = getMarqueeCardTop(height, width);
      const heroBottom = getHomeHeroBottom(height, width);

      expect(cardTop - heroBottom).toBe(HOME_HERO_CARD_GAP_PX);
    }
  );

  it.each(VIEWPORTS)(
    '%i×%i 화면에서 히어로가 헤더 아래에서 시작한다',
    (width, height) => {
      const heroTop =
        getHomeHeroBottom(height, width) - getHomeHeroHeight(width);

      expect(heroTop).toBeGreaterThanOrEqual(HEADER_PX + HOME_HERO_TOP_GAP_PX);
    }
  );

  it.each(VIEWPORTS)(
    '%i×%i 화면에서 카드가 스테이지 안쪽 여백 아래에서 시작한다',
    (width, height) => {
      const offset = getMarqueeCardTop(height, width) - getHomeStageTop(height);

      expect(offset).toBeGreaterThanOrEqual(SAFE_TOP_PX);
    }
  );

  it('화면이 높으면 카드 전체가 컨트롤 바 위에 놓인다', () => {
    const height = 1440;
    const cardBottom = getMarqueeCardTop(height, 2560) + CARD_HEIGHT_PX;

    expect(cardBottom).toBeLessThan(height - FOOTER_PX - CONTROLLER_HEIGHT_PX);
  });

  it.each(VIEWPORTS)(
    '%i×%i 화면에서 마우스를 올린 카드의 위쪽이 스테이지 밖으로 잘리지 않는다',
    (width, height) => {
      const lift = getHomeCardHoverLift(height, width);
      const liftedTop = getMarqueeCardTop(height, width) - lift;

      expect(lift).toBeGreaterThanOrEqual(HOME_CARD_HOVER_MIN_LIFT_PX);
      expect(liftedTop).toBeGreaterThanOrEqual(
        getHomeStageTop(height) + HOME_CARD_HOVER_TOP_GAP_PX
      );
    }
  );

  it('1920×1080 화면에서 마우스를 올리면 카드 전체가 컨트롤 바 위로 올라온다', () => {
    const lift = getHomeCardHoverLift(1080, 1920);
    const liftedBottom = getMarqueeCardTop(1080, 1920) - lift + CARD_HEIGHT_PX;

    expect(lift).toBe(61);
    expect(liftedBottom).toBeLessThan(1080 - FOOTER_PX - CONTROLLER_HEIGHT_PX);
  });

  it('카드가 이미 다 보이는 높은 화면에서는 조금만 올라간다', () => {
    expect(getHomeCardHoverLift(1440, 2560)).toBe(HOME_CARD_HOVER_MIN_LIFT_PX);
  });

  it('캐러셀 레이아웃 상수를 그대로 따라간다', () => {
    expect(dashboardCarouselLayout.stageHeight).toBe('75%');
    expect(dashboardCarouselLayout.cardHeight).toBe('520px');
    expect(dashboardCarouselLayout.controllerHeight).toBe('65px');
    expect(getHomeStageTop(900)).toBe(257);
  });

  it('CSS 값은 계산 함수와 같은 식이다', () => {
    const cardTop =
      'max(calc(104px + min(397px, calc(100vw * 397 / 1920))), calc(100dvh - 640px))';

    expect(HOME_HERO_BOTTOM_STYLE).toBe(`calc(100dvh - ${cardTop} + 16px)`);
    expect(HOME_CARD_BASE_OFFSET_STYLE).toBe(`calc(${cardTop} - 32px - 25dvh)`);
    expect(HOME_CARD_HOVER_LIFT_STYLE).toBe(
      `max(12px, min(calc(${cardTop} - (100dvh - 640px)), calc(calc(${cardTop} - 32px - 25dvh) - 16px)))`
    );
  });
});
