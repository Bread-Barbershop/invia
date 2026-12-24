import { useEffect, useMemo, useState } from 'react';

import { PreviewBody } from '@/components/atoms/preview-body/PreviewBody';
import {
  DAY_MS,
  parseSeoulDateTimeToTimestamp,
  startOfSeoulDay,
} from '@/shared/utils/dateValidation';
import { getCountdownFromTarget } from '@/shared/utils/ddayCountdown';

import { parseCalendarClock } from '../utils/utils';

interface Props {
  date: string;
  messageHtml: string;
  showCountdown: boolean;
  isDefaultMessage: boolean;
  todayMessage?: string;
  afterMessage?: string;
  time?: string;
}

const MS_PER_SECOND = 1000;
const summaryClassName =
  'text-[color:var(--calendar-muted-text,#8e8e8e)] text-sm tracking-tight w-full text-center';

function getTargetTime(date: string, time?: string) {
  const midnight = parseSeoulDateTimeToTimestamp(`${date}T00:00`);
  if (midnight === null) return undefined;
  const { hour, minute } = parseCalendarClock(time) ?? { hour: 12, minute: 0 };
  return midnight + (hour * 60 + minute) * 60_000;
}

export function DDayCountdown({
  date,
  time,
  messageHtml,
  showCountdown,
  isDefaultMessage,
  todayMessage = '기다려온 오늘이 왔어요',
  afterMessage = '함께해 주셔서 감사합니다',
}: Props) {
  const targetTime = useMemo(() => getTargetTime(date, time), [date, time]);
  const [clock, setClock] = useState<{ now: number; target: number }>();
  const hasDdayToken = messageHtml.includes('(D-Day)');
  const needsClock = showCountdown || hasDdayToken;

  useEffect(() => {
    if (!needsClock || targetTime === undefined) return;

    const nextDay = startOfSeoulDay(targetTime) + DAY_MS;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const now = Date.now();
      setClock({ now, target: targetTime });
      if (now >= nextDay) return;

      // 시작 후에는 초 단위 갱신을 멈추고, 다음 날 한국 시간 자정에 카운트다운을 숨긴다.
      const untilMidnight = startOfSeoulDay(now) + DAY_MS - now;
      const delay =
        showCountdown && now < targetTime
          ? Math.min(MS_PER_SECOND, targetTime - now, untilMidnight)
          : untilMidnight;
      timer = setTimeout(tick, delay);
    };

    // Read the client clock after hydration so the initial markup stays stable.
    timer = setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, [targetTime, needsClock, showCountdown]);

  const hasText = Boolean(
    messageHtml.replace(/<[^>]*>|&(?:nbsp|#160|#xa0);/gi, '').trim()
  );
  if (!needsClock) return hasText ? <PreviewBody html={messageHtml} /> : null;

  if (!clock || clock.target !== targetTime) return null;

  const countdown = getCountdownFromTarget(clock.target, clock.now);
  const isToday = countdown.status === 'today';
  const isPast = countdown.status === 'after';
  // 남은 날짜를 세는 문구는 전날까지만 보여 주고, 그 뒤에는 당일 문구와 감사 문구로 바꾼다.
  const showMessage =
    hasText &&
    (countdown.status === 'before' || (!isDefaultMessage && !hasDdayToken));
  let replacementMessage: string | undefined;
  if (hasDdayToken && isPast) replacementMessage = afterMessage;
  // 카운트다운을 켰으면 당일 문구는 타이머와 함께 위에서 보여 준다.
  if (hasDdayToken && isToday && !showCountdown)
    replacementMessage = todayMessage;
  const segments = [
    ['DAYS', countdown.days],
    ['HOUR', countdown.hours],
    ['MIN', countdown.minutes],
    ['SEC', countdown.seconds],
  ] as const;
  const accessibleSummary = `디데이 남은 시간: ${countdown.days}일 ${countdown.hours}시간 ${countdown.minutes}분`;

  return (
    <>
      {showCountdown && !isPast && (
        <div
          role="group"
          aria-label="디데이 카운트다운"
          className="@container w-full bg-transparent border-t border-[color:var(--calendar-divider,var(--color-border-divider))] py-6 flex flex-col items-center justify-center gap-4 text-center text-xs font-bold"
        >
          {isToday && <p className={summaryClassName}>{todayMessage}</p>}
          {clock.now < clock.target && (
            <>
              {/* 1초마다 바뀌는 숫자는 화면 낭독기 값 노드에서 한 번만 읽히도록
                  시각 숫자는 aria-hidden, 같은 값을 문장 하나로 대신 읽어 준다.
                  초 단위 갱신을 계속 읽어 주지 않도록 aria-live 는 쓰지 않는다. */}
              <p className="sr-only">{accessibleSummary}</p>
              <div
                aria-hidden="true"
                className="grid w-full max-w-80 grid-cols-2 gap-y-3 @min-[14em]:grid-cols-4 text-center text-[color:var(--calendar-muted-text,#8e8e8e)]"
              >
                {segments.map(([label, value]) => (
                  <div key={label} className="flex flex-col gap-1 items-center">
                    <span className="text-xs font-serif tracking-wider">
                      {label}
                    </span>
                    <span className="text-base font-serif">
                      {String(value).padStart(2, '0')}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      {replacementMessage && (
        <PreviewBody
          html={`<p style="text-align: center;">${replacementMessage}</p>`}
        />
      )}
      {showMessage && (
        <PreviewBody
          html={messageHtml.replace(
            /\(D-Day\)/g,
            String(countdown.calendarDays)
          )}
        />
      )}
    </>
  );
}
