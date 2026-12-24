import { Canvas, Textbox } from 'fabric';

import cyanotype from '@/public/templates/json/exhibition_06.v1.json';
import splitDate from '@/public/templates/json/wedding_05.v1.json';

import { applyCoverChanges, collectSaveReview } from './saveReview';

const calendar = {
  component: 'calendar',
  id: 'cal',
  props: { date: '2027-01-02', time: '오후 02:30' },
};
const place = {
  component: 'place',
  id: 'place',
  props: {
    placeName: '호텔 예식장',
    placeDetail: '1층',
    placeAddress: '서울시 강남구',
  },
};
const share = { title: '결혼식에 초대합니다' };
const cover = (...texts: string[]) => ({
  getObjects: () => texts.map(text => ({ text })),
});

it.each([
  ['SAT 3:00PM', 'SAT 2:30PM'],
  ['TUE 15:00, August 11', 'SAT 14:30, January 2'],
  ['8TH AUGUST 2026', '2ND JANUARY 2027'],
  ['2027. 05. 16 SUN 11:00', '2027. 01. 02 SAT 14:30'],
  [
    '2027년 1월 3일 일요일 · 오전 10시 30분',
    '2027년 1월 2일 토요일 · 오후 2시 30분',
  ],
  ['토요일 낮 12시', '토요일 오후 2시 30분'],
  ['15:00', '14:30'],
  ['2026-12-03', '2027-01-02'],
  ['2027. 02. 27 sat 7:30 pm', '2027. 01. 02 sat 2:30 pm'],
  ['서원 예식당', '호텔 예식장'],
  ['2층 예식홀', '1층'],
  ['서울 강남구 테헤란로 1길 19 000홀', '서울시 강남구 호텔 예식장 1층'],
])('%s의 형식을 살려 %s로 제안한다', (before, after) => {
  const result = collectSaveReview(cover(before), [calendar, place], share);
  expect(result.changes).toEqual([expect.objectContaining({ before, after })]);
  expect(result.manual).toEqual([]);
  expect(result.notices).toEqual([]);
});

it('잔상 표지는 장소만 본문과 맞추고 작가명과 전시 기간, 관람 시간은 직접 확인한다', () => {
  const result = collectSaveReview(
    { getObjects: () => cyanotype.objects },
    [calendar, { ...place, props: { placeName: '성수 전시실' } }],
    share
  );
  expect(result.changes).toEqual([
    expect.objectContaining({ field: 'place', after: '성수 전시실' }),
  ]);
  expect(result.manual).toEqual([
    '서윤재 개인전',
    '2027. 05. 07 — 05. 16',
    '12:00 – 19:00',
  ]);
});

it('일자가 별도 레이어인 원본은 월 및 요일과 일자를 모두 제안한다', () => {
  const result = collectSaveReview(
    { getObjects: () => splitDate.objects },
    [calendar, place],
    share
  );
  expect(result.changes.map(c => c.after)).toEqual([
    '02',
    'January 2027\nSAT 14:30',
  ]);
});

it('중복된 일정은 합치고 서로 다른 일정은 비교 기준으로 사용하지 않는다', () => {
  const countdown = {
    component: 'countdown',
    props: { eventDateTime: '2027-01-02T14:30' },
  };
  const poster = cover('SAT 2:30PM', '2027.01.02', '14:30');
  expect(
    collectSaveReview(poster, [calendar, place, countdown], share)
  ).toEqual({ changes: [], manual: [], notices: [], hiddenBlocks: [] });
  const result = collectSaveReview(
    poster,
    [
      calendar,
      place,
      { ...countdown, props: { eventDateTime: '2028-01-03T09:30' } },
    ],
    share
  );
  expect(result.changes).toEqual([]);
  expect(result.manual).toHaveLength(3);
  expect(result.notices.map(n => n.text).join(' ')).toMatch(
    /2028-01-03.*09:30/
  );
});

