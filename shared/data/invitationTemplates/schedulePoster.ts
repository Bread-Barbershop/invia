import {
  formatPosterExampleDate,
  parseEventDate,
  posterDateRangeDuration,
  type EventDateParts,
} from './posterDate';

type JsonRecord = Record<string, unknown>;

const MONTH_NAMES =
  'january|february|march|april|may|june|july|august|september|october|november|december';

function isRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function collectTextObjects(value: unknown, result: JsonRecord[] = []) {
  if (Array.isArray(value)) {
    value.forEach(item => collectTextObjects(item, result));
    return result;
  }
  if (!isRecord(value)) return result;

  if (typeof value.text === 'string') result.push(value);
  for (const [key, child] of Object.entries(value)) {
    if (key !== 'text') collectTextObjects(child, result);
  }
  return result;
}

function longestLine(text: string) {
  return Math.max(...text.split('\n').map(line => line.length), 0);
}

function adjustRuns(value: unknown, before: string, after: string) {
  if (!Array.isArray(value) || before === after) return value;
  const oldLines = before.split('\n');
  const newLines = after.split('\n');
  if (oldLines.length !== newLines.length) return value;
  const oldStarts: number[] = [];
  const newStarts: number[] = [];
  for (let line = 0; line < oldLines.length; line++) {
    oldStarts[line] = line
      ? oldStarts[line - 1] + oldLines[line - 1].length
      : 0;
    newStarts[line] = line
      ? newStarts[line - 1] + newLines[line - 1].length
      : 0;
  }
  const mapBoundary = (index: number) => {
    const line = oldLines.findIndex(
      (value, i) =>
        index <= oldStarts[i] + value.length || i === oldLines.length - 1
    );
    const oldLine = oldLines[line];
    const newLine = newLines[line];
    const local = Math.max(
      0,
      Math.min(oldLine.length, index - oldStarts[line])
    );
    let prefix = 0;
    while (
      prefix < oldLine.length &&
      prefix < newLine.length &&
      oldLine[prefix] === newLine[prefix]
    )
      prefix++;
    let suffix = 0;
    while (
      suffix < oldLine.length - prefix &&
      suffix < newLine.length - prefix &&
      oldLine[oldLine.length - suffix - 1] ===
        newLine[newLine.length - suffix - 1]
    )
      suffix++;
    const oldEnd = oldLine.length - suffix;
    const newEnd = newLine.length - suffix;
    let mapped: number;
    if (local <= prefix) mapped = local;
    else if (local >= oldEnd) mapped = local + newLine.length - oldLine.length;
    else {
      const oldChangedLength = Math.max(1, oldEnd - prefix);
      const newChangedLength = newEnd - prefix;
      mapped =
        prefix +
        Math.round(((local - prefix) * newChangedLength) / oldChangedLength);
    }
    return newStarts[line] + mapped;
  };
  const styleLength = newLines.reduce(
    (length, line) => length + line.length,
    0
  );

  return value.map(run => {
    if (
      !isRecord(run) ||
      typeof run.start !== 'number' ||
      typeof run.end !== 'number'
    )
      return run;
    const start = Math.max(0, Math.min(styleLength, mapBoundary(run.start)));
    const end = Math.max(start, Math.min(styleLength, mapBoundary(run.end)));
    return { ...run, start, end };
  });
}

