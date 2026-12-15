import { shouldTurnPage, swipeAxis, swipeProgress } from './showcasePageCurl';

describe('템플릿 책장 넘김', () => {
  it('화면 폭 대비 30%부터 넘긴다', () => {
    expect(shouldTurnPage(0.299, 0, 1)).toBe(false);
    expect(shouldTurnPage(0.3, 0, 1)).toBe(true);
  });

  it('10% 이상이며 같은 방향으로 초당 550px을 초과하면 넘긴다', () => {
    expect(shouldTurnPage(0.099, -900, 1)).toBe(false);
    expect(shouldTurnPage(0.1, -550, 1)).toBe(false);
    expect(shouldTurnPage(0.1, -551, 1)).toBe(true);
    expect(shouldTurnPage(0.1, 900, 1)).toBe(false);
    expect(shouldTurnPage(0.1, 900, -1)).toBe(true);
  });

  it('거리와 방향에 따라 진행률이 되감기고 범위를 벗어나지 않는다', () => {
    expect(swipeProgress(-120, 400, 1)).toBe(0.3);
    expect(swipeProgress(-40, 400, 1)).toBe(0.1);
    expect(swipeProgress(50, 400, 1)).toBe(0);
    expect(swipeProgress(500, 400, -1)).toBe(1);
    expect(swipeProgress(100, 0, -1)).toBe(0);
  });

  it('8px 미만이나 애매한 대각선은 기다리고 세로 스크롤은 양보한다', () => {
    expect(swipeAxis(7, 2)).toBeNull();
    expect(swipeAxis(10, 9)).toBeNull();
    expect(swipeAxis(8, 2)).toBe('horizontal');
    expect(swipeAxis(2, 8)).toBe('vertical');
  });
});
