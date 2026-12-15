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