it.each([
  { eventDateTime: '2027-01-03' },
  {
    eventDateTime: '',
    eventDateTimeDraft: {
      date: '2027-01-03',
      period: '',
      hour: '',
      minute: '',
    },
  },
])('날짜만 있는 D-Day도 달력과 비교한다 %j', props => {
  const countdown = { id: 'timer', component: 'countdown', props };
  const poster = cover('2027.01.03');
  expect(collectSaveReview(poster, [countdown, place], share).notices).toEqual(
    []
  );
  const result = collectSaveReview(poster, [calendar, countdown, place], share);
  expect(result.notices).toHaveLength(1);
  expect(result.notices[0]).toMatchObject({
    text: expect.stringMatching(/달력 2027-01-02.*D-Day 2027-01-03/),
    target: 'timer',
    action: 'D-Day 확인',
  });
  expect(result.changes).toEqual([]);
});

it('날짜가 같고 시각만 다르면 두 시각을 한 번에 안내한다', () => {
  const countdown = {
    id: 'timer',
    component: 'countdown',
    props: { eventDateTime: '2027-01-02T09:30' },
  };
  const result = collectSaveReview(
    cover('2027.01.02'),
    [countdown, calendar, place],
    share
  );
  expect(result.notices).toEqual([
    expect.objectContaining({
      target: 'timer',
      text: expect.stringMatching(
        /D-Day 2027-01-02 09:30.*달력 2027-01-02 14:30/
      ),
    }),
  ]);
});

it('D-Day 시간은 선택 사항이고 일부만 입력하면 확인을 안내한다', () => {
  const countdown = {
    id: 'timer',
    component: 'countdown',
    props: { eventDateTime: '2027-01-02' },
  };
  const poster = cover('2027.01.02');
  expect(
    collectSaveReview(poster, [calendar, countdown, place], share).notices
  ).toEqual([]);
  const draft = {
    ...countdown,
    props: {
      eventDateTime: '',
      eventDateTimeDraft: {
        date: '2027-01-02',
        period: '오후',
        hour: '',
        minute: '',
      },
    },
  };
  expect(
    collectSaveReview(poster, [calendar, draft, place], share).notices
  ).toEqual([
    expect.objectContaining({
      target: 'timer',
      text: expect.stringContaining('시간 입력'),
    }),
  ]);
});

it('보이는 그룹 안의 예시만 모으며 날짜만으로 시간이 맞는다고 판단하지 않는다', () => {
  const nested = {
    getObjects: () => [
      { text: '15:00' },
      { text: '15:00' },
      { text: '박민성', opacity: 0 },
      { text: '김아현', visible: false },
    ],
  };
  const result = collectSaveReview(
    {
      getObjects: () => [
        nested,
        { text: '서원 예식당', isOnScreen: () => false },
      ],
    },
    [{ ...calendar, props: { date: '2027-01-02' } }, place],
    share
  );
  expect(result.manual).toEqual(['15:00']);
  expect(result.changes).toEqual([]);
});

it('자유 문장과 전화번호는 건드리지 않고 마감일, 기간, 영문 이름은 직접 확인한다', () => {
  const manual = [
    'RSVP BY 05.15',
    '2026. 12. 05 — 12. 20',
    'MINSUNG PARK',
    'AHHYUN KIM',
  ];
  const result = collectSaveReview(
    cover(...manual, '17.03.2026 우리 결혼해요', '010-2026-1234', '하객 11명'),
    [calendar, place],
    share
  );
  expect(result.changes).toEqual([]);
  expect(result.manual).toEqual(manual);
});

it('배경 이미지와 색상을 표지로 인정하고 비어 있는 인사말과 기본 제목은 따로 확인한다', () => {
  const greeting = {
    component: 'greeting',
    id: 'hello',
    props: { messageJson: { content: [{ type: 'paragraph' }] } },
  };
  for (const background of [
    { backgroundImage: {} },
    { backgroundColor: '#123456' },
  ]) {
    const review = collectSaveReview(
      { ...cover(), ...background },
      [calendar, place, greeting],
      {}
    );
    expect(review.notices.map(n => n.target)).toEqual(['shareUrl', 'hello']);
  }
});

