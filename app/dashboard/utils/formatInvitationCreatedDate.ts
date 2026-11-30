import { parseStrictDate } from '@/shared/utils/dateValidation';

const seoulDate = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'long',
  timeZone: 'Asia/Seoul',
});
const seoulTime = new Intl.DateTimeFormat('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Seoul',
});
const createdTimePattern =
  /^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/i;

export function formatInvitationCreatedDate(createdTime?: string) {
  if (!createdTime || !createdTimePattern.test(createdTime)) return undefined;
  if (!parseStrictDate(createdTime.slice(0, 10))) return undefined;

  const timestamp = Date.parse(createdTime);
  if (!Number.isFinite(timestamp)) return undefined;

  const date = seoulDate.format(timestamp);
  if (createdTime.length === 10) return `${date} 생성`;

  const parts = seoulTime.formatToParts(timestamp);
  const hour = Number(parts.find(part => part.type === 'hour')?.value);
  const minute = parts.find(part => part.type === 'minute')?.value;
  return `${date} ${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}:${minute} 생성`;
}