function growTextBox(
  object: JsonRecord,
  before: string,
  after: string,
  canvasWidth: number
) {
  const type = String(object.type ?? '').toLowerCase();
  if (type !== 'textbox' || typeof object.width !== 'number') return;
  const previousLength = longestLine(before);
  const nextLength = longestLine(after);
  if (previousLength === 0) return;

  const oldWidth = object.width;
  const scaleX =
    typeof object.scaleX === 'number' && object.scaleX > 0 ? object.scaleX : 1;
  const hasVariableWidthDate = new RegExp(
    `\\b(?:${MONTH_NAMES}|sun|mon|tue|wed|thu|fri|sat|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\\b`,
    'i'
  ).test(`${before} ${after}`);
  const hasDateDigits = /\d/.test(before) && /\d/.test(after);
  const alignment = object.textAlign;
  const origin = object.originX ?? 'left';
  const fractions: Record<string, number> = {
    left: 0,
    center: 0.5,
    right: 1,
  };
  const originFraction = fractions[String(origin)] ?? 0;
  const alignmentFraction = fractions[String(alignment)] ?? 0;
  const isYearOnly =
    /^\s*(?:19|20)\d{2}\s*$/.test(before) &&
    /^\s*(?:19|20)\d{2}\s*$/.test(after);
  const minimumScale = isYearOnly
    ? 1.05
    : hasVariableWidthDate
      ? 1.9
      : hasDateDigits
        ? 1.65
        : 1;
  const desiredWidth =
    oldWidth * Math.max(nextLength / previousLength, minimumScale);
  const desiredGrowth = desiredWidth - oldWidth;
  if (!(desiredGrowth > 0)) return;

  let availableGrowth = desiredGrowth;
  if (typeof object.left === 'number') {
    const oldPhysicalWidth = oldWidth * scaleX;
    const oldBoundsLeft = object.left - originFraction * oldPhysicalWidth;
    const oldBoundsRight = oldBoundsLeft + oldPhysicalWidth;
    const leftMargin = Math.max(0, oldBoundsLeft);
    const rightMargin = Math.max(0, canvasWidth - oldBoundsRight);
    const leftReserve = Math.min(leftMargin, 6);
    const rightReserve = Math.min(rightMargin, 6);
    const leftGrowthLimit =
      alignmentFraction > 0
        ? (leftMargin - leftReserve) / alignmentFraction
        : Number.POSITIVE_INFINITY;
    const rightGrowthLimit =
      alignmentFraction < 1
        ? (rightMargin - rightReserve) / (1 - alignmentFraction)
        : Number.POSITIVE_INFINITY;
    availableGrowth = Math.min(
      desiredGrowth,
      Math.max(0, Math.min(leftGrowthLimit, rightGrowthLimit)) / scaleX
    );
    const shift =
      (originFraction - alignmentFraction) * availableGrowth * scaleX;
    object.left += shift;
  }
  if (!(availableGrowth > 0)) return;
  object.width = oldWidth + availableGrowth;
}

function alignDateBoxWithTime(
  dateObject: JsonRecord,
  textObjects: JsonRecord[]
) {
  if (
    dateObject.originX !== 'center' ||
    dateObject.textAlign !== 'left' ||
    typeof dateObject.left !== 'number' ||
    typeof dateObject.width !== 'number'
  )
    return;
  const dateScale =
    typeof dateObject.scaleX === 'number' && dateObject.scaleX > 0
      ? dateObject.scaleX
      : 1;
  const dateRight = dateObject.left + (dateObject.width * dateScale) / 2;
  const sharesRightEdgeWithTime = textObjects.some(object => {
    if (
      object === dateObject ||
      typeof object.text !== 'string' ||
      !/(?:\d{1,2}:\d{2}|\d{1,2}\s*(?:am|pm)\b)/i.test(object.text) ||
      object.originX !== 'center' ||
      object.textAlign !== 'right' ||
      typeof object.left !== 'number' ||
      typeof object.width !== 'number'
    )
      return false;
    const scale =
      typeof object.scaleX === 'number' && object.scaleX > 0
        ? object.scaleX
        : 1;
    return (
      Math.abs(dateRight - (object.left + (object.width * scale) / 2)) <= 2
    );
  });
  if (sharesRightEdgeWithTime) dateObject.textAlign = 'right';
}

function expandSplitDayBox(object: JsonRecord, canvasWidth: number) {
  if (typeof object.width !== 'number') return;
  const scaleX =
    typeof object.scaleX === 'number' && object.scaleX > 0 ? object.scaleX : 1;
  const width = Math.min(canvasWidth / scaleX, 100);
  const delta = width - object.width;
  if (!(delta > 0)) return;
  const fractions: Record<string, number> = { left: 0, center: 0.5, right: 1 };
  const origin = String(object.originX ?? 'left');
  const alignment = String(object.textAlign ?? 'left');
  const shift =
    ((fractions[origin] ?? 0) - (fractions[alignment] ?? 0)) * delta * scaleX;
  if (typeof object.left === 'number') {
    object.left += shift;
    const physicalWidth = width * scaleX;
    const boundsLeft =
      origin === 'center'
        ? object.left - physicalWidth / 2
        : origin === 'right'
          ? object.left - physicalWidth
          : object.left;
    const boundsRight = boundsLeft + physicalWidth;
    if (boundsLeft < 0) object.left -= boundsLeft;
    else if (boundsRight > canvasWidth)
      object.left += canvasWidth - boundsRight;
  }
  object.width = width;
}

