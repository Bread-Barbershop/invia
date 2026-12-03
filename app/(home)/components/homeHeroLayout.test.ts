import { dashboardCarouselLayout } from '@/app/dashboard/components/carousel/carouselLayout';

import {
  HOME_HERO_BOTTOM_MIN_PX,
  HOME_HERO_BOTTOM_STYLE,
  HOME_HERO_CARD_GAP_PX,
  HOME_HERO_COLUMN_HEIGHT_PX,
  getHomeHeroBottom,
  getMarqueeCardTop,
} from './homeHeroLayout';

/** DashboardShell 헤더 높이 */
const HEADER_PX = 56;
const VIEWPORT_HEIGHTS = [700, 720, 800, 900, 993, 1080, 1200, 1440];

/**
 * `min(calc(90dvh - 366.4px), 664px, calc(100dvh - 461px))` 같은 CSS bottom 값을
 * 뷰포트 높이 기준 실제 값으로 계산한다. CSS 식과 계산 함수가 어긋나지 않는지 본다.
 */
function evalBottomStyle(viewportHeight: number): number {
  const inner = /^min\((.*)\)$/.exec(HOME_HERO_BOTTOM_STYLE)?.[1];
  if (!inner) throw new Error(`예상하지 못한 bottom 값: ${HOME_HERO_BOTTOM_STYLE}`);

  const values = inner.split(/,(?![^(]*\))/).map(rawTerm => {
    const term = rawTerm.trim();
    const calc = /^calc\((\d+(?:\.\d+)?)dvh - (\d+(?:\.\d+)?)px\)$/.exec(term);
    if (calc) {
      return viewportHeight * (Number(calc[1]) / 100) - Number(calc[2]);
    }
    const px = /^(\d+(?:\.\d+)?)px$/.exec(term);
    if (px) return Number(px[1]);
    throw new Error(`알 수 없는 항: ${term}`);
  });

  return Math.min(...values);
}

describe('홈 히어로 위치 계산', () => {
  it('스테이지 높이 상수는 카드·컨트롤러 여백까지 담는다', () => {
    const rem = 16;
    const expectedCap =
      parseFloat(dashboardCarouselLayout.buriedOffset) * rem +
      parseFloat(dashboardCarouselLayout.cardHeight) +
      parseFloat(dashboardCarouselLayout.safeBottom) * rem +
      parseFloat(dashboardCarouselLayout.controllerClearance) * rem;

    expect(dashboardCarouselLayout.stageHeightCapPx).toBe(expectedCap);
    expect(dashboardCarouselLayout.stageHeight).toBe(
      `min(${dashboardCarouselLayout.stageHeightRatioPercent}%, ${expectedCap}px)`
    );
  });

  it('993px 화면에서 카드 윗변이 실측 위치(482px)로 올라온다', () => {
    // 예전 616px에서는 993px 뷰포트에서 카드 하단 183px(날짜·장소)이 잘렸다. (BUG-04)
    expect(Math.round(getMarqueeCardTop(993))).toBe(482);
  });

  it.each(VIEWPORT_HEIGHTS)(
    '%ipx 화면에서 히어로가 헤더 아래에서 시작한다',
    viewportHeight => {
      const heroTop =
        getHomeHeroBottom(viewportHeight) - HOME_HERO_COLUMN_HEIGHT_PX;

      expect(heroTop).toBeGreaterThan(HEADER_PX);
    }
  );

  it.each([993, 1080, 1200, 1440])(
    '%ipx 화면에서 히어로 아래 끝이 카드 윗변보다 간격만큼 위에 있다',
    viewportHeight => {
      const cardTop = getMarqueeCardTop(viewportHeight);
      const heroBottom = getHomeHeroBottom(viewportHeight);

      expect(cardTop - heroBottom).toBe(HOME_HERO_CARD_GAP_PX);
    }
  );

  it.each(VIEWPORT_HEIGHTS)(
    '%ipx 화면에서 CSS bottom 값이 계산한 위치와 같다',
    viewportHeight => {
      expect(viewportHeight - evalBottomStyle(viewportHeight)).toBeCloseTo(
        getHomeHeroBottom(viewportHeight),
        5
      );
    }
  );

  it('화면이 아주 높아도 카드와 컨트롤 바 사이 간격이 벌어지지 않는다', () => {
    // 스테이지가 944px에서 멈추므로, 그보다 높은 화면에서는 카드가 화면 높이를 그대로 따라 내려간다.
    expect(Math.round(getMarqueeCardTop(1200))).toBe(552);
    expect(Math.round(getMarqueeCardTop(1440))).toBe(792);
    expect(Math.round(getMarqueeCardTop(2000))).toBe(1352);
    expect(HOME_HERO_BOTTOM_MIN_PX).toBe(
      HEADER_PX + 8 + HOME_HERO_COLUMN_HEIGHT_PX
    );
  });
});