describe('장소 블록 저장 전 검토', () => {
  const placeNotice = (blocks: Parameters<typeof collectSaveReview>[1]) =>
    collectSaveReview(cover('표지'), [calendar, ...blocks], share).notices;

  it('주소만 있고 지도를 켠 장소는 지도 표시가 안 되는 이유와 편집 대상을 알린다', () => {
    const id = 'address-only-place';
    const notices = placeNotice([
      {
        ...place,
        id,
        props: {
          ...place.props,
          openMap: true,
          lng: 0,
          lat: 0,
        },
      },
    ]);

    expect(notices).toEqual([
      expect.objectContaining({
        text: '지도에 표시할 위치가 정해지지 않았어요. 주소를 검색해 위치를 선택해 주세요.',
        target: id,
        action: '장소 편집',
      }),
    ]);
  });

  it('장소명만 있고 지도를 켠 블록은 주소와 위치를 한 번만 안내한다', () => {
    const id = 'name-only-place';
    const notices = placeNotice([
      {
        ...place,
        id,
        props: {
          placeName: '서울숲',
          placeAddress: '',
          openMap: true,
          lng: 0,
          lat: 0,
        },
      },
    ]);
    const placeNotices = notices.filter(notice => notice.target === id);

    expect(placeNotices).toEqual([
      expect.objectContaining({
        text: '행사장 주소가 없어요. 주소를 입력하고 검색해 위치를 선택해 주세요.',
        target: id,
        action: '장소 편집',
      }),
    ]);
  });

  it('지도 사용 여부와 관계없이 주소 누락을 해당 장소 블록으로 안내한다', () => {
    const id = 'missing-address-place';
    const notices = placeNotice([
      {
        ...place,
        id,
        props: { placeName: '서울숲', placeAddress: '', openMap: false },
      },
    ]);

    expect(notices).toEqual([
      expect.objectContaining({
        text: '행사장 주소가 입력되지 않았어요. 장소 페이지에서 주소를 추가해 주세요.',
        target: id,
        action: '주소 입력',
      }),
    ]);
  });

  it('좌표가 있어도 행사장 주소가 빠지면 주소 입력으로 연결한다', () => {
    const id = 'mapped-without-address';
    const notices = placeNotice([
      {
        ...place,
        id,
        props: {
          placeName: '서울숲',
          placeAddress: '',
          openMap: true,
          lng: 127.04,
          lat: 37.54,
        },
      },
    ]);

    expect(notices).toEqual([
      expect.objectContaining({
        text: '행사장 주소가 입력되지 않았어요. 장소 페이지에서 주소를 추가해 주세요.',
        target: id,
        action: '주소 입력',
      }),
    ]);
  });

  it('지도 사용을 끈 정상 블록과 주소·좌표가 있는 블록은 경고하지 않는다', () => {
    expect(
      placeNotice([
        {
          ...place,
          props: { ...place.props, openMap: false, lng: 0, lat: 0 },
        },
        {
          ...place,
          id: 'mapped-place',
          props: { ...place.props, openMap: true, lng: 127.04, lat: 37.54 },
        },
      ])
    ).toEqual([]);
  });

  it('주소 누락 안내를 각 장소 블록으로 한 번씩 연결한다', () => {
    const notices = placeNotice([
      {
        ...place,
        id: 'place-one',
        props: { placeName: '첫 장소', placeAddress: '', openMap: false },
      },
      {
        ...place,
        id: 'place-two',
        props: { placeName: '둘 장소', placeAddress: '', openMap: false },
      },
    ]);

    expect(
      notices
        .filter(notice => notice.action === '주소 입력')
        .map(notice => notice.target)
    ).toEqual(['place-one', 'place-two']);
  });
});

