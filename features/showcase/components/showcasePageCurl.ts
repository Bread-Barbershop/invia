export type PageDirection = -1 | 1;

export const PAGE_TURN_THRESHOLD = 0.3;
export const PAGE_FLICK_THRESHOLD = 0.1;
export const PAGE_FLICK_SPEED = 550;

export function swipeProgress(deltaX: number, width: number, direction: PageDirection) {
  return width > 0 ? Math.min(1, Math.max(0, -deltaX * direction / width)) : 0;
}

export function shouldTurnPage(progress: number, velocityX: number, direction: PageDirection) {
  return progress >= PAGE_TURN_THRESHOLD ||
    (progress >= PAGE_FLICK_THRESHOLD && -velocityX * direction > PAGE_FLICK_SPEED);
}

export function swipeAxis(dx: number, dy: number): 'horizontal' | 'vertical' | null {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return null;
  if (Math.abs(dx) > Math.abs(dy) * 1.25) return 'horizontal';
  if (Math.abs(dy) >= Math.abs(dx)) return 'vertical';
  return null;
}

export type CurlQuality = 'high' | 'medium' | 'low';

export function createCurlQuality() {
  return { level: 'high' as CurlQuality, baseline: 1000 / 60, slow: 0, fast: 0 };
}

export function recordCurlFrame(state: ReturnType<typeof createCurlQuality>, interval: number) {
  if (!Number.isFinite(interval) || interval < 4 || interval > 250) {
    state.slow = 0;
    state.fast = 0;
    return;
  }
  // 빠른 실제 프레임 간격을 기준으로 60/90/120Hz를 구분한다.
  state.baseline = Math.min(state.baseline, interval);
  if (interval > Math.max(12, state.baseline * 1.55)) {
    state.fast = 0;
    if (++state.slow >= 3) {
      state.level = state.level === 'high' ? 'medium' : 'low';
      state.slow = 0;
    }
  } else {
    state.slow = 0;
    if (++state.fast >= 45) {
      state.level = state.level === 'low' ? 'medium' : 'high';
      state.fast = 0;
    }
  }
}

type Point = [number, number];
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const pointsPath = (points: Point[]) =>
  'M ' + points.map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2)).join(' L ') + ' Z';

/** 접힌 종이의 경계, 뒷면 및 그림자를 같은 좌표계에서 계산한다. */
export function curlGeometry(
  width: number,
  height: number,
  progress: number,
  direction: PageDirection,
  anchor: number,
  deltaY: number,
  quality: CurlQuality
) {
  const p = clamp(progress, 0, 1);
  const origin = clamp(anchor, 0, 1);
  const envelope = p === 0 || p === 1 ? 0 : Math.sin(Math.PI * p);
  const tilt = width * envelope *
    ((0.5 - origin) * 0.9 + clamp(deltaY / Math.max(height, 1), -0.5, 0.5) * 1.2);
  const curl = Math.min(width * 0.23, width * p * 0.8, width * (1 - p) * 0.85);
  const bend = curl * 0.32;
  const segments = quality === 'high' ? 16 : quality === 'medium' ? 8 : 2;
  const mirror = (x: number) => direction === 1 ? x : width - x;
  const boundary: Point[] = [];
  const back: Point[] = [];
  const shade: Point[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = width * (1 - p) + tilt * (t - 0.5) +
      bend * (4 * t * (1 - t));
    const thickness = curl * (0.72 + 0.28 * (1 - Math.abs(t - origin)));
    boundary.push([mirror(x), t * height]);
    back.push([mirror(x - thickness), t * height]);
    shade.push([mirror(x + thickness * 0.7), t * height]);
  }
  const edge = direction === 1 ? width : 0;
  const reveal = [...boundary, [edge, height] as Point, [edge, 0] as Point];
  const middle = boundary[segments / 2][0];
  const normalY = -tilt / Math.max(height, 1);
  return {
    revealClip: 'polygon(' + reveal.map(([x, y]) => x.toFixed(2) + 'px ' + y.toFixed(2) + 'px').join(', ') + ')',
    foldPath: pointsPath([...boundary, ...back.reverse()]),
    shadowPath: pointsPath([...boundary, ...shade.reverse()]),
    gradient: {
      x1: middle - direction * curl,
      x2: middle,
      y1: height / 2 - normalY * curl,
      y2: height / 2,
      shadowX2: middle + direction * curl * 0.7,
      shadowY2: height / 2 + normalY * curl * 0.7,
    },
  };
}

/** 미지원 브라우저, 권한 거절 등은 페이지 이동에 영향을 주지 않는다. */
export function playPageTurnHaptic(...targets: (Pick<Navigator, 'vibrate'> | undefined)[]) {
  for (const target of new Set(targets)) {
    try {
      if (target?.vibrate?.(10)) return true;
    } catch {
      // iframe 정책 등으로 차단되면 다음 지원 대상만 확인한다.
    }
  }
  return false;
}
