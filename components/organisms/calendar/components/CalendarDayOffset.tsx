import { useSyncExternalStore } from 'react';

import {
  DAY_MS,
  parseSeoulDateTimeToTimestamp,
  startOfSeoulDay,
} from '@/shared/utils/dateValidation';

function subscribeToMidnight(notify: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function schedule() {
    const now = Date.now();
    timer = setTimeout(
      () => {
        notify();
        schedule();
      },
      startOfSeoulDay(now) + DAY_MS - now
    );
  }
  schedule();
  return () => clearTimeout(timer);
}

function subscribeToNothing() {
  return () => {};
}

const getToday = () => startOfSeoulDay(Date.now());
const getServerDay = () => null;

export function useCalendarDayOffset(date: string, enabled = true) {
  const today = useSyncExternalStore(
    enabled ? subscribeToMidnight : subscribeToNothing,
    enabled ? getToday : getServerDay,
    getServerDay
  );
  const target = parseSeoulDateTimeToTimestamp(`${date}T00:00`);
  if (today === null || target === null) return null;
  return (target - today) / DAY_MS;
}

export function CalendarDayOffset({
  days,
  eventName,
  language,
  expanded = false,
}: {
  days: number;
  eventName: string;
  language: 'ko' | 'en';
  expanded?: boolean;
}) {
  if (days < 0) return null;
  if (days === 0) return <span>D-Day</span>;
  if (!expanded) return <span>D−{days}</span>;
  if (language === 'en') {
    return (
      <span>
        {Math.abs(days)} {Math.abs(days) === 1 ? 'day' : 'days'} until the{' '}
        {eventName.toLowerCase()}
      </span>
    );
  }
  return <span>{`${eventName}까지 ${days}일`}</span>;
}
