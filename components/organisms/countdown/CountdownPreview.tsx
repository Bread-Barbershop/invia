'use client';

import { useEffect, useState } from 'react';

import { MiddlePreviewWrapper } from '@/components/organisms/wrapper/MiddlePreviewWrapper';
import type { EditorBlock } from '@/shared/types/block';
import { getCountdownEventDateTime } from '@/shared/utils/eventDateTime';

import { getCountdownTime } from './countdownTime';

import type { HTMLAttributes } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  blockInfo: EditorBlock<'countdown'>;
  isGuestPage?: boolean;
  titleClassName?: string;
}

const UNITS = [
  { key: 'days', label: 'DAYS' },
  { key: 'hours', label: 'HOURS' },
  { key: 'minutes', label: 'MIN' },
  { key: 'seconds', label: 'SEC' },
] as const;

export function CountdownPreview({
  blockInfo,
  className = '',
  titleClassName,
  isGuestPage = false,
  ...rest
}: Props) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setNow(Date.now());
    const initial = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, []);

  const { title, onDayMessage, afterMessage } = blockInfo.props;
  // 시간 없이 날짜만 입력한 경우에도 상태를 숨기지 않고 D-day(남은 일수)를 보여 준다.
  const targetDateTime = getCountdownEventDateTime(blockInfo.props);
  const remaining = getCountdownTime(targetDateTime, now ?? Number.NaN);
  const values = {
    days: remaining.days,
    hours: remaining.hours,
    minutes: remaining.minutes,
    seconds: remaining.seconds,
  };
  const units = remaining.timeKnown ? UNITS.slice(0, 4) : UNITS.slice(0, 1);
  const message =
    remaining.status === 'today'
      ? onDayMessage || '오늘은 특별한 날입니다!'
      : afterMessage || '함께해 주셔서 감사합니다.';
  // 초 단위 갱신을 화면 낭독기가 계속 읽지 않도록 aria-live 는 쓰지 않고,
  // 숫자 그리드는 aria-hidden 으로 두고 같은 값을 문장 하나로 읽어 준다.
  const accessibleSummary = remaining.timeKnown
    ? `행사까지 남은 시간: ${remaining.days}일 ${remaining.hours}시간 ${remaining.minutes}분`
    : `행사까지 남은 날짜: ${remaining.days}일`;

  return (
    <MiddlePreviewWrapper
      className={className}
      titleClassName={titleClassName}
      mainTitle={title}
      mainTitleDefault="우리의 특별한 날"
      {...rest}
    >
      {remaining.status === 'unset' ? (
        !isGuestPage && (
          <p className="text-xs text-text-tertiary [[data-invitation-dark]_&]:text-white/70">
            행사 날짜를 입력하면 카운트다운이 표시됩니다.
          </p>
        )
      ) : remaining.status === 'before' ? (
        <div
          role="timer"
          aria-label="행사까지 남은 시간"
          className="@container w-full text-xs"
        >
          <p className="sr-only">{accessibleSummary}</p>
          <div
            aria-hidden="true"
            className={`grid w-full gap-2 px-1 ${units.length === 1 ? 'grid-cols-1' : 'grid-cols-2 @min-[18em]:grid-cols-4'}`}
          >
            {units.map(unit => (
              <div
                key={unit.key}
                className="flex min-w-0 flex-col items-center gap-1 rounded-lg bg-[#FAFAFB] py-3 [[data-invitation-dark]_&]:bg-white/10"
              >
                <span className="text-2xl font-semibold tabular-nums text-text-primary [[data-invitation-dark]_&]:text-white">
                  {String(values[unit.key]).padStart(2, '0')}
                </span>
                <span className="text-[10px] tracking-wider text-text-secondary [[data-invitation-dark]_&]:text-white/85">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="whitespace-pre-wrap break-words px-3 text-center text-sm leading-relaxed text-text-primary [[data-invitation-dark]_&]:text-white">
          {message}
        </p>
      )}
    </MiddlePreviewWrapper>
  );
}