function isSplitMonthYear(text: string) {
  const hasMonthYear = new RegExp(
    `\\b(?:${MONTH_NAMES})\\s+(?:19|20)\\d{2}\\b|\\b(?:19|20)\\d{2}\\s+(?:${MONTH_NAMES})\\b`,
    'i'
  ).test(text);
  const hasDayCue =
    /\b(?:sun|mon|tue|wed|thu|fri|sat|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i.test(
      text
    ) ||
    /[일월화수목금토]요일|\b\d{1,2}:\d{2}\b|\d{1,2}\s*(?:am|pm)\b|오전|오후|낮|저녁/i.test(
      text
    );
  return hasMonthYear && hasDayCue;
}

function setText(
  object: JsonRecord,
  text: string,
  canvasWidth: number,
  reviewField = 'schedule'
) {
  const before = object.text as string;
  if (before === text) return false;
  object.styles = adjustRuns(object.styles, before, text);
  if (
    reviewField === 'day' &&
    /^11$/.test(before.trim()) &&
    /^\d{2}$/.test(text.trim()) &&
    text.trim() !== '11'
  ) {
    const inlineStyles = Array.isArray(object.styles) ? object.styles : [];
    const styledSizes = inlineStyles.flatMap(run =>
      isRecord(run) &&
      isRecord(run.style) &&
      typeof run.style.fontSize === 'number'
        ? [run.style.fontSize]
        : []
    );
    const sourceSize = Math.max(
      typeof object.fontSize === 'number' ? object.fontSize : 0,
      ...styledSizes
    );
    const width = typeof object.width === 'number' ? object.width : 0;
    if (sourceSize > 0 && width > 0 && width < sourceSize * 1.25) {
      const targetSize = Math.max(sourceSize * 0.78, width / 1.6);
      if (styledSizes.length) {
        object.styles = inlineStyles.map(run =>
          isRecord(run) &&
          isRecord(run.style) &&
          typeof run.style.fontSize === 'number'
            ? {
                ...run,
                style: {
                  ...run.style,
                  fontSize: Math.min(run.style.fontSize, targetSize),
                },
              }
            : run
        );
      } else if (typeof object.fontSize === 'number') {
        object.fontSize = Math.min(object.fontSize, targetSize);
      }
    }
    expandSplitDayBox(object, canvasWidth);
  }
  if (reviewField !== 'day') growTextBox(object, before, text, canvasWidth);
  object.text = text;
  if (!object.posterReviewField) object.posterReviewField = reviewField;
  return true;
}

const MONTH_NUMBER: Record<string, number> = Object.fromEntries(
  'january february march april may june july august september october november december'
    .split(' ')
    .map((name, index) => [name, index + 1])
);

function parseSourceEventDate(text: string): Date | null {
  const ymd = /\b(\d{4})\s*\.\s*(\d{1,2})\s*\.\s*(\d{1,2})\b/.exec(text);
  if (ymd) return validDate(Number(ymd[1]), Number(ymd[2]), Number(ymd[3]));
  const slash = /\b(\d{4})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})\b/.exec(text);
  if (slash)
    return validDate(Number(slash[1]), Number(slash[2]), Number(slash[3]));
  const korean = /(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/.exec(text);
  if (korean)
    return validDate(Number(korean[1]), Number(korean[2]), Number(korean[3]));
  const dayFirst = /\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/.exec(text);
  if (dayFirst)
    return validDate(
      Number(dayFirst[3]),
      Number(dayFirst[2]),
      Number(dayFirst[1])
    );
  const english = new RegExp(
    `\\b(${MONTH_NAMES})\\s+(\\d{1,2}),?\\s+(\\d{4})\\b`,
    'i'
  ).exec(text);
  if (english)
    return validDate(
      Number(english[3]),
      MONTH_NUMBER[english[1].toLowerCase()],
      Number(english[2])
    );
  const ordinal = new RegExp(
    `\\b(\\d{1,2})(?:st|nd|rd|th)\\s+(${MONTH_NAMES})\\s+(\\d{4})\\b`,
    'i'
  ).exec(text);
  if (ordinal)
    return validDate(
      Number(ordinal[3]),
      MONTH_NUMBER[ordinal[2].toLowerCase()],
      Number(ordinal[1])
    );
  return null;
}

function validDate(year: number, month: number, day: number) {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? date
    : null;
}

function parseRsvpDate(text: string, sourceEventDate: Date) {
  const numeric = /\b(\d{1,2})\.\s?(\d{1,2})\b/.exec(text);
  const korean = /(\d{1,2})월\s*(\d{1,2})일(?=\s*까지\s*회신)/.exec(text);
  const match = numeric ?? korean;
  if (!match) return null;
  const month = Number(match[1]);
  const day = Number(match[2]);
  let date = validDate(sourceEventDate.getUTCFullYear(), month, day);
  if (!date) return null;
  if (date.getTime() > sourceEventDate.getTime())
    date = validDate(sourceEventDate.getUTCFullYear() - 1, month, day);
  return date;
}

