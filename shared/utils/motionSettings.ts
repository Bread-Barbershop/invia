// CSS의 --duration-fade와 같은 길이로 재생한 뒤 닫힌 요소를 제거한다.
export const REVEAL_DURATION_MS = 500;
export const REVEAL_DURATION_SECONDS = REVEAL_DURATION_MS / 1000;

// AnimatePresence의 wait 모드는 퇴장과 진입을 순서대로 실행한다.
export const PANEL_PHASE_SECONDS = REVEAL_DURATION_SECONDS / 2;

export const MOTION_EASINGS = {
  linear: 'linear',
  natural: 'cubic-bezier(0.4, 0, 0.2, 1)',
  soft: 'ease-in-out',
} as const;

export type MotionEasing = keyof typeof MOTION_EASINGS;

export const MOTION_EASING_OPTIONS = [
  { value: 'linear', label: '일정하게' },
  { value: 'natural', label: '자연스럽게' },
  { value: 'soft', label: '아주 부드럽게' },
] as const;

export function resolveMotionEasing(value: unknown): MotionEasing {
  return (
    MOTION_EASING_OPTIONS.find(option => option.value === value)?.value ??
    'natural'
  );
}

export function boundedMotionNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number
) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}
