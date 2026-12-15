// Personal and event details shipped in the poster templates. Ignore decorative headings.
const exampleDetails = new Set([
  '27th birthday party',
  'for 민혁',
  '8/11',
  '15:00',
  '서울 강남구 테헤란로 1길 19 0층 000홀',
  '언오디너리 서울 중구 수표로 48-17',
  '어니언 성수',
  'tue 15:00',
  '베니 케이크',
  '턴 다운 서비스',
  '루프탑인강남 논현로150길 19',
  'ac 호텔 서울 강남 2층 연회장',
  '낮 12시 · 수담 한정식 · 강남',
  '모악정',
  '일주문을 지나 오세요',
  'august 11',
  'sun 15:00',
  'sat 3:00pm',
  '8.11 15:00',
  '민혁의 생일 청음회',
  '2027.02.27 · 18:00',
  '인비아 리스닝룸 · b사이드',
  '민혁의 레몬 타르트 클럽',
  '2027.05.22 · 12:00',
  '인비아 키친 · 테라스',
  '07 / 17',
  '인비아 시네마 · 소극장',
  '민혁의 생일 꽃 한 다발을 묶어요.',
  '2027.04.24 · 10:30',
  '인비아 플라워룸 · 온실',
  '2027.10.09 · 17:30',
  '인비아 캠프 · 솔숲 사이트',
  '2027년 5월 8일 토요일',
  '낮 12시 · 목련정',
  '김정호 님의 칠순에 여러분을 모십니다.',
  '2027년 5월 15일',
  '토요일 낮 12시',
  '청연정',
  '1층 소나무실',
  '2027년 6월 5일',
  '토요일 오후 1시',
  '솔마루 정원',
  '삼청각 유하정',
  '1층 정원실',
  '민준이의',
  '민 준 이 의 첫 생 일',
  '2027.02.20 · 12:00',
  '인비아 한옥 · 사랑채',
  '예담헌 한옥스튜디오',
  '행복한사과 체험농원',
  '서울마리나클럽 · 요트하우스',
  '더 루프 서울 · 달빛 라운지',
  '크레타 스튜디오',
  '서대문자연사박물관',
  '서울중앙우체국',
  '서울레코드펍',
  '어반 가든 · 정동',
  '아트나인',
  '미니말레 커피뢰스터 · 양재본점',
  '자라섬캠핑장',
  '민준이의 첫 소풍',
  '2027.09.11 · 11:00',
  '인비아 가든 · 과수원 뜰',
  '민준이와 함께하는 첫 번째 항해',
  '06 / 12',
  '인비아 마린홀 · 블루룸',
  '민준이의 첫 번째 밤하늘',
  '2027.01.16 · 17:00',
  '인비아 라운지 · 달빛방',
  'minjun / 01',
  '2027.03.20 · 13:00',
  '인비아 스튜디오 · 사진실',
  '민준 관장님의 첫 번째 전시',
  '2027.04.17 · 11:30',
  '인비아 키즈룸 · 초록 전시실',
  '받는 분 민준이를 사랑해 주신 분께',
  '민준이네 가족',
  '2027.05.15 · 12:30',
  '인비아 패밀리룸 · 편지방',
  'annual business conference',
  '2026',
  'for 2026',
  '서울 강남구 테헤란로 1길 19 000홀',
  'sun 15:00, august 11',
  'speaker — andrew jackson',
  'sun 15:00 august 11 2026',
  '서울 강남구 테헤란로 1길 19 0층 ooo홀',
  'annual business conference for 2026',
  'annual business conference 2026',
  '서울 강남구 테헤란로 1길 o층 ooo홀',
  '서울 강남구 테헤란로 1길 19 o층 ooo홀',
  '2027.03.13 · 14:00',
  '인비아 공방 · 물레실',
  '2027.06.19 · 15:00',
  '인비아 랩 · 광학실',
  '2027.09.18 · 10:00',
  '인비아 건축라운지 · 로비',
  '2027.11.13 · 13:30',
  '인비아 로스터리 · 커핑룸',
  'min sung',
  'ah hyun',
  '17.03.2026',
  '2026.03.03',
  'minsung park ahhyun kim',
  '박민성',
  '김아현',
  'minsung park & ahhyun kim',
  'august 11, 2026 sun 15:00',
  '서울 강남구 테헤란로 1길 19 ooo웨딩홀 o층 ooo홀',
  'minsung park · ahhyun kim',
  '서울 강남구 테헤란로 1길 19 000웨딩홀 0층 000홀',
  'august 2026 sun 15:00',
  'minsung',
  'ahhyun',
  'minsung park',
  'ahhyun kim',
  'sun 15:00 august 11, 2026',
  '강남 테헤란로 1길 19 ooo웨딩홀 o층 ooo홀',
  '& ahhyun kim',
  '2026 august sun 15:00',
  '8th august 2026',
  '민서와 지훈',
  '2027년 6월 12일',
  '토요일 오후 2시',
  '서원 예식당',
  '2층 예식홀',
  '2027. 05. 16 sun 11:00',
  '인비아 가든 · 샴페인 테라스',
  '은서의 마지막 아침, 함께 건배해 주세요',
  '샴페인 가든 브런치',
  'champagne garden',
  '2027. 02. 27 sat 19:00',
  '인비아 시티 호텔 · 21층 스위트',
  '파자마로 갈아입고, 아무 데도 가지 않습니다',
  '호텔 21층, 우리만의 밤',
  'pajama party',
  '2026. 12. 13 sun 2:00 pm',
  '인비아 하우스 · 화이트 룸',
  '리본을 묶으며, 행복을 빌어요',
  '은서에게 보내는 조용한 오후',
  '화이트 리본 티파티',
  'white ribbon',
  'a bridal shower for sua',
  '수아의 브라이덜 샤워',
  '2027. 01. 16 · 11:00',
  '포레 온실 · 서교동',
  '한 해의 마지막 식탁',
  '빛이 머문 방',
  '윤슬 사진전',
  '2026. 12. 05 — 12. 20',
  '스튜디오 모눈 · 망원동',
  '화–일 13:00–19:00 · 월요일 휴관 · 입장 무료',
  '작은 방에서, 잠깐 빛을 보고 가세요',
  '다시, 같은 테이블',
  '한빛고등학교 28회 · 겨울 동창회',
  '2026. 12. 12  토요일  저녁 6시',
  '연남동 · 삼거리 식당',
  '못 온 친구 이야기는 나중에 하기로 해요',
  '총무 도현 올림',
  'opening  12. 05 sat  5pm',
  // 홈파티 표지 3종
  'the house warming of',
  '토요일의 긴 점심',
  'yeonhui-dong, early spring',
  '이사 온 집에 처음 사람을 부릅니다',
  '긴 점심을 차려 두고 기다릴게요. 빈손으로 오세요.',
  '2027. 04. 10 sat 11:30',
  '연희동 우리 집 · 3층 거실',
  'from jiyoung & taewoo',
  'please come hungry',
  'friday night · mangwon',
  '와인과 재즈',
  'wine & jazz, stay late',
  '2027. 02. 19 fri 19:30',
  '망원동 옥탑 · 소연의 집',
  '한 병 들고 오세요. 안주는 제가 준비합니다.',
  'bring a bottle, take the last train home',
  'housewarming dinner',
  '2027 / 05 / 22',
  '새 집의 첫 저녁',
  '잠실 24층, 이사 짐을 다 풀었습니다',
  '2027년 5월 22일 토요일 · 저녁 6시',
  '잠실 새 아파트 · 24층 다이닝룸',
  '이제 사람을 부를 차례예요. 와서 집 구경하고, 같이 먹어요.',
  'from seojun & dain',
  'rsvp by 05.15',
  'seoul · housewarming dinner',
  'space ondo',
  '성수 팝업 · 첫 번째 오프닝',
  '연무장길의 저녁을 엽니다',
  '2주 동안의 작은 쇼룸, 첫날만 문을 늦게 닫습니다',
  '만든 사람 · 오세린',
  '2027. 04. 17 sat 18:00',
  '서울 성동구 연무장길 43 · 스페이스 온도',
  'opening reception',
  '04.17 — 04.30 · 수–일 12:00–20:00',
  '갤러리 결',
  'a ceramic solo show',
  '손이 지나간 자리에 그릇이 남습니다',
  '도예 개인전 · 김도현',
  '2027. 03. 13 sat — 04. 04 sun',
  '오프닝 3월 13일 토요일, 오후 4시',
  '서울 종로구 북촌로5길 10',
  '11:00 — 18:00 · 월요일 휴관',
  'seoul · bukchon',
  'salon evening · hannam',
  '열 번째 살롱',
  '책을 읽는 저녁',
  '열 명의 살롱, 한 권의 책',
  '2027. 02. 06 sat 19:30',
  '서울 용산구 이태원로54길 12 · 살롱 오후',
  '와인 한 잔과 함께, 늦게까지',
  'rsvp by 01. 30 · 열 자리',
  // 송년·신년 표지 3종
  'year-end wine dinner',
  '12월의 마지막 병',
  'hannam-dong · the last bottle of the year',
  '2026. 12. 19 sat 19:00',
  '한남동 리브 와인룸 · 2층 프라이빗 룸',
  '한 해의 마지막 잔을 함께 나눠요',
  '여섯 병과 여덟 개의 의자를 준비해 두었습니다',
  'from yujin & taeho',
  'bring nothing but your year',
  'december 31 · seongsu',
  '아듀',
  'bye, 2026 — see you at midnight',
  '2026. 12. 31 thu 21:00',
  '성수동 스튜디오 오 · 라운지',
  '자정에 잔을 부딪히고, 새해 첫인사를 나눠요',
  'hosted by jihu',
  'midnight · champagne · 2027',
  'new year brunch',
  '2027 / 01 / 03',
  '새해 첫 브런치',
  '북촌의 첫 일요일, 마당에 식탁을 폅니다',
  '2027년 1월 3일 일요일 · 오전 10시 30분',
  '북촌 온담 · 마당이 있는 카페',
  '올해의 첫 식탁에 초대합니다. 천천히 오세요.',
  'from seyeon',
  'ten seats, one table',
  'a winter letter evening',
  '편지 쓰는 겨울',
  '열 자리의 작은 모임 · 문구점 종이',
  '2026. 12. 20 일요일 저녁 7:00',
  '서울 연남동 · 문구점 종이 2층',
  '봉투 하나, 마음 하나',
  // 반려견 첫 생일 표지
  'happy first birthday',
  '콩이의 첫 생일',
  '우리 집 거실에서, 조촐한 저녁',
  '2026. 12. 20 일요일 오후 5:00',
  '연남동 · 성미산 자락 작은 집',
  '털 묻어도 괜찮은 옷으로 와 주세요',
  // 예순 번째 생일 표지
  'a sixtieth winter',
  '예순 번째 겨울',
  '2026. 12. 26 (토) 18:00',
  '북촌 · 한식당 소반',
  '여덟 자리 · 가족의 저녁',
  // 첫 책 출간 기념 낭독회 표지
  'a first book  ·  2027',
  '책이 나왔습니다',
  '작은 서점에서, 첫 낭독',
  '2027. 01. 17  일요일  오후 5:00',
  '서점 문장 · 2층 낭독방',
  '스무 자리 · 1월 10일까지 회신',
  '지우 · 산문집 『창문 쪽 자리』',
  // 겨울 부엌 사진전 표지
  '겨울 부엌',
  '열두 집의 부엌, 열두 장의 사진',
  '2026. 12. 19 — 12. 28',
  '갤러리 우물 · 2층',
  '오프닝 12월 19일 토요일 저녁 6시',
  '사진 소윤 · 입장 무료',
  // 공방 원데이 클래스 표지 (showcase-74)
  'one-day wreath class',
  '초록을 엮는 저녁',
  '2026. 12. 17 (목) 19:00',
  '공방 여백 · 연남동',
  '여덟 자리 · 두 시간 · 재료 포함',
  // 샴페인 나이트 브라이덜 샤워 표지
  '2027. 03. 13 sat 7:30 pm',
  '한남동 아틀리에 스위트 · 12층',
  // 이든이의 첫 봄 표지
  '2028. 06. 10 토요일 오전 11:30',
  '연희동 마당집 · 마당과 거실',
  // 정원 예식 표지
  '2027. 05. 22 sat 4:00 pm',
  '서울숲 가든하우스 · 야외 정원',
]);

