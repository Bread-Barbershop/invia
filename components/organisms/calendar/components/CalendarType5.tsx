import { Fragment } from 'react/jsx-runtime';

import { cn } from '@/shared/utils/cn';

import { CalendarTemplateProps } from '../types/calendar';
import { getMonthGridLabel } from '../utils/utils';

export function CalendarType5({
  currentYear,
  currentMonth,
  calendarDays,
  headerDays,
  monthText,
  targetLabel,
  timeLabel,
  accentColor,
  monthGridLabel,
}: CalendarTemplateProps) {
  const gridLabel =
    monthGridLabel ?? getMonthGridLabel(currentYear, currentMonth);
  return (
    <div className="w-full flex flex-col font-lineseed gap-1">
      <div className="flex flex-col items-center">
        <div className="flex-center h-11">
          <span className="text-[color:var(--calendar-text,#1f2937)] mb-1">
            {currentYear}
          </span>
        </div>
        <div className="flex-center h-17">
          <h3
            data-calendar-month
            className="text-[44px] font-bold text-[color:var(--calendar-text,#1f2937)] tracking-wider leading-none"
          >
            {monthText}
          </h3>
        </div>
      </div>

      <div
        role="group"
        aria-label={gridLabel}
        className="w-full flex flex-col gap-1"
      >
        {calendarDays.map((dayObj, idx) => {
          const isTarget = dayObj.isTargetDate;
          return (
            <Fragment key={dayObj.num + '-' + idx}>
              <div
                key={idx}
                aria-hidden="true"
                className={cn(
                  'w-full min-h-11 shrink-0 flex items-center justify-between text-[color:var(--calendar-text,#1f2937)]',
                  isTarget && 'text-text-wedding'
                )}
                style={isTarget ? { color: accentColor } : undefined}
              >
                <div className="flex items-center gap-3">
                  <span
                    data-calendar-list-weekday
                    className="w-10 text-sm font-bold"
                  >
                    {headerDays[dayObj.originalDate.getDay()]}
                  </span>

                  <span
                    data-calendar-list-day
                    className="w-14 justify-center text-[44px] font-bold text-center leading-none pt-2.5"
                  >
                    {dayObj.num}
                  </span>
                </div>
                {isTarget && (
                  <div className="flex min-w-0 flex-col flex-1 items-center justify-center gap-0.5 py-1 text-sm font-bold leading-tight">
                    <span>{targetLabel}</span>
                    <span>{timeLabel}</span>
                  </div>
                )}
              </div>
              {idx !== calendarDays.length - 1 && (
                <hr className="w-full border-[color:var(--calendar-divider,#EAEAEA)]" />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
