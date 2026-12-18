export const KOR_DAYS = ['일', '월', '화', '수', '목', '금', '토'];
export const ENG_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const MONTH_NAMES_EN_UPPER = MONTH_NAMES_EN.map(month =>
  month.toUpperCase()
);

export const MONTH_NAMES_EN_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

// 편집 패널 안내문(placeholder)과 캔버스·하객 화면 기본값이 같은 문구를 쓰도록
// 한곳에서 정의한다. 기준값은 이미 발행된 초대장의 하객 화면이 보여 주는 값이다.
export const CALENDAR_TITLE_DEFAULTS = {
  wedding: { title: '예식 일시', subTitle: 'THE WEDDING CEREMONY' },
  event: { title: '행사일시', subTitle: 'Date & Time' },
} as const;

export const getCalendarTitleDefaults = (type: string) =>
  type === 'wedding'
    ? CALENDAR_TITLE_DEFAULTS.wedding
    : CALENDAR_TITLE_DEFAULTS.event;
