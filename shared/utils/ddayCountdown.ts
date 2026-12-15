import { DAY_MS, startOfSeoulDay } from './dateValidation';

/**
 * D-Day 카운트다운 계산 규칙 (단일 기준)
 *
 * 같은 초대장이 화면마다 다른 "남은 날짜"를 보여 주지 않도록, 남은 날짜 계산은
 * 이 파일 한 곳에서만 한다. 편집기의 D-Day 블록, 일정(달력) 블록의 DAYS 세그먼트,
 * 일정 블록 문구의 `(D-Day)` 치환이 모두 이 함수를 쓴다.
 *
 * - 상태: `unset`(일시 없음) → `before`(예식일 이전) → `today`(예식일 당일, 시각 전후 무관)
 *   → `after`(예식일 다음 날부터)
 * - DAYS: 예식일까지 남은 **달력일 수**. 한국 시간 자정 경계로 센다
 *   (2026-12-17 예식이면 2026-12-16 15:00에도 1일). 예식 시각이 지금 시각보다
 *   이르더라도 하루가 남아 있으면 1일이다.
 * - HOUR/MIN/SEC: 예식 시각까지 남은 **하루 이내 시계 시간**(0~23시).
 *   남은 시간을 24시간으로 나눈 나머지를 시·분·초로 쪼갠 값이라,
 *   "DAYS 1 / HOUR 20"은 "달력으로 하루 남았고, 예식 시각까지 20시간"을 뜻한다.
 * - 1초 갱신 주기는 표시 계층(`DDayCountdown`, `CountdownPreview`)이 맡고,
 *   여기서는 순수 계산만 한다.
 *
 * 시각이 없는 날짜만 입력된 경우(`timeKnown: false`)에는 시각을 지어내지 않고
 * DAYS만 의미 있는 값으로 돌려준다(시·분·초는 0).
 */

/** 특정 시각이 속한 날의 시작(자정)을 돌려주는 함수. KST는 `startOfSeoulDay`, 기기 시간대는 `startOfLocalDay`. */
export type StartOfDay = (timestamp: number) => number;

export type CountdownStatus = 'unset' | 'before' | 'today' | 'after';

export interface CountdownTime {
  status: CountdownStatus;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** 예식 시각까지 입력되어 있는지. 날짜만 입력된 경우 false. */
  timeKnown: boolean;
}

const EMPTY_PARTS = { days: 0, hours: 0, minutes: 0, seconds: 0 };
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR;

/** 기기 시간대 기준 그날 자정. (KST 고정이 아닌 달력 템플릿이 쓴다.) */
export function startOfLocalDay(timestamp: number) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

/** 같은 프레임의 자정끼리 뺀 달력일 차이. */
export function getDayDifference(
  targetTimestamp: number,
  nowTimestamp: number,
  startOfDay: StartOfDay = startOfSeoulDay
) {
  return Math.round((startOfDay(targetTimestamp) - startOfDay(nowTimestamp)) / DAY_MS);
}

export function getCountdownFromTarget(
  targetTimestamp: number | null,
  now: number,
  {
    startOfDay = startOfSeoulDay,
    timeKnown = true,
  }: { startOfDay?: StartOfDay; timeKnown?: boolean } = {}
): CountdownTime {
  if (targetTimestamp === null || !Number.isFinite(now)) {
    return { status: 'unset', timeKnown, ...EMPTY_PARTS };
  }

  const targetDayStart = startOfDay(targetTimestamp);
  if (now >= targetDayStart + DAY_MS) {
    return { status: 'after', timeKnown, ...EMPTY_PARTS };
  }
  if (now >= targetDayStart) {
    return { status: 'today', timeKnown, ...EMPTY_PARTS };
  }

  const secondsLeft = Math.max(0, Math.ceil((targetTimestamp - now) / 1000));
  return {
    status: 'before',
    timeKnown,
    days: Math.max(0, getDayDifference(targetTimestamp, now, startOfDay)),
    hours: Math.floor((secondsLeft % SECONDS_PER_DAY) / SECONDS_PER_HOUR),
    minutes: Math.floor((secondsLeft % SECONDS_PER_HOUR) / 60),
    seconds: secondsLeft % 60,
  };
}
