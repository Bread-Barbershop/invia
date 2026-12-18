import { DAY_MS, startOfSeoulDay } from './dateValidation';

// 별도 D-Day 블록의 문구는 한국 시간 자정에 바뀌고 달력 타이머는 행사 시각까지 흐른다.
export type CountdownStatus = 'unset' | 'before' | 'today' | 'after';

export interface CountdownTime {
  status: CountdownStatus;
  /** 한국 시간 기준의 날짜 차이. (D-Day) 문구와 날짜만 있는 블록에서 사용한다. */
  calendarDays: number;
  /** 시각까지 주어진 경우 실제 남은 시간 중 24시간 단위의 일수. */
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** 예식 시각까지 입력되어 있는지. 날짜만 입력된 경우 false. */
  timeKnown: boolean;
}

const EMPTY_PARTS = {
  calendarDays: 0,
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
};
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR;

function getDayDifference(targetTimestamp: number, now: number) {
  return (startOfSeoulDay(targetTimestamp) - startOfSeoulDay(now)) / DAY_MS;
}

export function getCountdownFromTarget(
  targetTimestamp: number | null,
  now: number,
  { timeKnown = true }: { timeKnown?: boolean } = {}
): CountdownTime {
  if (
    targetTimestamp === null ||
    !Number.isFinite(targetTimestamp) ||
    !Number.isFinite(now)
  ) {
    return { status: 'unset', timeKnown, ...EMPTY_PARTS };
  }

  const calendarDays = getDayDifference(targetTimestamp, now);
  if (calendarDays < 0) {
    return { status: 'after', timeKnown, ...EMPTY_PARTS };
  }
  const secondsLeft = timeKnown
    ? Math.max(0, Math.ceil((targetTimestamp - now) / 1000))
    : 0;
  return {
    status: calendarDays === 0 ? 'today' : 'before',
    timeKnown,
    calendarDays,
    days: timeKnown ? Math.floor(secondsLeft / SECONDS_PER_DAY) : calendarDays,
    hours: Math.floor((secondsLeft % SECONDS_PER_DAY) / SECONDS_PER_HOUR),
    minutes: Math.floor((secondsLeft % SECONDS_PER_HOUR) / 60),
    seconds: secondsLeft % 60,
  };
}