function formatRsvpDate(text: string, targetDate: Date) {
  const month = targetDate.getUTCMonth() + 1;
  const day = targetDate.getUTCDate();
  const numeric = /(\d{1,2})(\.\s?)(\d{1,2})(?!\d)/;
  if (numeric.test(text))
    return text.replace(
      numeric,
      (_match, m: string, sep: string, d: string) =>
        `${m.length > 1 ? String(month).padStart(2, '0') : month}${sep}${d.length > 1 ? String(day).padStart(2, '0') : day}`
    );
  return text.replace(
    /(\d{1,2})(월\s*)(\d{1,2})(일(?=\s*까지\s*회신))/,
    (_match, m: string, sep: string, d: string, suffix: string) =>
      `${m.length > 1 ? String(month).padStart(2, '0') : month}${sep}${d.length > 1 ? String(day).padStart(2, '0') : day}${suffix}`
  );
}

function scheduleRsvp(
  object: JsonRecord,
  sourceEventDate: Date | null,
  eventDate: string,
  canvasWidth: number
) {
  if (!sourceEventDate || typeof object.text !== 'string') return;
  if (!/\brsvp\b|까지\s*회신/i.test(object.text)) return;
  const sourceDeadline = parseRsvpDate(object.text, sourceEventDate);
  if (!sourceDeadline) return;
  const targetEventDate = parseEventDate(eventDate);
  if (!targetEventDate) return;
  const offset = Math.round(
    (sourceDeadline.getTime() - sourceEventDate.getTime()) / 86_400_000
  );
  const targetDeadline = new Date(
    Date.UTC(
      targetEventDate.year,
      targetEventDate.month - 1,
      targetEventDate.day + offset
    )
  );
  setText(
    object,
    formatRsvpDate(object.text, targetDeadline),
    canvasWidth,
    'schedule'
  );
}

function formatRangeWeekdayList(
  text: string,
  eventDate: EventDateParts,
  duration: number | null
) {
  if (duration === null || duration > 13) return null;
  const tokenPattern = /[일월화수목금토](?=\s*(?:·|\d|$))/g;
  const tokens = [...text.matchAll(tokenPattern)];
  if (tokens.length !== duration + 1) return null;
  let dayOffset = 0;
  return text.replace(tokenPattern, () => {
    const value = new Date(
      Date.UTC(eventDate.year, eventDate.month - 1, eventDate.day + dayOffset++)
    );
    return '일월화수목금토'[value.getUTCDay()];
  });
}

/**
 * Clone a Fabric poster and replace sample event dates with the current event
 * date. The transformation uses text, so it also works after Fabric IDs renew.
 */
export function schedulePoster(
  poster: Record<string, unknown>,
  eventDate: string
): Record<string, unknown> {
  const date = parseEventDate(eventDate);
  if (!date) throw new RangeError(`Invalid ISO date: ${eventDate}`);

  const scheduled = JSON.parse(JSON.stringify(poster)) as Record<
    string,
    unknown
  >;
  const objects = collectTextObjects(scheduled.objects);
  const canvasWidth =
    typeof scheduled.width === 'number' && scheduled.width > 0
      ? scheduled.width
      : 375;
  const dayObjects = objects.filter(object => {
    if (typeof object.text !== 'string' || !/^\s*\d{1,2}\s*$/.test(object.text))
      return false;
    const day = Number(object.text.trim());
    return day >= 1 && day <= 31;
  });

  const splitDayDates = objects.filter(
    object => typeof object.text === 'string' && isSplitMonthYear(object.text)
  );
  const splitDayAssignments =
    splitDayDates.length > 0 && dayObjects.length === 1 ? [dayObjects[0]] : [];
  const sourceEventDate = objects
    .map(object => (typeof object.text === 'string' ? object.text : ''))
    .filter(text => text && !/\brsvp\b|까지\s*회신/i.test(text))
    .map(parseSourceEventDate)
    .find((candidate): candidate is Date => Boolean(candidate)) ?? null;
  const rangeDuration = objects
    .map(object =>
      typeof object.text === 'string'
        ? posterDateRangeDuration(object.text)
        : null
    )
    .find((duration): duration is number => duration !== null) ?? null;

  for (const object of objects) {
    if (typeof object.text !== 'string') continue;
    if (/\brsvp\b|까지\s*회신/i.test(object.text)) {
      scheduleRsvp(object, sourceEventDate, eventDate, canvasWidth);
      continue;
    }
    const formatted = formatPosterExampleDate(object.text, date);
    if (formatted !== null) {
      const next = formatted.replace(/[ \t]+$/gm, '');
      if (next !== object.text) alignDateBoxWithTime(object, objects);
      setText(object, next, canvasWidth);
    }
  }
  for (const object of splitDayAssignments)
    setText(object, String(date.day), canvasWidth, 'day');
  for (const object of objects) {
    if (typeof object.text !== 'string') continue;
    const next = formatRangeWeekdayList(object.text, date, rangeDuration);
    if (next && next !== object.text) setText(object, next, canvasWidth);
  }
  return scheduled;
}
