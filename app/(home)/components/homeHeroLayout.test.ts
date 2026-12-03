import { dashboardCarouselLayout } from '@/app/dashboard/components/carousel/carouselLayout';

import {
  HOME_HERO_BOTTOM_STYLE,
  HOME_HERO_CARD_GAP_PX,
  getHomeHeroBottom,
  getMarqueeCardTop,
} from './homeHeroLayout';

/** 1920px 설계 너비에서 실측한 히어로 컬럼 높이 (패널 304 + 간격 40 + CTA 53) */
const HERO_HEIGHT_PX = 397;
/** DashboardShell 헤더 높이 */
const HEADER_PX = 56;

/** `calc(75dvh - 352px)` 형태의 bottom 값을 뷰포트 높이 기준 y 좌표로 바꾼다. */
function bottomStyleToY(viewportHeight: number): number {
  const match = /^calc\((\d+(?:\.\d+)?)dvh - (\d+)px\)$/.exec(
    HOME_HERO_BOTTOM_STYLE
  );
  if (!match)
    throw new Error(`예상하지 못한 bottom 값: ${HOME_HERO_BOTTOM_STYLE}`);
  const [, ratio, offset] = match;
  return (
    viewportHeight - viewportHeight * (Number(ratio) / 100) + Number(offset)
  );
}

describe('홈 히어로 위치 계산', () => {
  it('993px 화면에서 카드 윗변이 실측 위치(616px)와 같다', () => {
    expect(Math.round(getMarqueeCardTop(993))).toBe(616);
  });

  it.each([720, 800, 900, 993, 1080, 1200, 1440])(
    '%ipx 화면에서 히어로 아래 끝이 카드 윗변보다 정확히 간격만큼 위에 있다',
    viewportHeight => {
      const cardTop = getMarqueeCardTop(viewportHeight);
      const heroBottom = getHomeHeroBottom(viewportHeight);

      expect(cardTop - heroBottom).toBe(HOME_HERO_CARD_GAP_PX);
      expect(heroBottom).toBeLessThan(cardTop);
    }
  );

  it.each([720, 800, 900, 993, 1080, 1200, 1440])(
    '%ipx 화면에서 CSS bottom 값이 계산한 위치와 같다',
    viewportHeight => {
      expect(bottomStyleToY(viewportHeight)).toBe(
        getHomeHeroBottom(viewportHeight)
      );
    }
  );

  it.each([700, 800, 900, 1080])(
    '%ipx 화면에서도 히어로가 헤더 아래에서 시작한다',
    viewportHeight => {
      const heroTop = getHomeHeroBottom(viewportHeight) - HERO_HEIGHT_PX;

      expect(heroTop).toBeGreaterThan(HEADER_PX);
    }
  );

  it('캐러셀 레이아웃 상수를 그대로 따라간다', () => {
    expect(dashboardCarouselLayout.buriedOffset).toBe('21rem');
    expect(dashboardCarouselLayout.stageHeight).toBe('75%');
    expect(HOME_HERO_BOTTOM_STYLE).toBe('calc(75dvh - 352px)');
  });
});
