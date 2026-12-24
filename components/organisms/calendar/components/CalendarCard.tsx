import {
  FlowerMark,
  HeartMark,
  Meadow,
  NightSky,
  PostageStamp,
} from '@/components/atoms/paper-ornament/PaperOrnament';
import {
  calendarCardNames,
  type CalendarCardType,
} from '@/shared/data/template/componentTemplate';

import { MONTH_NAMES_EN } from '../constants/calendar';
import { getFormattedTimeStr, parseCalendarClock } from '../utils/utils';

import styles from './calendarCard.module.css';
import { CalendarDayOffset, useCalendarDayOffset } from './CalendarDayOffset';
import { CalendarMonthGrid } from './CalendarMonthGrid';

import type { CalendarDayInfo } from '../types/calendar';
import type { ReactNode } from 'react';

const koreanMonths = [
  '일월',
  '이월',
  '삼월',
  '사월',
  '오월',
  '유월',
  '칠월',
  '팔월',
  '구월',
  '시월',
  '십일월',
  '십이월',
];
/** 선택한 날짜 숫자 뒤에 놓는 그림 */
const DATE_MARKS: Partial<Record<CalendarCardType, ReactNode>> = {
  calendarType11: <HeartMark />,
  calendarType13: <FlowerMark />,
};
const pad = (n: number) => String(n).padStart(2, '0');

interface Props {
  template: CalendarCardType;
  calendarDays: CalendarDayInfo[];
  headerDays: string[];
  date: string;
  time?: string;
  language: 'ko' | 'en';
  isWedding: boolean;
  showStringDate: boolean;
  showDday: boolean;
  monthGridLabel?: string;
}