// 예시 목록에 이중 공백이 섞인 문구도 정규화한 텍스트와 비교할 수 있게 한다.
const exampleDetailsNormalized = new Set(
  [...exampleDetails].map(text => text.replace(/\s+/g, ' ').trim())
);

interface PosterLayer {
  text?: string;
  visible?: boolean;
  opacity?: number;
  isOnScreen?: () => boolean;
  getObjects?: () => PosterLayer[];
}

export function getPosterExampleText(layers: PosterLayer[]): string[] {
  const examples = new Set<string>();
  function visit(layer: PosterLayer) {
    if (layer.visible === false || layer.opacity === 0) return;
    const text = layer.text?.replace(/\s+/g, ' ').trim();
    if (text && exampleDetailsNormalized.has(text.toLowerCase())) examples.add(text);
    layer.getObjects?.().forEach(visit);
  }
  layers.filter(layer => layer.isOnScreen?.() !== false).forEach(visit);
  return [...examples];
}

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];
const WEEKDAY_KO = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const WEEKDAY_EN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const WEEKDAY_EN_FULL = [
  'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday',
];

interface EventDateParts { year: number; month: number; day: number; weekday: number }

function parseEventDate(value: string): EventDateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  if (
    date.getUTCFullYear() !== Number(y) ||
    date.getUTCMonth() !== Number(m) - 1 ||
    date.getUTCDate() !== Number(d)
  ) return null;
  return { year: Number(y), month: Number(m), day: Number(d), weekday: date.getUTCDay() };
}

