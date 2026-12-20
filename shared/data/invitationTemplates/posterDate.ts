const MONTH_NAMES = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];
const WEEKDAY_KO = [
  '일요일',
  '월요일',
  '화요일',
  '수요일',
  '목요일',
  '금요일',
  '토요일',
];
const WEEKDAY_EN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const WEEKDAY_EN_FULL = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

export interface EventDateParts {
  year: number;
  month: number;
  day: number;
  weekday: number;
}

export function parseEventDate(value: string): EventDateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  if (
    date.getUTCFullYear() !== Number(y) ||
    date.getUTCMonth() !== Number(m) - 1 ||
    date.getUTCDate() !== Number(d)
  )
    return null;
  return {
    year: Number(y),
    month: Number(m),
    day: Number(d),
    weekday: date.getUTCDay(),
  };
}

const pad2 = (value: number) => String(value).padStart(2, '0');

function ordinal(day: number) {
  const suffix =
    day % 100 >= 11 && day % 100 <= 13
      ? 'th'
      : day % 10 === 1
        ? 'st'
        : day % 10 === 2
          ? 'nd'
          : day % 10 === 3
            ? 'rd'
            : 'th';
  return `${day}${suffix}`;
}

function matchCase(sample: string, value: string) {
  if (sample === sample.toUpperCase()) return value.toUpperCase();
  if (sample[0] === sample[0]?.toUpperCase())
    return value[0].toUpperCase() + value.slice(1);
  return value;
}

function replaceWeekday(text: string, date: EventDateParts) {
  return text
    .replace(new RegExp(WEEKDAY_KO.join('|')), WEEKDAY_KO[date.weekday])
    .replace(/\(([일월화수목금토])\)/, `(${WEEKDAY_KO[date.weekday][0]})`)
    .replace(
      new RegExp(`\\b(?:${WEEKDAY_EN_FULL.join('|')})\\b`, 'i'),
      sample => matchCase(sample, WEEKDAY_EN_FULL[date.weekday])
    )
    .replace(/\b(?:sun|mon|tue|wed|thu|fri|sat)\b/i, sample =>
      matchCase(sample, WEEKDAY_EN[date.weekday])
    );
}

