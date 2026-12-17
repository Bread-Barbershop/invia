export interface CalendarDayInfo {
  num: number;
  isCurrentMonth: boolean;
  isTargetDate: boolean;
  originalDate: Date;
}

export interface CalendarTemplateProps {
  currentYear: number;
  currentMonth: number;
  calendarDays: CalendarDayInfo[];
  headerDays: string[];
  /** 달력 그리드의 접근성 이름(예: "2026년 12월, 날짜 1~31"). 화면 낭독기는 날짜 숫자를 하나씩 읽지 않고 이 이름 한 번으로 읽는다. */
  monthGridLabel?: string;
  time?: string;
  timeInfo: {
    timeText: string | undefined;
    ampm: string | undefined;
  };
  language: 'ko' | 'en';
  // 리팩토링으로 추가된 포맷팅 데이터
  monthText: string;
  targetLabel: string;
  timeLabel: string;
  accentColor?: string;
}