export function CalendarCard({
  template,
  calendarDays,
  headerDays,
  date,
  time,
  language,
  isWedding,
  showStringDate,
  showDday,
  monthGridLabel,
}: Props) {
  const offsetDays = useCalendarDayOffset(date, showDday);
  const showOffset = showDday && offsetDays !== null && offsetDays >= 0;
  const selected = calendarDays.find(day => day.isTargetDate);
  if (!selected) return null;
  const target = selected.originalDate;
  const year = target.getFullYear();
  const month = target.getMonth() + 1;
  const day = selected.num;
  const englishMonth = MONTH_NAMES_EN[month - 1];
  const weekday = target.toLocaleDateString('en-US', { weekday: 'long' });
  const clock = parseCalendarClock(time);
  const digits = clock && `${clock.hour % 12 || 12}:${pad(clock.minute)}`;
  const period = clock && (clock.hour < 12 ? 'AM' : 'PM');
  const englishTime = digits ? `${digits} ${period}` : '';
  const koreanDateTime = getFormattedTimeStr(
    target.getDay(),
    clock ? `${clock.hour}:${pad(clock.minute)}` : undefined
  );
  const isKorean = language === 'ko';
  const event = isWedding ? 'Wedding' : 'Event';
  const eventName = isKorean ? (isWedding ? '예식' : '행사') : event;
  const dayName = isKorean ? `${eventName}일` : `${event} day`;
  const monthLabel = isKorean
    ? `${year}년 ${month}월`
    : `${englishMonth} ${year}`;
  const when = isKorean
    ? koreanDateTime
    : [weekday, englishTime].filter(Boolean).join(' · ');
  const gridLabel = monthGridLabel ?? monthLabel;
  const grid = (
    <CalendarMonthGrid
      days={calendarDays}
      headings={headerDays}
      label={gridLabel}
      selectedLabel={dayName}
      mark={DATE_MARKS[template]}
    />
  );
  const offset = showOffset && (
    <CalendarDayOffset
      days={offsetDays}
      eventName={eventName}
      language={language}
      expanded={template === 'calendarType9'}
    />
  );
  const dateTitle = isKorean ? `${month}월 ${day}일` : `${englishMonth} ${day}`;
  const monthTitle = isKorean ? `${month}월` : englishMonth;
  const moodFooter = (showStringDate || showOffset) && (
    <footer className={styles.moodFooter}>
      {showStringDate && (
        <span>
          {dateTitle} {when}
        </span>
      )}
      {offset}
    </footer>
  );
  let content;
  switch (template) {
    case 'calendarType6':
      content = (
        <>
          <header className={styles.rule}>
            <span lang="en">{event.toUpperCase()} DAY</span>
            <span>{isKorean ? '일정' : 'Schedule'}</span>
          </header>
          {showStringDate && (
            <div className={styles.dateLines}>
              {isKorean && (
                <p>
                  {year} · {month} · {day} · {koreanDateTime}
                </p>
              )}
              <p lang="en">
                {weekday}, {englishMonth} {day}, {year}
                {digits && ` · ${englishTime}`}
              </p>
            </div>
          )}
          <h3 className={styles.signature} lang="en">
            {englishMonth}
          </h3>
          {grid}
          {showOffset && (
            <footer>
              {offset}
              <span aria-hidden="true"> ♥</span>
            </footer>
          )}
        </>
      );
      break;
    case 'calendarType7': {
      const seal = isWedding ? '혼례' : '행사';
      content = (
        <>
          <header className={styles.bookHeader}>
            <span>{isKorean ? `${seal} 일시` : `${event} date`}</span>
            <span>{year}</span>
          </header>
          <div className={styles.bookTitle}>
            <h3>{isKorean ? koreanMonths[month - 1] : englishMonth}</h3>
            <span className={styles.seal} aria-hidden="true">
              {seal}
            </span>
          </div>
          {grid}
          {(showStringDate || showOffset) && (
            <footer>
              {showStringDate && (
                <span>
                  {isKorean
                    ? `${day}일 ${when}`
                    : `${englishMonth} ${day} · ${when}`}
                </span>
              )}
              {offset}
            </footer>
          )}
        </>
      );
      break;
    }
    case 'calendarType8': {
      const rangeDate = (d: Date) =>
        isKorean
          ? `${d.getMonth() + 1}월 ${d.getDate()}일`
          : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      content = (
        <>
          <header className={styles.ticketHeader}>
            <span lang="en">{event} invitation</span>
            <span>{year}</span>
          </header>
          {showStringDate && (
            <div className={styles.ticketTop}>
              <h3>
                {pad(month)} / {pad(day)}
                <small lang="en">{weekday}</small>
              </h3>
              {clock && (
                <div className={styles.stub}>
                  <small>{period}</small>
                  <strong>{digits}</strong>
                  <span>{isKorean ? `${eventName} 시작` : 'Start time'}</span>
                </div>
              )}
            </div>
          )}
          <ol className={styles.week} aria-label={gridLabel}>
            {calendarDays.map(({ num, originalDate, isTargetDate }, i) => (
              <li
                key={originalDate.getTime()}
                className={isTargetDate ? styles.selected : undefined}
              >
                <small>{headerDays[i]}</small>
                <span>{num}</span>
                {isTargetDate && <span className="sr-only">{dayName}</span>}
              </li>
            ))}
          </ol>
          <footer>
            <span>
              {rangeDate(calendarDays[0].originalDate)} –{' '}
              {rangeDate(calendarDays[6].originalDate)}
            </span>
            {offset}
          </footer>
        </>
      );
      break;
    }
    case 'calendarType9':
      content = (
        <>
          <header className={styles.largeHeader}>
            <small>
              {year} {eventName}
            </small>
            <h3>
              {showStringDate
                ? isKorean
                  ? `${month}월 ${day}일`
                  : `${englishMonth} ${day}`
                : isKorean
                  ? `${month}월`
                  : englishMonth}
            </h3>
            {showStringDate && <p>{when}</p>}
          </header>
          {grid}
          {showOffset && <footer>{offset}</footer>}
        </>
      );
      break;
    case 'calendarType10':
      content = (
        <>
          <NightSky className={styles.sky} />
          <header className={styles.nightHeader}>
            <h3 lang="en">{englishMonth}</h3>
            <span>{year}</span>
          </header>
          {grid}
          {moodFooter}
        </>
      );
      break;
    case 'calendarType11':
      content = (
        <>
          <header className={styles.letterHeader}>
            <div>
              <small>{isKorean ? `${year}년` : year}</small>
              <h3>{showStringDate ? dateTitle : monthTitle}</h3>
              {showStringDate && <p>{when}</p>}
            </div>
            <PostageStamp className={styles.stamp} />
          </header>
          {grid}
          {showOffset && <footer>{offset}</footer>}
        </>
      );
      break;
    case 'calendarType12':
      content = (
        <>
          <header className={styles.sunsetHeader}>
            <span lang="en">
              {englishMonth} {year}
            </span>
            <h3>{showStringDate ? `${month}.${pad(day)}` : pad(month)}</h3>
            {showStringDate && <p>{when}</p>}
          </header>
          <div className={styles.haze}>{grid}</div>
          {showOffset && <footer>{offset}</footer>}
        </>
      );
      break;
    case 'calendarType13':
      content = (
        <>
          <header className={styles.meadowHeader}>
            <h3 lang="en">{englishMonth}</h3>
            <span>{year}</span>
          </header>
          {grid}
          {moodFooter}
          <Meadow className={styles.meadow} />
        </>
      );
      break;
  }
  return (
    <article
      className={`${styles.card} ${styles[template]}`}
      aria-label={calendarCardNames[template]}
    >
      {content}
    </article>
  );
}