/** Keeps the sample's date notation and line breaks while replacing its date. */
export function formatExampleDate(
  text: string,
  date: EventDateParts
): string | null {
  // RSVP cutoffs and opening periods are independent of the main event date.
  if (/rsvp|까지\s*회신/i.test(text)) return null;
  if (/[\u2014\u2013]/.test(text)) return null;
  const keepPad = (sample: string, value: number) =>
    sample.length > 1 ? pad2(value) : String(value);
  const monthName = MONTH_NAMES[date.month - 1];
  const patterns: [RegExp, (match: string) => string][] = [
    [
      /\b\d{4}[-/]\d{1,2}[-/]\d{1,2}\b/,
      match => [date.year, pad2(date.month), pad2(date.day)].join(match[4]),
    ],
    // 17.03.2026 (DD.MM.YYYY)
    [
      /\b\d{1,2}\.\d{1,2}\.\d{4}\b/,
      () => `${pad2(date.day)}.${pad2(date.month)}.${date.year}`,
    ],
    // 2027.02.27 / 2027. 05. 16
    [
      /\b\d{4}\.\s?\d{1,2}\.\s?\d{1,2}\b/,
      match => {
        const [, m, d] = match.split(/\.\s?/);
        return [date.year, keepPad(m, date.month), keepPad(d, date.day)].join(
          match.includes('. ') ? '. ' : '.'
        );
      },
    ],
    // 2027 / 05 / 22
    [
      /\b\d{4}\s\/\s\d{1,2}\s\/\s\d{1,2}\b/,
      () => `${date.year} / ${pad2(date.month)} / ${pad2(date.day)}`,
    ],
    // 2027년 5월 8일
    [
      /\d{4}년\s\d{1,2}월\s\d{1,2}일/,
      () => `${date.year}년 ${date.month}월 ${date.day}일`,
    ],
    // 8TH AUGUST 2026
    [
      new RegExp(
        `\\b\\d{1,2}(?:st|nd|rd|th)\\s+(?:${MONTH_NAMES.join('|')})\\s+\\d{4}\\b`,
        'i'
      ),
      match => {
        const sample = match.split(/\s+/)[1];
        return `${matchCase(sample, ordinal(date.day))} ${matchCase(sample, monthName)} ${date.year}`;
      },
    ],
    // august 11, 2026 / august 11 2026
    [
      new RegExp(
        `\\b(?:${MONTH_NAMES.join('|')})\\s+\\d{1,2},?\\s+\\d{4}\\b`,
        'i'
      ),
      match => {
        const month = match.match(/^[a-z]+/i)?.[0] ?? match;
        const separator = match.match(/^[a-z]+(\s+)(?=\d)/i)?.[1] ?? ' ';
        const dateSeparator = match.includes(',') ? ',' : '';
        const afterDay = match.match(/\d{1,2}(,?)(\s+)/)?.[2] ?? ' ';
        return `${matchCase(month, monthName)}${separator}${date.day}${dateSeparator}${afterDay}${date.year}`;
      },
    ],
    // august 2026 / 2026 august. Keep original line breaks in split examples.
    [
      new RegExp(`\\b(?:${MONTH_NAMES.join('|')})\\s+\\d{4}\\b`, 'i'),
      match => {
        const month = match.match(/^[a-z]+/i)?.[0] ?? match;
        const separator = match.match(/^[a-z]+(\s+)(?=\d)/i)?.[1] ?? ' ';
        return `${matchCase(month, monthName)}${separator}${date.year}`;
      },
    ],
    [
      new RegExp(`\\b\\d{4}\\s+(?:${MONTH_NAMES.join('|')})\\b`, 'i'),
      match => {
        const month = match.match(/[a-z]+$/i)?.[0] ?? match;
        const separator = match.match(/\d{4}(\s+)(?=[a-z])/i)?.[1] ?? ' ';
        return `${date.year}${separator}${matchCase(month, monthName)}`;
      },
    ],
    // 3월 13일 (yearless Korean month/day)
    [/\d{1,2}월\s\d{1,2}일/, () => `${date.month}월 ${date.day}일`],
    // august 11 / december 31 (yearless English month/day)
    [
      new RegExp(
        `\\b(?:${MONTH_NAMES.join('|')})\\s+\\d{1,2}\\b(?!\\s*,?\\s*\\d{4})`,
        'i'
      ),
      match => {
        const month = match.match(/^[a-z]+/i)?.[0] ?? match;
        const separator = match.match(/^[a-z]+(\s+)(?=\d)/i)?.[1] ?? ' ';
        return `${matchCase(month, monthName)}${separator}${date.day}`;
      },
    ],
    // 8/11, 07 / 17 (yearless month/day)
    [
      /\b\d{1,2}(\s\/\s|\/)\d{1,2}\b/,
      match => {
        const [m, d] = match.split(/\s*\/\s*/);
        const sep = match.includes(' / ') ? ' / ' : '/';
        return `${keepPad(m, date.month)}${sep}${keepPad(d, date.day)}`;
      },
    ],
    // 8.11, 12. 05 (yearless month.day)
    [
      /\b\d{1,2}\.\s?\d{1,2}\b(?!\.\d)/,
      match => {
        const [m, d] = match.split(/\.\s?/);
        const sep = match.includes('. ') ? '. ' : '.';
        return `${keepPad(m, date.month)}${sep}${keepPad(d, date.day)}`;
      },
    ],
  ];
  for (const [pattern, format] of patterns) {
    const matches = text.match(new RegExp(pattern.source, pattern.flags + 'g'));
    if (!matches) continue;
    if (matches.length !== 1) return null;
    return replaceWeekday(text.replace(pattern, format(matches[0])), date);
  }

  // A one-line year-only poster date, such as ``2026`` or ``winter kitchens · 2026``.
  const years = text.match(/\b(?:19|20)\d{2}\b/g);
  if (years?.length === 1)
    return text.replace(/\b(?:19|20)\d{2}\b/, String(date.year));

  // Weekday and time samples can be separate from the poster's date layer.
  if (/(?:낮|오전|오후|\d{1,2}:\d{2}|\d{1,2}\s*(?:am|pm)\b)/i.test(text))
    return replaceWeekday(text, date);
  return null;
}

