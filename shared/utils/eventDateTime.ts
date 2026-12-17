import { isValidDateTimeLocal, parseStrictDate } from './dateValidation';
import { isJsonRecord } from './json';

/** Saved invitations can contain either a 24-hour time or a Korean/English period. */
export function parseCalendarClock(time?: string) {
  const match = time
    ?.trim()
    .match(
      /^(?:(오전|오후|am|pm)\s*)?(\d{1,2}):(\d{2})(?:\s*(오전|오후|am|pm))?$/i
    );
  if (!match) return null;
  const [, prefix, rawHour, rawMinute, suffix] = match;
  const period = (prefix || suffix)?.toLowerCase();
  const hour = Number(rawHour);
  const minute = Number(rawMinute);
  const validHour = period ? hour >= 1 && hour <= 12 : hour <= 23;
  if ((prefix && suffix) || !validHour || minute > 59) return null;
  const isPM = period === '오후' || period === 'pm';
  return { hour: period ? (hour % 12) + (isPM ? 12 : 0) : hour, minute };
}

export function getCalendarEventDateTime(date: unknown, time: unknown): string {
  if (typeof date !== 'string' || !parseStrictDate(date)) return '';
  const clock = parseCalendarClock(typeof time === 'string' ? time : undefined);
  if (!clock) return date;
  return (
    date +
    'T' +
    String(clock.hour).padStart(2, '0') +
    ':' +
    String(clock.minute).padStart(2, '0')
  );
}

// 이전 버전은 시간이 비어 있으면 유효한 날짜도 draft에만 저장했다.
export function getCountdownEventDateTime(props: {
  eventDateTime?: unknown;
  eventDateTimeDraft?: unknown;
}) {
  const { eventDateTime: value, eventDateTimeDraft: draft } = props;
  if (
    typeof value === 'string' &&
    (isValidDateTimeLocal(value) || parseStrictDate(value))
  ) {
    return value;
  }
  return isJsonRecord(draft) &&
    typeof draft.date === 'string' &&
    parseStrictDate(draft.date)
    ? draft.date
    : '';
}
