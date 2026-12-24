import styles from './calendarCard.module.css';

import type { CalendarDayInfo } from '../types/calendar';
import type { ReactNode } from 'react';

export function CalendarMonthGrid({
  days,
  headings,
  label,
  selectedLabel,
  mark,
}: {
  days: CalendarDayInfo[];
  headings: string[];
  label: string;
  selectedLabel: string;
  /** 선택한 날짜 숫자 뒤에 놓는 장식 */
  mark?: ReactNode;
}) {
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    const week = days.slice(i, i + 7);
    if (week.some(day => day.isCurrentMonth)) weeks.push(week);
  }
  return (
    <table className={styles.monthGrid} aria-label={label}>
      <thead>
        <tr>
          {headings.map(day => (
            <th key={day} scope="col">
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map(week => (
          <tr key={week[0].originalDate.getTime()}>
            {week.map(day => (
              <td key={day.num}>
                {day.isCurrentMonth && (
                  <span
                    className={day.isTargetDate ? styles.selected : undefined}
                  >
                    {day.isTargetDate && mark}
                    {day.num}
                    {day.isTargetDate && (
                      <span className="sr-only"> {selectedLabel}</span>
                    )}
                  </span>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