/** Date substitutions for unedited sample poster JSON, including relative ranges and RSVP cutoffs. */
export function formatPosterExampleDate(
  text: string,
  date: EventDateParts
): string | null {
  if (/\brsvp\b|까지\s*회신/i.test(text)) return null;
  const range = formatExampleDateRange(text, date);
  if (range !== null) return range;
  if (
    /\bbye,?\s+(?:19|20)\d{2}\s*[\u2014\u2013]\s*see you at midnight\b/i.test(
      text
    )
  )
    return text.replace(/\bbye,?\s+(?:19|20)\d{2}/i, match =>
      match.replace(/(?:19|20)\d{2}/, String(date.year))
    );
  if (/^\s*midnight\s*[·.]\s*champagne\s*[·.]\s*(?:19|20)\d{2}\s*$/i.test(text))
    return text.replace(/(?:19|20)\d{2}/, String(date.year + 1));
  const formatted = formatExampleDate(text, date);
  if (formatted !== null) return formatted;
  if (/[\u2014\u2013~]/.test(text)) return null;

  const weekdayTitle =
    /[일월화수목금토]요일|\b(?:sun|mon|tue|wed|thu|fri|sat|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i.test(
      text
    );
  const koreanMonthTitle = /\d{1,2}월/.test(text);
  if (!weekdayTitle && !koreanMonthTitle) return null;
  let next = text;
  if (koreanMonthTitle) next = next.replace(/\d{1,2}월/g, `${date.month}월`);
  if (date.day !== 1) next = next.replace(/첫\s+(?=[일월화수목금토]요일)/g, '');
  return replaceWeekday(next, date);
}

function dateRangeParts(value: string) {
  const matches = [
    ...value.matchAll(/(?:(\d{4})(\s*\.\s*|\s+))?(\d{1,2})(\.\s?)(\d{1,2})\b/g),
  ];
  if (matches.length < 2) return null;
  const [start, end] = matches;
  if (
    !/[\u2014\u2013~]/.test(
      value.slice(start.index! + start[0].length, end.index!)
    )
  )
    return null;
  return { start, end };
}

export function formatExampleDateRange(
  text: string,
  date: EventDateParts
): string | null {
  const parts = dateRangeParts(text);
  if (!parts) return null;
  const { start, end } = parts;
  const startYear = Number(start[1] ?? date.year);
  const startMonth = Number(start[3]);
  const startDay = Number(start[5]);
  let endYear = Number(end[1] ?? startYear);
  const endMonth = Number(end[3]);
  const endDay = Number(end[5]);
  if (
    !end[1] &&
    (endMonth < startMonth || (endMonth === startMonth && endDay < startDay))
  )
    endYear++;
  const startOriginal = new Date(Date.UTC(startYear, startMonth - 1, startDay));
  const endOriginal = new Date(Date.UTC(endYear, endMonth - 1, endDay));
  const duration = Math.round(
    (endOriginal.getTime() - startOriginal.getTime()) / 86_400_000
  );
  if (duration < 0 || duration > 366) return null;

  const startTarget = new Date(Date.UTC(date.year, date.month - 1, date.day));
  const endTarget = new Date(startTarget);
  endTarget.setUTCDate(endTarget.getUTCDate() + duration);
  const formatToken = (match: RegExpMatchArray, target: Date) => {
    const [, year, yearSeparator, month, daySeparator, day] = match;
    const keep = (sample: string, value: number) =>
      sample.length > 1 ? pad2(value) : String(value);
    return `${year ? `${target.getUTCFullYear()}${yearSeparator}` : ''}${keep(month, target.getUTCMonth() + 1)}${daySeparator}${keep(day, target.getUTCDate())}`;
  };

  const withDates = text.replace(start[0], formatToken(start, startTarget));
  const endStart = end.index! + (withDates.length - text.length);
  const withEnd =
    withDates.slice(0, endStart) +
    formatToken(end, endTarget) +
    withDates.slice(endStart + end[0].length);
  const startHasWeekday =
    /\b(?:sun|mon|tue|wed|thu|fri|sat|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b|[일월화수목금토]요일/i.test(
      text.slice(start.index! + start[0].length, end.index!)
    );
  const endHasWeekday =
    /\b(?:sun|mon|tue|wed|thu|fri|sat|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b|[일월화수목금토]요일/i.test(
      text.slice(end.index! + end[0].length)
    );
  const startDate = {
    year: startTarget.getUTCFullYear(),
    month: startTarget.getUTCMonth() + 1,
    day: startTarget.getUTCDate(),
    weekday: startTarget.getUTCDay(),
  };
  const endDate = {
    year: endTarget.getUTCFullYear(),
    month: endTarget.getUTCMonth() + 1,
    day: endTarget.getUTCDate(),
    weekday: endTarget.getUTCDay(),
  };
  let result = withEnd;
  if (startHasWeekday) {
    const weekday = text.slice(start.index! + start[0].length, end.index!);
    const updated = replaceWeekday(weekday, startDate);
    result = result.replace(weekday, updated);
  }
  if (endHasWeekday) {
    const weekday = text.slice(end.index! + end[0].length);
    const updated = replaceWeekday(weekday, endDate);
    if (updated !== weekday) result = result.replace(weekday, updated);
  }
  return result;
}

export function posterDateRangeDuration(text: string): number | null {
  const parts = dateRangeParts(text);
  if (!parts) return null;
  const { start, end } = parts;
  const startYear = Number(start[1] ?? 2000);
  const startMonth = Number(start[3]);
  const startDay = Number(start[5]);
  let endYear = Number(end[1] ?? startYear);
  const endMonth = Number(end[3]);
  const endDay = Number(end[5]);
  if (
    !end[1] &&
    (endMonth < startMonth || (endMonth === startMonth && endDay < startDay))
  )
    endYear++;
  const startOriginal = new Date(Date.UTC(startYear, startMonth - 1, startDay));
  const endOriginal = new Date(Date.UTC(endYear, endMonth - 1, endDay));
  const duration = Math.round(
    (endOriginal.getTime() - startOriginal.getTime()) / 86_400_000
  );
  return duration >= 0 && duration <= 366 ? duration : null;
}

export function formatExampleDateForIso(
  text: string,
  isoDate: string
): string | null {
  const date = parseEventDate(isoDate);
  return date ? formatExampleDate(text, date) : null;
}
