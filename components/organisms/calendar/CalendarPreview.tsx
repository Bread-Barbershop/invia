'use client';

import { isCalendarCardType } from '@/shared/data/template/componentTemplate';
import { useInvitationStyleContext } from '@/shared/hooks/InvitationStyleContext';
import { useBodyFontInfo } from '@/shared/hooks/useBodyFontInfo';
import { useTitleFontInfo } from '@/shared/hooks/useTitleFontInfo';
import { EditorBlock } from '@/shared/types/block';
import { isDarkInvitationBackground } from '@/shared/utils/invitationBackgroundColor';

import { MiddlePreviewWrapper } from '../wrapper/MiddlePreviewWrapper';

import {
  getCalendarAfterMessage,
  getCalendarMessageHtml,
  getCalendarTodayMessage,
} from './calendarMessage';
import styles from './calendarPreview.module.css';
import { CalendarTemplates, DDayCountdown } from './components';
import { CalendarCard } from './components/CalendarCard';
import { getCalendarTitleDefaults, KOR_DAYS } from './constants/calendar';
import { useCalendarData } from './hooks/useCalendarData';
import { parseCalendarClock } from './utils/utils';

import type { CSSProperties } from 'react';

interface Props {
  blockInfo: EditorBlock<'calendar'>;
  className: string;
  language?: 'ko' | 'en';
  titleClassName?: string;
  isGuestPage?: boolean;
  onClick: () => void;
}

export function CalendarPreview({
  blockInfo,
  className,
  language: requestedLanguage,
  titleClassName,
  isGuestPage = false,
  ...rest
}: Props) {
  const {
    title,
    subTitle,
    date,
    time,
    showStringDate,
    template,
    showCalendar,
    showDday,
    isSubTitle,
  } = blockInfo.props;
  const cardType = isCalendarCardType(template) ? template : undefined;
  const largeText = useInvitationStyleContext()?.largeText === true;
  // 7열 월력의 날짜 칸에는 확대된 시각까지 들어가지 않아 날짜 안내 줄에 표시한다.
  const separateClock =
    largeText && showCalendar && template === 'calendarType3'
      ? parseCalendarClock(time)
      : null;
  const language = requestedLanguage ?? (cardType ? 'ko' : 'en');
  const { title: defaultTitle, subTitle: defaultSubTitle } =
    getCalendarTitleDefaults(blockInfo.type);

  const {
    currentYear,
    currentMonth,
    calendarDays,
    stringDateFormatted,
    formattedTime,
    headerDays,
    timeInfo,
    monthText,
    monthGridLabel,
    targetLabel,
    timeLabel,
  } = useCalendarData({
    date,
    time: separateClock
      ? `${separateClock.hour}:${String(separateClock.minute).padStart(2, '0')}`
      : time,
    language,
    template,
    type: blockInfo.type,
  });

  const isDateIncomplete = !date || date.length < 10;
  const hasSavedMessage =
    blockInfo.props.messageHtml != null || blockInfo.props.messageJson != null;
  const { fontFamily, fontSize, color, isColorAutomatic } = useBodyFontInfo();
  const { mainStyle } = useTitleFontInfo();
  const automaticLightInk =
    isColorAutomatic && color && !isDarkInvitationBackground(color)
      ? color
      : undefined;

  if (isDateIncomplete && isGuestPage) return null;

  const TemplateComponent =
    CalendarTemplates[template as string] || CalendarTemplates['calendarType1'];
  return (
    <MiddlePreviewWrapper
      className={`${className} relative ${styles.preview}`}
      style={
        automaticLightInk
          ? ({
              '--calendar-automatic-body-color': automaticLightInk,
            } as CSSProperties)
          : undefined
      }
      titleClassName={titleClassName}
      noTitle={isDateIncomplete}
      checkedSubTitle={isSubTitle}
      subTitle={subTitle}
      subTitleDefault={defaultSubTitle}
      mainTitle={title}
      mainTitleDefault={defaultTitle}
      childClassName="gap-6"
      data-large-calendar={largeText || undefined}
      {...rest}
    >
      {isDateIncomplete ? (
        <p className="text-sm text-[color:var(--calendar-muted-text,var(--color-gray-400))] font-normal">
          날짜와 시간을 입력해 주세요
        </p>
      ) : (
        <>
          {/* String Date Display */}
          {(showStringDate || separateClock) && !(showCalendar && cardType) && (
            <div
              className="flex flex-col items-center tracking-[-0.01rem] leading-[1.2] text-base font-normal text-[color:var(--calendar-text,var(--color-text-primary))] min-h-[40px] justify-center"
              style={{
                fontFamily,
                fontSize: `max(1rem, ${fontSize ?? '1rem'})`,
              }}
            >
              {showStringDate && <p>{stringDateFormatted}</p>}
              <p>{formattedTime}</p>
            </div>
          )}

          {showCalendar &&
            (cardType ? (
              <CalendarCard
                template={cardType}
                calendarDays={calendarDays}
                headerDays={largeText ? KOR_DAYS : headerDays}
                date={date}
                time={time}
                language={language}
                isWedding={blockInfo.type === 'wedding'}
                showStringDate={showStringDate}
                showDday={showDday}
                monthGridLabel={monthGridLabel}
              />
            ) : (
              <TemplateComponent
                currentYear={currentYear}
                currentMonth={currentMonth}
                calendarDays={calendarDays}
                headerDays={largeText ? KOR_DAYS : headerDays}
                time={separateClock ? undefined : time}
                timeInfo={timeInfo}
                language={language}
                monthText={monthText}
                monthGridLabel={monthGridLabel}
                targetLabel={targetLabel}
                timeLabel={timeLabel}
                accentColor={mainStyle.color}
              />
            ))}

          {(showDday || hasSavedMessage) && (
            <DDayCountdown
              date={date}
              time={time}
              showCountdown={showDday}
              isDefaultMessage={!hasSavedMessage}
              messageHtml={getCalendarMessageHtml(blockInfo)}
              todayMessage={getCalendarTodayMessage(blockInfo.type)}
              afterMessage={getCalendarAfterMessage(blockInfo.type)}
            />
          )}
        </>
      )}
    </MiddlePreviewWrapper>
  );
}
