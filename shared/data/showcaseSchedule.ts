import {
  DAY_MS,
  getTodayKstDateString,
  parseStrictDate,
} from '@/shared/utils/dateValidation';

import type { ShowcaseInvitation } from './showcaseInvitations';

const KOREAN_WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

function parseIsoDate(isoDate: string): Date {
  const parts = parseStrictDate(isoDate);
  if (!parts) throw new RangeError(`Invalid ISO date: ${isoDate}`);
  const date = new Date(0);
  date.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

function formatIsoDate(date: Date): string {
  return [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()]
    .map((part, index) => String(part).padStart(index === 0 ? 4 : 2, '0'))
    .join('-');
}

/** Returns the KST calendar day 30 days after `now`, without relying on host TZ. */
export function showcaseEventDate(now: Date = new Date()): string {
  return getTodayKstDateString(now.getTime() + 30 * DAY_MS);
}

/** Adds calendar days to a YYYY-MM-DD date using UTC arithmetic. */
export function addDays(isoDate: string, days: number): string {
  if (!Number.isInteger(days)) throw new RangeError('days must be an integer');
  const date = parseIsoDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return formatIsoDate(date);
}

function getDateParts(isoDate: string) {
  const date = parseIsoDate(isoDate);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    weekday: KOREAN_WEEKDAYS[date.getUTCDay()],
  };
}

function daysBetween(from: string, to: string): number {
  return Math.round(
    (parseIsoDate(to).getTime() - parseIsoDate(from).getTime()) / DAY_MS
  );
}

function previousCalendarYear(isoDate: string): string {
  const parts = parseStrictDate(isoDate);
  if (!parts) throw new RangeError(`Invalid ISO date: ${isoDate}`);
  const day = parts.month === 2 && parts.day === 29 ? 28 : parts.day;
  const date = new Date(0);
  date.setUTCFullYear(parts.year - 1, parts.month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return formatIsoDate(date);
}

/**
 * Resolve only explicit date tokens in sample copy. This keeps real birthdays,
 * historic references, account numbers, addresses, and image paths untouched.
 *
 * Supported tokens include event-day formats/offsets and
 * {{birthdayDate:month}} for the explicitly referenced sample child's birth month.
 */
function resolveDateTokens(
  value: string,
  eventDate: string,
  birthdayDate?: string
): string {
  const withEventDate = value.replace(
    /\{\{eventDate([+-]\d+)?(?::(weekday|iso|long|year))?\}\}/g,
    (_token, offset: string | undefined, format: string | undefined) => {
      const isoDate = offset
        ? addDays(eventDate, Number(offset))
        : eventDate;
      const parts = getDateParts(isoDate);
      if (format === 'iso') return isoDate;
      if (format === 'long')
        return `${parts.year}. ${String(parts.month).padStart(2, '0')}. ${String(parts.day).padStart(2, '0')}`;
      if (format === 'year') return String(parts.year);
      if (format === 'weekday')
        return `${parts.month}월 ${parts.day}일 ${parts.weekday}요일`;
      return `${parts.month}월 ${parts.day}일`;
    }
  );
  return withEventDate.replace(/\{\{birthdayDate:month\}\}/g, () => {
    if (!birthdayDate)
      throw new RangeError('birthdayDate token requires a child birthday');
    return `${getDateParts(birthdayDate).month}월`;
  });
}

function resolveTokens<T>(
  value: T,
  eventDate: string,
  birthdayDate?: string
): T {
  if (typeof value === 'string')
    return resolveDateTokens(value, eventDate, birthdayDate) as T;
  if (Array.isArray(value))
    return value.map(item => resolveTokens(item, eventDate, birthdayDate)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        resolveTokens(item, eventDate, birthdayDate),
      ])
    ) as T;
  }
  return value;
}

function scheduledChildBirthday(
  design: ShowcaseInvitation,
  eventDate: string
): string | undefined {
  const child = design.sections.find(
    section => section.component === 'myChild' && !!section.birthday
  );
  if (!child || child.component !== 'myChild') return undefined;

  const originalBirthday = child.birthday.replaceAll('.', '-');
  const ageInDays = daysBetween(originalBirthday, design.date);
  // First birthday samples keep a calendar-year age. A hundred-day party
  // keeps its shorter, meaningful age interval.
  return ageInDays >= 300
    ? previousCalendarYear(eventDate)
    : addDays(originalBirthday, daysBetween(design.date, eventDate));
}

/**
 * Clone and schedule one showcase design. Date tokens in its copy are resolved
 * against the scheduled event date, leaving the stored collection unchanged.
 */
export function scheduleShowcase(
  design: ShowcaseInvitation,
  eventDate: string
): ShowcaseInvitation {
  parseIsoDate(eventDate);
  const childBirthday = scheduledChildBirthday(design, eventDate);
  const scheduled = resolveTokens(design, eventDate, childBirthday);
  return {
    ...scheduled,
    date: eventDate,
    sections: scheduled.sections.map(section => {
      if (section.component === 'countdown') {
        const time = section.eventDateTime?.match(/T(.*)$/)?.[1] ?? design.time;
        return { ...section, eventDateTime: `${eventDate}T${time}` };
      }
      if (section.component === 'myChild' && section.birthday) {
        return {
          ...section,
          birthday: childBirthday?.replaceAll('-', '.') ?? section.birthday,
        };
      }
      return section;
    }),
  };
}
