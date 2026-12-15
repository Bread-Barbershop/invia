'use client';

import { useEffect } from 'react';

import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';
import { parseStrictDate } from '@/shared/utils/dateValidation';

import { parseCalendarClock } from '../calendar/utils/utils';
import { LeftEditorWrapper } from '../wrapper/LeftEditorWrapper';

import { CountdownDateTimeFields } from './CountdownDateTimeFields';

import type { CountdownDateTimeDraft } from './Countdown.schema';

function pad(value: number) {
  return String(value).padStart(2, '0');
}

/**
 * 일정(달력) 블록의 date·time 을 D-Day 의 `YYYY-MM-DDTHH:MM` 으로 바꾼다.
 * 시각이 없으면 날짜만(`YYYY-MM-DD`) 돌려준다. 날짜가 없으면 null.
 */
export function getCalendarEventDateTime(date?: string, time?: string) {
  const parts = date ? parseStrictDate(date) : null;
  if (!parts) return null;
  const clock = parseCalendarClock(time);
  if (!clock) return `${date}`;
  return `${date}T${pad(clock.hour)}:${pad(clock.minute)}`;
}

function draftFromEventDateTime(value: string): CountdownDateTimeDraft | null {
  const [date, time] = value.split('T');
  if (!time) {
    return { date: date ?? '', period: '', hour: '', minute: '' };
  }
  const [hour, minute] = time.split(':');
  return {
    date: date ?? '',
    period: Number(hour) < 12 ? '오전' : '오후',
    hour: String(Number(hour) % 12 || 12),
    minute: minute ?? '',
  };
}

function formatDateTime(value: string) {
  const [date, time] = value.split('T');
  if (!time) return date;
  const [hour, minute] = time.split(':').map(Number);
  return `${date} ${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}:${pad(minute)}`;
}

export function CountdownBlock({
  blockInfo,
  id,
}: {
  blockInfo: EditorBlock<'countdown'>;
  id: string;
}) {
  const updateBlock = useEditorStore(state => state.updateBlock);
  const calendarEventDateTime = useEditorStore(state => {
    const calendar = state.block.find(block => block.component === 'calendar') as
      | EditorBlock<'calendar'>
      | undefined;
    return getCalendarEventDateTime(calendar?.props.date, calendar?.props.time);
  });
  const { title, onDayMessage, afterMessage, eventDateTime, eventDateTimeDraft } =
    blockInfo.props;
  const hasUserInput =
    Boolean(eventDateTime) || Boolean(eventDateTimeDraft?.date);

  // 달력에 예식 일시가 있으면 D-Day 기본값으로 제안한다.
  // 사용자가 이미 입력한 값(또는 날짜라도 입력한 상태)은 덮어쓰지 않는다.
  useEffect(() => {
    if (hasUserInput || !calendarEventDateTime) return;
    updateBlock<'countdown'>(id, {
      eventDateTime: calendarEventDateTime,
      eventDateTimeDraft: draftFromEventDateTime(calendarEventDateTime),
    });
  }, [calendarEventDateTime, hasUserInput, id, updateBlock]);

  const differsFromCalendar =
    Boolean(eventDateTime) &&
    Boolean(calendarEventDateTime) &&
    eventDateTime !== calendarEventDateTime;

  const fields = [
    { name: 'title', label: '제목', value: title, max: 40 },
    { name: 'onDayMessage', label: '행사 당일 문구', value: onDayMessage, max: 100 },
    { name: 'afterMessage', label: '행사 종료 후 문구', value: afterMessage, max: 100 },
  ] as const;

  return (
    <LeftEditorWrapper ariaLabel="D-Day" className="gap-3">
      <NavigationBar>D-Day 편집</NavigationBar>
      <div className="flex w-full min-w-0 flex-col gap-4 py-2">
        <CountdownDateTimeFields
          key={id}
          value={eventDateTime}
          draft={eventDateTimeDraft}
          onChange={props => updateBlock<'countdown'>(id, props)}
        />
        {differsFromCalendar && (
          <p className="text-xs text-status-error" role="status">
            달력의 예식 일시({formatDateTime(calendarEventDateTime as string)})와
            D-Day 일시가 다릅니다.
          </p>
        )}
        {fields.map(field => (
          <div className="flex w-full min-w-0 flex-col gap-1" key={field.name}>
            <label htmlFor={`countdown-${field.name}-${id}`} className="text-sm text-text-primary">{field.label}</label>
            <input
              id={`countdown-${field.name}-${id}`}
              value={field.value}
              maxLength={field.max}
              onChange={event => updateBlock(id, { [field.name]: event.currentTarget.value })}
              className="h-10 w-full min-w-0 rounded-md border border-border-divider px-3 text-sm text-text-primary outline-none focus:border-primary"
            />
          </div>
        ))}
        <p className="text-xs text-text-secondary">설정한 날짜를 기준으로 날짜 이전에는 카운트다운, 행사 당일에는 축하 문구, 다음 날부터는 감사 문구를 표시합니다.</p>
      </div>
    </LeftEditorWrapper>
  );
}