const pad2 = (value: number) => String(value).padStart(2, '0');

function ordinal(day: number) {
  const suffix =
    day % 100 >= 11 && day % 100 <= 13 ? 'th'
    : day % 10 === 1 ? 'st'
    : day % 10 === 2 ? 'nd'
    : day % 10 === 3 ? 'rd' : 'th';
  return `${day}${suffix}`;
}

function matchCase(sample: string, value: string) {
  if (sample === sample.toUpperCase()) return value.toUpperCase();
  if (sample[0] === sample[0]?.toUpperCase())
    return value[0].toUpperCase() + value.slice(1);
  return value;
}

/** 예시 날짜 문구의 표기 형식은 유지하고 값만 실제 행사일로 바꾼다. 날짜 범위는 건드리지 않는다. */
function formatExampleDate(text: string, date: EventDateParts): string | null {
  if (/[\u2014\u2013]/.test(text)) return null;
  // 회신 마감일(rsvp by 05.15, 1월 10일까지 회신)은 행사일이 아니므로 바꾸지 않는다.
  if (/rsvp|까지\s*회신/i.test(text)) return null;
  const keepPad = (sample: string, value: number) =>
    sample.length > 1 ? pad2(value) : String(value);
  const monthName = MONTH_NAMES[date.month - 1];
  const patterns: [RegExp, (match: string) => string][] = [
    // 17.03.2026 (DD.MM.YYYY)
    [/\b\d{1,2}\.\d{1,2}\.\d{4}\b/,
     () => `${pad2(date.day)}.${pad2(date.month)}.${date.year}`],
    // 2027.02.27 / 2027. 05. 16
    [/\b\d{4}\.\s?\d{1,2}\.\s?\d{1,2}\b/,
     match => match.includes('. ')
       ? `${date.year}. ${pad2(date.month)}. ${pad2(date.day)}`
       : `${date.year}.${pad2(date.month)}.${pad2(date.day)}`],
    // 2027 / 05 / 22
    [/\b\d{4}\s\/\s\d{1,2}\s\/\s\d{1,2}\b/,
     () => `${date.year} / ${pad2(date.month)} / ${pad2(date.day)}`],
    // 2027년 5월 8일
    [/\d{4}년\s\d{1,2}월\s\d{1,2}일/,
     () => `${date.year}년 ${date.month}월 ${date.day}일`],
    // 8TH AUGUST 2026
    [new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)\\s+(?:${MONTH_NAMES.join('|')})\\s+\\d{4}\\b`, 'i'),
     match => {
       const sample = match.split(/\s+/)[1];
       return `${matchCase(sample, ordinal(date.day))} ${matchCase(sample, monthName)} ${date.year}`;
     }],
    // august 11, 2026 / august 11 2026
    [new RegExp(`\\b(?:${MONTH_NAMES.join('|')})\\s+\\d{1,2},?\\s+\\d{4}\\b`, 'i'),
     match => `${matchCase(match, monthName)} ${date.day}${match.includes(',') ? ',' : ''} ${date.year}`],
    // august 2026 / 2026 august
    [new RegExp(`\\b(?:${MONTH_NAMES.join('|')})\\s+\\d{4}\\b`, 'i'),
     match => `${matchCase(match, monthName)} ${date.year}`],
    [new RegExp(`\\b\\d{4}\\s+(?:${MONTH_NAMES.join('|')})\\b`, 'i'),
     match => `${date.year} ${matchCase(match.split(/\s+/)[1], monthName)}`],
    // 3월 13일 (연도 없는 한글 월/일)
    [/\d{1,2}월\s\d{1,2}일/,
     () => `${date.month}월 ${date.day}일`],
    // august 11 / december 31 (연도 없는 영문 월/일)
    [new RegExp(`\\b(?:${MONTH_NAMES.join('|')})\\s+\\d{1,2}\\b(?!\\s*,?\\s*\\d{4})`, 'i'),
     match => `${matchCase(match, monthName)} ${date.day}`],
    // 8/11, 07 / 17 (연도 없는 월/일, 패딩·간격 유지)
    [/\b\d{1,2}(\s\/\s|\/)\d{1,2}\b/,
     match => {
       const [m, d] = match.split(/\s*\/\s*/);
       const sep = match.includes(' / ') ? ' / ' : '/';
       return `${keepPad(m, date.month)}${sep}${keepPad(d, date.day)}`;
     }],
    // 8.11, 12. 05 (연도 없는 월.일)
    [/\b\d{1,2}\.\s?\d{1,2}\b(?!\.\d)/,
     match => {
       const [m, d] = match.split(/\.\s?/);
       const sep = match.includes('. ') ? '. ' : '.';
       return `${keepPad(m, date.month)}${sep}${keepPad(d, date.day)}`;
     }],
  ];
  for (const [pattern, format] of patterns) {
    const matches = text.match(new RegExp(pattern.source, pattern.flags + 'g'));
    if (!matches) continue;
    if (matches.length !== 1) return null;
    let next = text.replace(pattern, format(matches[0]));
    next = next.replace(
      new RegExp(WEEKDAY_KO.join('|')),
      WEEKDAY_KO[date.weekday]
    );
    next = next.replace(/\(([일월화수목금토])\)/, `(${WEEKDAY_KO[date.weekday][0]})`);
    next = next.replace(
      new RegExp(`\\b(?:${WEEKDAY_EN_FULL.join('|')})\\b`, 'i'),
      sample => matchCase(sample, WEEKDAY_EN_FULL[date.weekday])
    );
    next = next.replace(/\b(?:sun|mon|tue|wed|thu|fri|sat)\b/i, sample =>
      matchCase(sample, WEEKDAY_EN[date.weekday])
    );
    return next;
  }
  // annual business conference 2026 / for 2026 / a first book · 2027 처럼
  // 문장 안에 연도만 있는 예시는 연도만 행사 연도로 바꾼다.
  const years = text.match(/\b(?:19|20)\d{2}\b/g);
  if (years?.length === 1)
    return text.replace(/\b(?:19|20)\d{2}\b/, String(date.year));
  // tue 15:00, 토요일 낮 12시 처럼 요일·시간만 있는 예시는 요일만 행사 요일로 바꾼다.
  if (/(?:낮|오전|오후|\d{1,2}:\d{2}|\d{1,2}\s*(?:am|pm)\b)/i.test(text)) {
    let next = text.replace(
      new RegExp(WEEKDAY_KO.join('|')),
      WEEKDAY_KO[date.weekday]
    );
    next = next.replace(
      new RegExp(`\\b(?:${WEEKDAY_EN_FULL.join('|')})\\b`, 'i'),
      sample => matchCase(sample, WEEKDAY_EN_FULL[date.weekday])
    );
    next = next.replace(/\b(?:sun|mon|tue|wed|thu|fri|sat)\b/i, sample =>
      matchCase(sample, WEEKDAY_EN[date.weekday])
    );
    // 요일이 이미 행사일과 같아도 날짜 예시로 취급한다(경고 제외 판단용).
    return next;
  }
  return null;
}

/**
 * 표지 템플릿을 적용할 때 템플릿 예시 날짜(예: 17.03.2026, 8TH AUGUST 2026)가
 * 실제 예식일과 어긋나지 않도록, 알려진 예시 문구 안의 날짜만 행사일로 교체한다.
 * 사용자가 직접 쓴 문구는 예시 목록에 없으므로 건드리지 않는다.
 */
export function replacePosterExampleDates(
  posterJson: Record<string, unknown>,
  eventDate: string
): number {
  const date = parseEventDate(eventDate);
  if (!date) return 0;
  let replaced = 0;
  const visit = (value: unknown) => {
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (!value || typeof value !== 'object') return;
    const record = value as Record<string, unknown>;
    if (typeof record.text === 'string') {
      const normalized = record.text.replace(/\s+/g, ' ').trim();
      if (exampleDetailsNormalized.has(normalized.toLowerCase())) {
        const next = formatExampleDate(record.text, date);
        if (next && next !== record.text) {
          record.text = next;
          replaced += 1;
        }
      }
    }
    Object.values(record).forEach(visit);
  };
  visit(posterJson.objects);
  return replaced;
}

export interface PosterSyncBlock {
  component?: string;
  props?: Record<string, unknown>;
}

/** 본문 블록에서 행사일(캘린더 우선, 없으면 카운트다운)을 찾는다. 모든 표지 적용 경로가 공유한다. */
export function getInvitationEventDateFromBlocks(
  blocks: readonly PosterSyncBlock[]
): string | undefined {
  for (const component of ['calendar', 'countdown'] as const) {
    for (const block of blocks) {
      if (block.component !== component) continue;
      const props = block.props ?? {};
      const candidate =
        component === 'calendar'
          ? props.date
          : typeof props.eventDateTime === 'string'
            ? props.eventDateTime.slice(0, 10)
            : undefined;
      if (typeof candidate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(candidate))
        return candidate;
    }
  }
  return undefined;
}

/** 본문 신랑·신부 소개 블록에서 실제 이름을 찾는다. 비어 있으면 undefined. */
export function getCoupleNamesFromBlocks(blocks: readonly PosterSyncBlock[]): {
  groom?: string;
  bride?: string;
} {
  for (const block of blocks) {
    if (block.component !== 'coupleIntroduction') continue;
    const groom = block.props?.groom;
    const bride = block.props?.bride;
    return {
      groom: typeof groom === 'string' && groom.trim() ? groom.trim() : undefined,
      bride: typeof bride === 'string' && bride.trim() ? bride.trim() : undefined,
    };
  }
  return {};
}

// 한글 예시 이름만 실제 이름으로 바꾼다. 영문 예시(minsung 등)는 음차를 확정할 수 없어
// 그대로 두고 저장 경고를 유지한다.
const EXAMPLE_NAME_PAIRS: [string, 'groom' | 'bride'][] = [
  ['박민성', 'groom'],
  ['김아현', 'bride'],
];

export function replacePosterExampleNames(
  posterJson: Record<string, unknown>,
  names: { groom?: string; bride?: string }
): number {
  if (!names.groom && !names.bride) return 0;
  let replaced = 0;
  const visit = (value: unknown) => {
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (!value || typeof value !== 'object') return;
    const record = value as Record<string, unknown>;
    if (typeof record.text === 'string') {
      const normalized = record.text.replace(/\s+/g, ' ').trim();
      if (exampleDetailsNormalized.has(normalized.toLowerCase())) {
        let next = record.text;
        for (const [example, role] of EXAMPLE_NAME_PAIRS) {
          const actual = names[role];
          if (actual && actual !== example) next = next.split(example).join(actual);
        }
        if (next !== record.text) {
          record.text = next;
          replaced += 1;
        }
      }
    }
    Object.values(record).forEach(visit);
  };
  visit(posterJson.objects);
  return replaced;
}

/**
 * 신규 생성·템플릿 진입·표지 교체 세 경로가 공유하는 표지 동기화.
 * 본문 행사일·이름을 알 수 있을 때만 예시 날짜·이름을 실제 값으로 맞춘다.
 */
export function syncPosterExampleText(
  posterJson: Record<string, unknown>,
  blocks: readonly PosterSyncBlock[]
): number {
  const eventDate = getInvitationEventDateFromBlocks(blocks);
  const byDate = eventDate ? replacePosterExampleDates(posterJson, eventDate) : 0;
  const byName = replacePosterExampleNames(posterJson, getCoupleNamesFromBlocks(blocks));
  return byDate + byName;
}

/**
 * 저장 직전 캔버스 레이어의 예시 날짜·이름을 현재 본문 값으로 동기화한다.
 * 신규 생성·템플릿 진입 직후에는 본문이 템플릿 기본값이라 그때 맞추면
 * 사용자가 이후 입력한 예식일과 다시 어긋나므로, 발행 직전인 저장이
 * 세 경로 공통의 최종 동기화 지점이다. 동기화 후 남은 예시만 경고를 띄운다.
 */
export function syncPosterExampleLayers(
  layers: PosterLayer[],
  blocks: readonly PosterSyncBlock[]
): number {
  const eventDate = getInvitationEventDateFromBlocks(blocks);
  const date = eventDate ? parseEventDate(eventDate) : null;
  const names = getCoupleNamesFromBlocks(blocks);
  let replaced = 0;
  const visit = (layer: PosterLayer) => {
    if (layer.visible === false || layer.opacity === 0) return;
    if (typeof layer.text === 'string') {
      const normalized = layer.text.replace(/\s+/g, ' ').trim();
      if (exampleDetailsNormalized.has(normalized.toLowerCase())) {
        let next = layer.text;
        if (date) next = formatExampleDate(next, date) ?? next;
        for (const [example, role] of EXAMPLE_NAME_PAIRS) {
          const actual = names[role];
          if (actual && actual !== example) next = next.split(example).join(actual);
        }
        if (next !== layer.text) {
          layer.text = next;
          replaced += 1;
        }
      }
    }
    layer.getObjects?.().forEach(visit);
  };
  layers.filter(layer => layer.isOnScreen?.() !== false).forEach(visit);
  return replaced;
}

/** 동기화 후에도 실제 값과 어긋나 남아 있는 예시만 반환한다(요일이 이미 맞는 예시 제외). */
export function getRemainingPosterExampleText(
  layers: PosterLayer[],
  blocks: readonly PosterSyncBlock[]
): string[] {
  const eventDate = getInvitationEventDateFromBlocks(blocks);
  const date = eventDate ? parseEventDate(eventDate) : null;
  const names = getCoupleNamesFromBlocks(blocks);
  return getPosterExampleText(layers).filter(text => {
    // 날짜 예시는 행사일을 알면 동기화로 실제 값이 됐거나 이미 맞는 값이다.
    if (date && formatExampleDate(text, date) !== null) return false;
    // 한글 이름 예시는 실제 이름을 알면 동기화로 교체됐다.
    const nameHandled = EXAMPLE_NAME_PAIRS.some(
      ([example, role]) => text.includes(example) && names[role]
    );
    return !nameHandled;
  });
}
