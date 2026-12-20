import { parseSeoulDateTimeToTimestamp } from '@/shared/utils/dateValidation';
import {
  getCountdownFromTarget,
  type CountdownStatus,
  type CountdownTime,
} from '@/shared/utils/ddayCountdown';

export type { CountdownStatus, CountdownTime };

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * KST 일시(`YYYY-MM-DDTHH:MM`)를 타임스탬프로 바꾼다.
 * 시각 없이 날짜만(`YYYY-MM-DD`) 들어오면 그날 00:00 KST로 읽는다.
 */
export function parseSeoulDateTime(input: string): number | null {
  if (DATE_ONLY_PATTERN.test(input)) {
    return parseSeoulDateTimeToTimestamp(`${input}T00:00`);
  }
  return parseSeoulDateTimeToTimestamp(input);
}

/** 입력값이 시각까지 담고 있는지. */
export function hasEventTime(input: string) {
  return !DATE_ONLY_PATTERN.test(input);
}

export function getCountdownTime(input: string, now: number): CountdownTime {
  // 남은 날짜 계산은 shared/utils/ddayCountdown 한 곳에서만 한다.
  return getCountdownFromTarget(parseSeoulDateTime(input), now, {
    timeKnown: hasEventTime(input),
  });
}
