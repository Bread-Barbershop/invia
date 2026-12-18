import {
  createCurlQuality,
  curlGeometry,
  playPageTurnHaptic,
  recordCurlFrame,
  shouldTurnPage,
  swipeAxis,
  swipeProgress,
} from './showcasePageCurl';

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

describe('대각선 종이 곡률과 렌더링 품질', () => {
  it('같은 진행률에서도 터치 높이 및 수직 이동에 따라 접힘이 달라진다', () => {
    const center = curlGeometry(400, 800, 0.4, 1, 0.5, 0, 'high');
    const corner = curlGeometry(400, 800, 0.4, 1, 0.1, 60, 'high');
    expect(center.foldPath).not.toBe(corner.foldPath);
    expect(center.revealClip).not.toBe(corner.revealClip);
  });

  it('이전 페이지의 곡률은 다음 페이지와 좌우 대칭이다', () => {
    const next = curlGeometry(400, 800, 0.4, 1, 0.1, 60, 'high');
    const previous = curlGeometry(400, 800, 0.4, -1, 0.1, 60, 'high');
    expect(next.gradient.x2 + previous.gradient.x2).toBeCloseTo(400);
    expect(next.gradient.x1 + previous.gradient.x1).toBeCloseTo(400);
  });

  it('완료 및 복귀 시 종이 폭과 기울기가 사라진다', () => {
    for (const p of [0, 1]) {
      const g = curlGeometry(400, 800, p, 1, 0.1, 200, 'high');
      expect(g.gradient.x1).toBe(g.gradient.x2);
      expect(g.gradient.x2).toBe(400 * (1 - p));
    }
  });

  it('낮은 품질에서도 대각선 방향은 유지하면서 경계 점 수를 줄인다', () => {
    const high = curlGeometry(400, 800, 0.4, 1, 0.1, 60, 'high');
    const low = curlGeometry(400, 800, 0.4, 1, 0.1, 60, 'low');
    expect(low.foldPath.length).toBeLessThan(high.foldPath.length);
    expect(low.gradient).toEqual(high.gradient);
  });

  it('지속적으로 느린 프레임에서 단계적으로 낮추고 안정되면 회복한다', () => {
    const state = createCurlQuality();
    for (let i = 0; i < 3; i++) recordCurlFrame(state, 35);
    expect(state.level).toBe('medium');
    for (let i = 0; i < 3; i++) recordCurlFrame(state, 35);
    expect(state.level).toBe('low');
    for (let i = 0; i < 45; i++) recordCurlFrame(state, 16.7);
    expect(state.level).toBe('medium');
    for (let i = 0; i < 45; i++) recordCurlFrame(state, 16.7);
    expect(state.level).toBe('high');
  });

  it('120Hz 프레임 간격을 기준으로 삼고 탭 중단 시간을 무시한다', () => {
    const state = createCurlQuality();
    recordCurlFrame(state, 8.33);
    recordCurlFrame(state, 5000);
    expect(state.level).toBe('high');
    for (let i = 0; i < 3; i++) recordCurlFrame(state, 16.7);
    expect(state.level).toBe('medium');
  });
});

describe('페이지 전환 햅틱', () => {
  it('지원하는 첫 번째 대상에 10ms 진동을 한 번만 요청한다', () => {
    const vibrate = jest.fn(() => true);
    const fallback = jest.fn(() => true);
    expect(playPageTurnHaptic({ vibrate }, { vibrate: fallback })).toBe(true);
    expect(vibrate).toHaveBeenCalledTimes(1);
    expect(vibrate).toHaveBeenCalledWith(10);
    expect(fallback).not.toHaveBeenCalled();
  });

  it('미지원 및 차단된 환경에서도 예외 없이 이동할 수 있다', () => {
    expect(playPageTurnHaptic(undefined, { vibrate: jest.fn(() => false) })).toBe(false);
    const vibrate = jest.fn(() => { throw new Error('blocked'); });
    const fallback = jest.fn(() => true);
    expect(playPageTurnHaptic({ vibrate }, { vibrate: fallback })).toBe(true);
    expect(fallback).toHaveBeenCalledWith(10);
  });
});