it('검토는 캔버스를 그대로 두고, 적용 이후 저장된 이름과 날짜도 다시 비교한다', async () => {
  const canvas = new Canvas(document.createElement('canvas'), {
    width: 375,
    height: 812,
  });
  try {
    const groom = new Textbox('박민성'),
      day = new Textbox('2026.03.03');
    const groomWidth = groom.width;
    const groomStyles = { ...groom.styles };
    canvas.add(groom, day);
    const couple = {
      component: 'coupleIntroduction',
      props: { groom: '홍길동' },
    };
    const review = collectSaveReview(canvas, [calendar, place, couple], share);
    expect(groom.text).toBe('박민성');
    expect(day.text).toBe('2026.03.03');
    const modified = jest.fn();
    canvas.on('object:modified', modified);
    expect(applyCoverChanges(canvas, review.changes)).toBe(true);
    expect(modified).toHaveBeenCalledTimes(1);
    expect(groom.text).toBe('홍길동');
    expect(groom.width).toBe(groomWidth);
    expect(groom.styles).toEqual(groomStyles);
    expect(day.text).toBe('2027.01.02');
    const saved = canvas.toObject(['posterReviewField']);
    await canvas.loadFromJSON(saved);
    expect(
      collectSaveReview(canvas, [calendar, place, couple], share).changes
    ).toHaveLength(0);
    const next = collectSaveReview(
      canvas,
      [
        { ...calendar, props: { date: '2028-04-01' } },
        place,
        { ...couple, props: { groom: '김민준' } },
      ],
      share
    );
    expect(next.changes.map(c => c.after)).toEqual(['김민준', '2028.04.01']);
    expect(applyCoverChanges(canvas, review.changes)).toBe(false);
  } finally {
    await canvas.dispose();
  }
});

it('wedding_10 날짜처럼 예시보다 긴 날짜를 적용하면 연도가 쪼개지지 않게 폭을 넓힌다', async () => {
  const canvas = new Canvas(document.createElement('canvas'), {
    width: 375,
    height: 812,
  });
  try {
    // wedding_10 날짜 레이어 실측값: '8TH AUGUST 2026' 폭 121.431, 오른쪽 정렬.
    let day = new Textbox('8TH AUGUST 2026', {
      left: 294.0551,
      top: 74.926,
      width: 121.431,
      // 템플릿에서는 styles[0]에 실린 글꼴이다.
      fontSize: 16,
      fontFamily: 'Pretendard',
      fontWeight: '400',
      textAlign: 'right',
      splitByGrapheme: true,
      originX: 'center',
      originY: 'center',
      styles: {
        0: Object.fromEntries(
          Array.from({ length: 15 }, (_, index) => [
            index,
            {
              fontFamily: 'Cormorant SC',
              fontWeight: '700',
              fontSize: 14,
              ...(index === 0 ? { fill: '#a00000' } : {}),
            },
          ])
        ),
      },
    });
    canvas.add(day);
    const shortReview = collectSaveReview(
      canvas,
      [
        {
          component: 'calendar',
          id: 'cal',
          props: { date: '2026-05-01', time: '오후 02:30' },
        },
        place,
      ],
      share
    );
    expect(shortReview.changes.map(c => c.after)).toEqual(['1ST MAY 2026']);
    expect(applyCoverChanges(canvas, shortReview.changes)).toBe(true);
    expect(day.text).toBe('1ST MAY 2026');
    expect(day.width).toBe(121.431);

    const shortened = canvas.toObject(['posterReviewField']);
    await canvas.loadFromJSON(shortened);
    [day] = canvas.getObjects() as Textbox[];
    const review = collectSaveReview(
      canvas,
      [
        {
          component: 'calendar',
          id: 'cal',
          props: { date: '2026-12-23', time: '오후 02:30' },
        },
        place,
      ],
      share
    );
    expect(review.changes.map(c => c.after)).toEqual(['23RD DECEMBER 2026']);
    expect(applyCoverChanges(canvas, review.changes)).toBe(true);
    expect(day.text).toBe('23RD DECEMBER 2026');
    expect(day.width).toBeGreaterThan(121.431);
    expect(day._textLines).toHaveLength(1);
    // 오른쪽 모서리(294.0551 + 121.431 / 2)는 그대로이고 캔버스 안에 있다.
    expect(day.left + day.width / 2).toBeCloseTo(354.7706, 3);
    expect(day.left - day.width / 2).toBeGreaterThanOrEqual(0);
    expect(day.textAlign).toBe('right');
    expect(day.getStyleAtPosition(0).fill).toBe('#a00000');
    expect(day.styles[0]).toEqual(
      Object.fromEntries(
        Array.from({ length: day.text.length }, (_, index) => [
          index,
          expect.objectContaining({
            fontFamily: 'Cormorant SC',
            fontWeight: '700',
            fontSize: 14,
          }),
        ])
      )
    );
    const saved = canvas.toObject(['posterReviewField']);
    await canvas.loadFromJSON(saved);
    const [reloaded] = canvas.getObjects() as Textbox[];
    expect(reloaded.text).toBe('23RD DECEMBER 2026');
    expect(reloaded._textLines).toHaveLength(1);
  } finally {
    await canvas.dispose();
  }
});

it('명시적 줄바꿈이 있는 날짜는 줄 구조를 유지한 채 가장 긴 줄에 맞춰 넓힌다', async () => {
  const canvas = new Canvas(document.createElement('canvas'), {
    width: 375,
    height: 812,
  });
  try {
    const day = new Textbox('January 2027\nSAT 15:00', {
      left: 187.5,
      top: 100,
      width: 80,
      fontSize: 16,
      textAlign: 'center',
      splitByGrapheme: true,
      originX: 'center',
      originY: 'center',
    });
    canvas.add(day);
    const review = collectSaveReview(
      canvas,
      [
        {
          component: 'calendar',
          id: 'cal',
          props: { date: '2026-12-23', time: '오후 02:30' },
        },
        place,
      ],
      share
    );
    expect(review.changes.map(c => c.after)).toEqual([
      'December 2026\nWED 14:30',
    ]);
    expect(applyCoverChanges(canvas, review.changes)).toBe(true);
    expect(day.text).toBe('December 2026\nWED 14:30');
    expect(day._textLines).toHaveLength(2);
    expect(day.width).toBeGreaterThan(80);
    // 가운데 정렬이라 중심은 그대로다.
    expect(day.left).toBeCloseTo(187.5, 3);
  } finally {
    await canvas.dispose();
  }
});

it('빈 블록만 본문 순서대로 안내하고 같은 종류의 블록은 위치를 구분한다', () => {
  const blocks = [
    { id: 'full', component: 'gallery', props: { images: ['a.jpg'] } },
    { id: 'video', component: 'video', props: { image: ['cover.jpg'] } },
    { id: 'empty', component: 'gallery', props: { images: [] } },
    {
      id: 'answer',
      component: 'faq',
      props: { items: [{ question: '주차', answer: '무료' }] },
    },
    {
      id: 'family',
      component: 'myFamilyWedding',
      props: { brideFamily: [{ name: '김영희' }] },
    },
    { id: 'rsvp', component: 'rsvp', props: { formUrl: '' } },
  ];
  expect(collectSaveReview(cover('표지'), blocks, share).hiddenBlocks).toEqual([
    { label: '동영상', target: 'video', action: '영상 추가하기' },
    { label: '갤러리 2', target: 'empty', action: '사진 추가하기' },
    { label: '참석 여부', target: 'rsvp', action: '응답 링크 입력하기' },
  ]);
});
