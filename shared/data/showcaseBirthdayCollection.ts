import { templateImageUrl } from '../utils/media/templateMedia';

import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

export const birthdayCollection: ShowcaseInvitation[] = [
  {
    name: '생일 B면',
    description: '코발트색 레코드 재킷을 열면 시작되는 민혁의 생일 청음회.',
    palette: ['#EDF1FC', '#253F91', '#1F2D51'],
    eyebrow: 'B-SIDE SESSION',
    heading: '내 생일의 B면을 틀어요',
    date: '2027-02-27',
    time: '18:00',
    venue: '서울레코드펍',
    venueAddress: '서울 종로구 삼일대로20길 17 2층',
    venueLat: 37.5697584,
    venueLng: 126.98887,
    venueTel: '010-9332-2858',
    font: 'SUIT',
    sectionStyle: 'outlined',
    id: 'showcase-32',
    poster: {
      filename: 'birthday_05',
      fontFamilies: [
        'SUIT',
        'Anton',
        'DM Serif Display',
      ],
    },
    bgmId: 'slow-burn-tonight',
    type: 'birthday',
    message: [
      '얼마 전에 중고로 산 음반을 뒤집었는데,\nB면 첫 곡이 너무 좋아서\n그날 저녁에만 다섯 번을 들었어요.',
      '생일 핑계로 그 소리 좋은 펍을 빌렸습니다.\n이번엔 여러분이랑 같이 들으려고요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '오늘의 턴테이블',
        caption: '낡은 재킷 귀퉁이에 전 주인이 연필로 별을 세 개나 그려 뒀어요.',
        image: templateImageUrl('0c686fedd8a49902c47fe9f1.webp'),
      },
      { component: 'divider', height: 46, thickness: 2, color: '#253F91' },
      {
        component: 'timeline',
        title: '오늘의 트랙 리스트',
        items: [
          {
            time: '18:00',
            title: 'A면을 틀고 첫 잔',
          },
          {
            time: '18:30',
            title: '판을 뒤집고 생일 초 끄기',
          },
          {
            time: '19:00',
            title: '다음 음반 고르기',
          },
        ],
      },
      {
        component: 'calendar',
        title: '같이 듣는 날',
        template: 'calendarType3',
      },
      {
        component: 'gallery',
        title: '바늘을 내려놓는 자리',
        template: 'galleryType2',
        ratio: '4:3',
        images: [templateImageUrl('0c686fedd8a49902c47fe9f1.webp'), SHOWCASE_PHOTOS.clubTurntable],
      },
      {
        component: 'mealMenu',
        title: 'B면의 음료',
        subtitle: 'B-side Drinks',
        style: 'minimal',
        courses: [
          {
            name: '첫 잔',
            dishes: ['자몽 에이드', '콜드브루'],
          },
          {
            name: '곁들임',
            dishes: ['소금 팝콘과 견과'],
          },
        ],
      },
      { component: 'divider', height: 62, color: '#253F91' },
      {
        component: 'place',
        title: '청음실 입구',
        detail: '2층 문에 레코드 재킷을 걸어 둘게요. 계단으로 올라와 주세요.',
      },
      {
        component: 'transportation',
        title: '종로까지 오는 길',
        subwayLine: '1호선·3호선·5호선',
        subwayStation: '종로3가역',
        subwayExit: '15번 출구',
        subwayWalk: '종로3가역 15번 출구에서 종로를 따라 도보 6분입니다.',
        busRoutes: '종로3가 정류장에서 내리면 골목 입구가 바로 보여요.',
        parkingHours:
          '종로3가 공영주차장에 세우고 걸어서 5분쯤 오시면 돼요. 펍 앞에는 자리가 없어요.',
      },
      {
        component: 'dressCode',
        title: '단체 사진은 파란색으로',
        colors: ['#EDF1FC', '#253F91', '#1F2D51'],
        guidelines: [
          '청바지에 흰 티면 딱 좋아요. 저도 그렇게 입고 갈게요.',
        ],
      },
      {
        component: 'notice',
        preset: 'time',
        title: '두 번째 음반',
        heading: '재킷만 보고 골라요',
        image: SHOWCASE_PHOTOS.danceVinyl,
        message: '벽에 걸린 음반 세 장 중에서 제일 마음에 드는 표지 아래에 스티커를 붙여 주세요. 가장 많이 붙은 판을 틀게요.',
      },
      {
        component: 'faq',
        title: '청음회 안내',
        items: [
          {
            question: '집에 있는 음반을 가져가도 될까요?',
            answer:
              '네, 마지막 한 시간은 가져오신 음반을 걸 수 있게 비워 뒀어요.',
          },
          {
            question: '음악 소리가 클까요?',
            answer:
              '대화가 가능한 정도로만 틀어요. 조용히 듣고 싶은 분은 안쪽 소파 자리를 잡아 두었습니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '바늘이 올라가면 다 같이 사진 한 장 찍어요. 민혁 드림',
      },
    ],
  },
  {
    name: '레몬 타르트 클럽',
    description: '레몬빛 줄무늬와 타르트 사진으로 차린 햇살 가득한 점심 식탁.',
    palette: ['#FFF6C9', '#506521', '#293E30'],
    eyebrow: 'TARTE AU CITRON',
    heading: '레몬 타르트가 식기 전에',
    date: '2027-05-22',
    time: '12:00',
    venue: '어반 가든 · 정동',
    venueAddress: '서울 중구 정동길 12-15',
    venueLat: 37.5673854,
    venueLng: 126.9691349,
    venueTel: '02-777-2254',
    font: '고운 바탕',
    sectionStyle: 'rounded',
    id: 'showcase-33',
    poster: {
      filename: 'birthday_06',
      fontFamilies: [
        'Bodoni Moda',
        '고운 바탕',
        'SUIT',
      ],
    },
    bgmId: 'honey-in-blue',
    type: 'birthday',
    message: [
      '생일 아침에 레몬 타르트를 구울 거예요. 정원 테라스에 찬 레모네이드도 준비할 테니 점심 먹으러 와요.',
    ],
    sections: [
      {
        component: 'mealMenu',
        title: '레몬빛 식탁',
        subtitle: 'Birthday Lunch',
        style: 'bistro',
        courses: [
          {
            name: '첫 접시',
            dishes: ['레몬 리코타 샐러드'],
          },
          {
            name: '메인',
            dishes: ['바질 파스타'],
          },
          {
            name: '후식',
            dishes: ['레몬 타르트'],
          },
        ],
      },
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '한 조각 먼저',
        caption: '레몬 껍질을 곱게 갈아 올린 오늘의 생일 케이크예요.',
        image: SHOWCASE_PHOTOS.lemonTart,
      },
      { component: 'divider', height: 50, color: '#506521' },
      {
        component: 'calendar',
        title: '점심 약속',
        template: 'calendarType1',
      },
      {
        component: 'gallery',
        title: '타르트와 테라스',
        template: 'galleryType2',
        ratio: '4:3',
        images: [SHOWCASE_PHOTOS.lemonTart, SHOWCASE_PHOTOS.gardenSetting],
      },
      {
        component: 'place',
        title: '햇볕 드는 테라스',
        detail: '정동길에서 정원으로 들어와 오른쪽 긴 테이블로 오세요.',
      },
      {
        component: 'transportation',
        title: '정동까지 오는 길',
        subwayLine: '5호선',
        subwayStation: '서대문역',
        subwayExit: '5번 출구',
        subwayWalk: '서대문역 5번 출구에서 새문안로를 따라 도보 8분입니다.',
        busRoutes: '정동극장 앞 정류장에서 내리면 정원 입구가 보여요.',
        parkingHours:
          '정동길은 주차가 어려워요. 근처 공영주차장을 이용하시고 5분 걸어오세요.',
      },
      {
        component: 'timeline',
        title: '타르트가 나오는 순서',
        items: [
          {
            time: '12:00',
            title: '테라스에서 인사',
          },
          {
            time: '12:20',
            title: '레몬 타르트 자르기',
          },
          {
            time: '12:50',
            title: '햇살 아래 단체 사진',
          },
        ],
      },
      {
        component: 'dressCode',
        title: '테라스에서 편하게',
        colors: ['#FFF6C9', '#506521', '#293E30'],
        guidelines: ['햇볕 좋은 자리예요. 얇은 겉옷을 하나 챙겨 와요.'],
      },
      {
        component: 'notice',
        title: '햇살이 강한 날',
        heading: '모자 한 개면 충분해요',
        message:
          '테라스 자리라 낮 햇살이 들어옵니다. 모자나 선크림을 챙겨 오시면 더 편해요.',
        preset: 'clothes',
      },
      {
        component: 'faq',
        title: '점심 안내',
        items: [
          {
            question: '알레르기가 있으면 미리 알려야 하나요?',
            answer:
              '견과와 유제품을 쓰는 메뉴가 있어요. 오기 전에 편하게 말씀해 주시면 따로 준비하겠습니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '마지막 한 조각은 제일 늦게 오는 친구 몫으로 남겨 둘게요.',
      },
    ],
  },
  {
    name: '생일 심야극장',
    description: '버건디 벨벳과 절취선이 있는 티켓으로 꾸민 생일 상영회.',
    palette: ['#F8EEE2', '#792E39', '#38252A'],
    eyebrow: 'MIDNIGHT CINEMA',
    heading: '오늘의 주인공은 우리',
    date: '2027-07-17',
    time: '20:00',
    venue: '아트나인',
    venueAddress: '서울 동작구 동작대로 89 골든시네마타워 12층',
    venueLat: 37.4846218,
    venueLng: 126.9817002,
    font: 'SUIT',
    sectionStyle: 'paper',
    id: 'showcase-34',
    poster: {
      filename: 'birthday_07',
      fontFamilies: [
        'SUIT',
        'Anton',
        'Noto Serif KR',
        'Barlow Condensed',
      ],
    },
    bgmId: 'in-the-arms-of-a-violin',
    type: 'birthday',
    message: [
      '오래 좋아한 영화를 친구들과 다시 보고 싶어서 작은 극장을 빌렸어요. 생일 저녁, 팝콘은 제가 쏩니다.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'calendar',
        title: '상영 일시',
        template: 'calendarType8',
      },
      { component: 'divider', height: 40, thickness: 2, color: '#792E39' },
      {
        component: 'picture',
        title: '당신의 좌석',
        caption: '붉은 의자와 방금 튀긴 팝콘이 기다리고 있어요.',
        image: SHOWCASE_PHOTOS.birthdayCinema,
      },
      {
        component: 'gallery',
        title: '상영관 두 컷',
        template: 'galleryType7',
        ratio: '4:3',
        images: [SHOWCASE_PHOTOS.birthdayCinema, SHOWCASE_PHOTOS.redSeats],
      },
      {
        component: 'place',
        title: '표를 받는 곳',
        detail: '12층 매표대에서 민혁의 생일 상영회라고 말씀해 주세요.',
      },
      {
        component: 'transportation',
        title: '이수역에서 극장까지',
        subwayLine: '4호선·7호선',
        subwayStation: '이수역',
        subwayWalk:
          '이수역에서 동작대로를 따라 도보 4분입니다. 골든시네마타워 12층으로 올라오세요.',
        parkingHours:
          '건물 지하 주차장에 두 시간까지 무료로 세울 수 있어요. 매표대에서 도장을 받아 주세요.',
      },
      {
        component: 'mealMenu',
        title: '상영 전 매점',
        subtitle: 'Concession',
        style: 'bistro',
        courses: [
          {
            name: '매점 간식',
            dishes: ['카라멜 팝콘', '나초와 살사'],
          },
          {
            name: '마실 것',
            dishes: ['콜라와 탄산수'],
          },
        ],
      },
      { component: 'divider', height: 60, color: '#792E39' },
      {
        component: 'timeline',
        title: '오늘의 상영표',
        items: [
          {
            time: '20:00',
            title: '입장과 예고편',
          },
          {
            time: '20:15',
            title: '영화 상영',
          },
          {
            time: '22:00',
            title: '엔딩 크레디트와 생일 케이크',
          },
        ],
      },
      {
        component: 'notice',
        preset: 'time',
        title: '영화가 시작되면',
        heading: '휴대폰은 무음으로',
        message: '감상평은 엔딩 뒤에 준비한 엽서에 한 줄씩 남겨 줘요.',
      },
      {
        component: 'faq',
        title: '상영 안내',
        items: [
          {
            question: '몇 시에 상영이 시작하나요?',
            answer:
              '저녁 8시에 시작합니다. 15분 전까지 오시면 좌석을 편하게 고르실 수 있어요.',
          },
          {
            question: '무슨 영화인가요?',
            answer:
              '비밀입니다. 대신 예고편은 미리 보여 드릴게요. 좋아할 거라는 것만 약속할게요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '오늘의 엔딩 크레디트에는 여기 온 모두의 이름을 적을게요.',
      },
    ],
  },
  {
    name: '꽃시장 브런치',
    description: '꽃 한 다발과 갓 구운 빵 사진을 실은 플로리스트의 주문서.',
    palette: ['#FBF0F0', '#7C4355', '#403E38'],
    eyebrow: 'FLOWER MARKET',
    heading: '생일 꽃다발을 함께 묶어요',
    date: '2027-04-24',
    time: '10:30',
    venue: '미니말레 커피뢰스터 · 양재본점',
    venueAddress: '서울 서초구 강남대로10길 32',
    venueLat: 37.4688276,
    venueLng: 127.0412108,
    venueTel: '02-6104-4239',
    font: 'Noto Serif KR',
    sectionStyle: 'plain',
    id: 'showcase-35',
    poster: {
      filename: 'birthday_08',
      fontFamilies: [
        'Cormorant Garamond',
        '고운 바탕',
        'SUIT',
      ],
    },
    bgmId: 'before-the-first-light',
    type: 'birthday',
    message: [
      '새벽 꽃시장에서 고른 꽃을 한 통 가득 가져올게요. 빵을 나눠 먹고 집에 갈 때는 다 같이 꽃 한 다발씩 안고 가요.',
    ],
    sections: [
      {
        component: 'picture',
        title: '아침에 골라 온 꽃',
        caption: '오늘은 라넌큘러스와 양귀비를 주인공으로 골랐어요.',
        image: SHOWCASE_PHOTOS.flowerMarket,
      },
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      { component: 'divider', height: 56, color: '#7C4355' },
      {
        component: 'mealMenu',
        title: '꽃 옆의 브런치',
        subtitle: 'Morning Table',
        style: 'bistro',
        courses: [
          {
            name: '빵과 과일',
            dishes: ['버터 브리오슈', '제철 딸기'],
          },
          {
            name: '마실 것',
            dishes: ['밀크티', '귤 주스'],
          },
        ],
      },
      {
        component: 'calendar',
        title: '꽃시장에서 만날 시간',
        template: 'calendarType1',
      },
      {
        component: 'timeline',
        title: '오전의 할 일',
        items: [
          {
            time: '10:30',
            title: '브런치 차리기',
          },
          {
            time: '11:00',
            title: '생일 촛불 불기',
          },
          {
            time: '11:20',
            title: '꽃다발 묶기',
          },
        ],
      },
      {
        component: 'gallery',
        title: '꽃과 테이블',
        template: 'galleryType2',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.flowerMarket,
          SHOWCASE_PHOTOS.gardenWateringCan,
        ],
      },
      {
        component: 'notice',
        title: '꽃과 함께 오세요',
        heading: '한 송이면 충분해요',
        message:
          '오시는 길에 좋아하는 꽃 한 송이를 들고 오시면 테이블에 함께 꽂아 둘게요.',
        preset: 'party',
      },
      { component: 'divider', height: 44, color: '#7C4355' },
      {
        component: 'place',
        title: '카페 자리',
        detail: '꽃시장에서 도보 5분, 미니말레 안쪽 긴 테이블을 잡아 두었어요.',
      },
      {
        component: 'transportation',
        title: '양재까지 오는 길',
        subwayLine: '신분당선',
        subwayStation: '양재시민의숲역',
        subwayWalk:
          '양재시민의숲역에서 강남대로10길로 들어와 도보 12분입니다. 꽃시장을 지나 오면 길이 더 짧아요.',
        busRoutes: '양재꽃시장 정류장에서 내리면 도보 3분입니다.',
        parkingHours:
          '카페 앞 주차는 두 대까지예요. 꽃시장 공영주차장에 세우셔도 가까워요.',
      },
      {
        component: 'dressCode',
        title: '꽃가루가 묻어도 좋은 옷',
        colors: ['#FBF0F0', '#7C4355', '#403E38'],
        guidelines: [
          '꽃을 다듬다 보면 옷에 물이 튀어요. 밝은 색보다는 편한 옷이 좋아요.',
        ],
      },
      {
        component: 'faq',
        title: '브런치 안내',
        items: [
          {
            question: '우유가 들어가지 않는 메뉴도 있나요?',
            answer:
              '브리오슈에는 버터가 들어가요. 미리 연락 주시면 다른 빵을 준비할게요. 음료는 귤 주스로 고르실 수 있어요.',
          },
          {
            question: '아이도 꽃다발을 만들어 볼 수 있나요?',
            answer:
              '그럼요. 작은 손으로 묶기 좋게 줄기를 짧게 잘라서 아이 자리에 놓아둘게요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '같은 꽃도 묶는 사람마다 다를 테니, 단체사진을 꼭 남겨요.',
      },
    ],
  },
  {
    name: '별 아래 생일 캠프',
    description: '솔숲 랜턴 사진과 능선 일러스트를 조합한 캠핑 패치 초대장.',
    palette: ['#F4F0DE', '#405744', '#253D36'],
    eyebrow: 'BIRTHDAY BASECAMP',
    heading: '모닥불 옆 한 자리',
    date: '2027-10-09',
    time: '17:30',
    venue: '자라섬캠핑장',
    venueAddress: '경기 가평군 가평읍 자라섬로 60',
    venueLat: 37.8208779,
    venueLng: 127.5210562,
    venueTel: '031-8078-8028',
    font: 'LINESeedKR',
    sectionStyle: 'outlined',
    id: 'showcase-36',
    poster: {
      filename: 'birthday_09',
      fontFamilies: [
        'SUIT',
        'LINESeedKR',
        '고운 바탕',
      ],
    },
    bgmId: 'slow-afternoon-light',
    type: 'birthday',
    message: [
      '올해는 별이 보이는 곳에서 생일을 보낼래요. 솔숲 사이트에 랜턴을 달고 따뜻한 수프를 올려 둘게요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'countdown',
        title: '캠프까지 남은 날',
        onDayMessage: '오늘, 모닥불에 불을 붙입니다.',
        afterMessage: '별까지 함께 봐 줘서 고마워요.',
      },
      {
        component: 'place',
        title: '캠프 집결지',
        detail: '자라섬 입구에서 랜턴이 걸린 텐트를 찾아 주세요.',
      },
      {
        component: 'transportation',
        title: '자라섬까지',
        subwayLine: '경춘선·ITX',
        subwayStation: '가평역',
        subwayExit: '1번 출구',
        subwayWalk:
          '가평역에서 자라섬까지 도보 25분입니다. 행사 당일에는 가평역 1번 출구에서 셔틀을 두 번 운행해요.',
        shuttleStop: '가평역 1번 출구 앞',
        shuttleInterval: '17:00 · 18:00 두 번',
        parkingHours:
          '자라섬 주차장에 차를 세우고 입구 안내판을 따라 걸어오세요. 사이트까지 5분입니다.',
      },
      {
        component: 'timeline',
        title: '캠프의 저녁',
        items: [
          {
            time: '17:30',
            title: '랜턴 켜고 자리 잡기',
          },
          {
            time: '18:10',
            title: '모닥불 앞 저녁',
          },
          {
            time: '19:00',
            title: '별 보며 케이크',
          },
        ],
      },
      {
        component: 'calendar',
        title: '해 지기 전 만나요',
        template: 'calendarType2',
      },
      {
        component: 'picture',
        title: '밤을 밝힐 자리',
        caption: '랜턴을 켜 둔 상자 옆에 의자를 놓아두었어요.',
        image: SHOWCASE_PHOTOS.birthdayCamp,
      },
      {
        component: 'gallery',
        title: '솔숲의 두 장면',
        template: 'galleryType1',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.birthdayCamp,
          SHOWCASE_PHOTOS.summerWildflowers,
        ],
      },
      {
        component: 'dressCode',
        title: '숲의 저녁 차림',
        colors: ['#F4F0DE', '#405744', '#253D36'],
        guidelines: [
          '해가 지면 쌀쌀해요. 따뜻한 겉옷과 발을 덮는 신발이 편해요.',
        ],
      },
      {
        component: 'mealMenu',
        title: '모닥불 저녁',
        subtitle: 'Camp Supper',
        style: 'bistro',
        courses: [
          {
            name: '저녁',
            dishes: ['감자 수프', '구운 옥수수'],
          },
          {
            name: '간식',
            dishes: ['마시멜로', '핫초코'],
          },
        ],
      },
      {
        component: 'notice',
        title: '밤 공기가 차요',
        heading: '긴 소매 하나 챙겨 주세요',
        message:
          '해가 지면 솔숲 바람이 차갑습니다. 따뜻한 겉옷과 편한 신발을 준비해 주세요.',
        preset: 'clothes',
      },
      {
        component: 'faq',
        title: '캠프 준비물',
        items: [
          {
            question: '텐트는 챙겨야 하나요?',
            answer:
              '큰 텐트와 테이블은 준비해 두었어요. 앉기 편한 담요나 방석 하나만 챙겨 오시면 충분합니다.',
          },
          {
            question: '비가 오면 어떻게 하나요?',
            answer:
              '비가 와도 그대로 진행해요. 큰 캐노피 아래에서 저녁을 먹고, 별 대신 랜턴 불빛을 보며 케이크를 자를게요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '별이 뜨면 따뜻한 컵을 들고 같이 올려다봐요.',
      },
    ],
  },
  {
    name: '한 해의 마지막 식탁',
    description: '촛불과 와인, 집에서 차리는 작은 송년 저녁 초대장.',
    palette: ['#F8F3EA', '#FA7564', '#000000'],
    eyebrow: 'A YEAR-END DINNER',
    heading: '한 해의 마지막 식탁',
    date: '2026-12-20',
    time: '19:00',
    venue: '연남동 작은 식탁',
    venueAddress: '서울특별시 마포구 동교로 233',
    venueLat: 37.5609199,
    venueLng: 126.9240616,
    font: '고운 바탕',
    bodyFont: 'LINESeedKR',
    sectionStyle: 'paper',
    id: 'showcase-49',
    poster: {
      filename: 'birthday_13',
      fontFamilies: [
        '고운 바탕',
      ],
    },
    bgmId: 'december-music-box',
    type: 'birthday',
    message: [
      '겨울마다 군밤을 사 오면\n집에 올 때쯤 봉지가 거의 비어 있어요.',
      '이번엔 두 봉지 사다가 한 봉지는 꼭 남겨 둘게요.\n여러분한테 밤 수프를 끓여 주기로 했으니까요.',
      '{{eventDate}} 저녁, 올해 제 생일은\n우리 집에서 송년회랑 같이 해요.',
      '오실 수 있는 분은 {{eventDate-10}}까지 알려 주세요.',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'countdown',
        title: '우리의 마지막 식탁',
        onDayMessage: '오늘, 식탁에 앉아 주셔서 고맙습니다.',
        afterMessage: '밤 수프 한 그릇씩 비워 주셔서 기뻤어요. 또 놀러 오세요.',
      },
      {
        component: 'calendar',
        title: '일시',
        subTitle: 'DATE & TIME',
        template: 'calendarType7',
      },
      {
        component: 'place',
        title: '오시는 곳',
        subTitle: 'LOCATION',
        detail: '초록 문, 2층 (자세한 위치는 개별로 알려드릴게요)',
        address: '서울특별시 마포구 동교로 233',
        lat: 37.5609199,
        lng: 126.9240616,
      },
      {
        component: 'transportation',
        title: '연남동까지 오는 길',
        subwayLine: '2호선·경의중앙선·공항철도',
        subwayStation: '홍대입구역',
        subwayExit: '3번 출구',
        subwayWalk:
          '홍대입구역 3번 출구에서 동교로를 따라 도보 10분입니다. 초록 문이 보이면 2층으로 올라와 주세요.',
        busRoutes: '동교동삼거리 정류장에서 내리면 골목 입구가 바로 보여요.',
        parkingHours:
          '집 앞은 주차가 어려워요. 가까운 공영주차장에서 걸어서 3분이에요.',
      },
      {
        component: 'timeline',
        title: '저녁의 순서',
        items: [
          {
            time: '18:30',
            title: '도착',
            description: '문 열어 둡니다. 와인 한 잔 먼저.',
          },
          {
            time: '19:00',
            title: '저녁 시작',
            description: '전채부터 천천히. 따뜻할 때 드세요.',
          },
          {
            time: '20:30',
            title: '식탁 위 이야기',
            description: '디저트와 함께, 한 해에 하고 싶었던 말들.',
          },
          {
            time: '22:00',
            title: '마무리',
            description: '택시 잡아 드릴게요. 늦게까지 계셔도 괜찮습니다.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '저녁 메뉴',
        subtitle: 'Dinner Menu',
        style: 'tasting',
        note: '와인은 집에 있는 걸로 꺼내 놓았어요. 마실 것 하나씩 가져오셔도 좋습니다.',
        courses: [
          {
            name: '앞접시',
            dishes: [{ name: '밤 크림 수프', description: '군밤과 트러플 오일' }],
          },
          {
            name: '메인',
            dishes: [
              { name: '소갈비 스튜', description: '뿌리채소와 함께, 따뜻하게' },
            ],
          },
          {
            name: '디저트',
            dishes: [{ name: '귤 크렘 브릴레', description: '제철 귤과 생크림' }],
          },
        ],
      },
      {
        component: 'gallery',
        title: '갤러리',
        subTitle: 'GALLERY',
        template: 'galleryType1',
        ratio: '3:4',
        images: [
          templateImageUrl('9de6678722c88832903e089c.jpg'),
          templateImageUrl('b9b2ac9461e67094849e62f7.jpg'),
        ],
      },
      {
        component: 'dressCode',
        title: '옷차림',
        colors: ['#F1DED9', '#E5E7EB', '#E1EBDD'],
        guidelines: [
          '편한 옷으로 오세요. 바닥에 앉을 수도 있으니 따뜻한 양말 하나 챙겨 주세요.',
        ],
      },
      {
        component: 'faq',
        title: '궁금할 만한 것들',
        items: [
          {
            question: '몇 시까지 있으면 되나요?',
            answer:
              '편한 시간에 오셔서 편한 시간에 가시면 돼요. 늦게까지 계셔도 괜찮습니다.',
          },
          {
            question: '뭘 가져가면 좋을까요?',
            answer: '손은 비우고 오셔도 좋아요. 마실 것 하나씩 챙겨 오시면 더 좋고요.',
          },
          {
            question: '주차는 어떻게 하나요?',
            answer: '골목엔 자리가 잘 없어요. 버스나 택시로 오시는 걸 추천합니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '{{eventDate}}, 식탁에서 기다릴게요.',
      },
    ],
  },
  {
    name: '예순 번째 겨울',
    description:
      '어머니의 예순 번째 생일. 북촌 골목 안 한식당의 작은 방에 가족 여덟이 앉는 저녁 초대장.',
    tags: ['환갑', '예순', '가족 모임', '겨울'],
    palette: ['#1C1613', '#B8664C', '#F3E9D8'],
    eyebrow: 'A SIXTIETH WINTER',
    heading: '예순 번째 겨울',
    date: '2026-12-26',
    time: '18:00',
    venue: '북촌 · 한식당 소반',
    venueAddress: '서울 종로구 북촌로5길 12',
    venueLat: 37.5823,
    venueLng: 126.9849,
    font: '고운 바탕',
    bodyFont: '나눔 스퀘어 네오',
    sectionStyle: 'paper',
    id: 'showcase-80',
    poster: {
      filename: 'birthday_15',
      fontFamilies: [
        '나눔 스퀘어 네오',
        'Hahmlet',
        '고운 바탕',
      ],
    },
    bgmId: 'quiet-step-to-forever',
    type: 'birthday',
    message: [
      '{{eventDate:weekday}} 저녁 여섯 시, 북촌 골목 안 한식당의 작은 방 하나를 빌렸습니다. 어머니의 예순 번째 생일을 가족끼리 조용히 앉아 보려 합니다.',
      '어머니는 큰 자리를 좋아하지 않으십니다. 그래서 사람도 여덟 명, 목소리도 크지 않은 방으로 골랐습니다. 대신 예순 해 동안 우리 집 밥상에 올랐던 것들을 한 상에 올리기로 했어요.',
      '하고 싶은 말이 있다면 길지 않게 준비해 주세요. 손주들 노래도 한 곡 있습니다. 어머니는 아직 아무것도 모르고 계시고, 그날 저녁에만 알게 하려 합니다.',
      '이번 주 안으로 오실 수 있는지 알려 주세요. 방과 상을 그 수에 맞춰 잡겠습니다. 늦으셔도 괜찮습니다. — 큰딸 미경',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '문을 열면',
        image: SHOWCASE_PHOTOS.yesunDoor,
        caption:
          '골목 끝의 나무 문. 저녁 여섯 시가 되면 안쪽에서 불을 켜 두겠습니다.',
      },
      {
        component: 'calendar',
        title: '저녁 시간',
        template: 'calendarType9',
      },
      {
        component: 'countdown',
        title: '방이 데워지는 동안',
        onDayMessage: '오늘 저녁, 상을 차려 두었습니다.',
        afterMessage: '함께 앉아 주셔서 고맙습니다.',
      },
      {
        component: 'myFamily',
        title: '이 집 식구들',
        members: [
          { relation: '어머니', name: '정옥' },
          { relation: '큰딸', name: '미경' },
          { relation: '아들', name: '상우' },
          { relation: '막내', name: '미래' },
          { relation: '손주', name: '서준' },
          { relation: '손주', name: '서연' },
        ],
        message:
          '아버지가 돌아가신 뒤로 어머니는 생일을 그냥 넘기셨습니다. 올해는 그러지 않으려고 합니다.',
      },
      {
        component: 'timeline',
        title: '저녁의 순서',
        items: [
          {
            time: '17:40',
            title: '먼저 도착',
            description:
              '미경과 상우가 먼저 가서 방과 상을 살핍니다. 촛불은 어머니가 들어오실 때 켭니다.',
          },
          {
            time: '18:00',
            title: '어머니 도착',
            description:
              '작은 방 문을 열면 촛불 하나와 상 하나뿐입니다. 박수는 준비하지 않았습니다.',
          },
          {
            time: '18:20',
            title: '첫 상',
            description:
              '전과 나물, 수정과 한 잔. 어머니가 먼저 드시면 저희가 따라 앉습니다.',
          },
          {
            time: '19:00',
            title: '편지와 노래',
            description:
              '손주들 노래 한 곡, 그다음 각자 한 줄씩. 길게 말하면 어머니가 더 불편해하십니다.',
          },
          {
            time: '19:40',
            title: '수라상',
            description:
              '갈비찜과 잡채, 조기구이. 어머니가 좋아하시는 것들로만 짰습니다.',
          },
          {
            time: '20:30',
            title: '떡과 사진',
            description:
              '백설기를 자르고 마당에서 한 장 찍습니다. 사진은 어머니가 제일 싫어하시는 시간입니다.',
          },
          {
            time: '21:00',
            title: '마무리',
            description:
              '택시는 저희가 잡습니다. 어머니는 아홉 시쯤 먼저 들어가셔도 괜찮습니다.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '그날의 상',
        subtitle: 'Dinner Menu',
        style: 'classic',
        courses: [
          {
            name: '첫 상',
            dishes: [
              { name: '모둠전', description: '호박과 동태, 얇게 부쳐서' },
              { name: '도라지·고사리 나물', description: '참기름만 조금' },
            ],
          },
          {
            name: '수라상',
            dishes: [
              { name: '소갈비찜', description: '밤과 대추를 넣고 오래 졸입니다' },
              { name: '잡채', description: '어머니가 좋아하시는 것만 넣었습니다' },
              { name: '조기구이', description: '소금만 해서 노릇하게' },
              { name: '겨울 나물과 나박김치' },
            ],
          },
          {
            name: '마무리 상',
            dishes: [
              { name: '백설기와 강정', description: '동네 떡집에 미리 주문했습니다' },
              { name: '유자차' },
            ],
          },
        ],
        note: '어머니가 드시지 못하는 것이 있으면 미리 알려 주세요. 간은 평소보다 심심하게 맞춰 달라고 했습니다.',
      },
      {
        component: 'gallery',
        title: '우리 집 밥상',
        subTitle: 'AT OUR TABLE',
        template: 'galleryType4',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.yesunSang,
          SHOWCASE_PHOTOS.yesunBanchan,
          SHOWCASE_PHOTOS.yesunTteok,
          SHOWCASE_PHOTOS.yesunJeon,
        ],
      },
      {
        component: 'notice',
        title: '알아두실 점',
        heading: '작은 방이라',
        preset: 'time',
        message: [
          {
            label: '시간',
            body: '여섯 시에 맞춰 문을 엽니다. 다섯 시 사십 분부터 준비하고 있으니 일찍 오셔도 괜찮습니다.',
          },
          {
            label: '사진',
            body: '사진은 마당에서 한 장만 찍습니다. 어머니가 사진을 싫어하셔서 오래는 못 찍습니다.',
          },
          {
            label: '선물',
            body: '선물은 받지 않습니다. 대신 어머니께 한 줄 적어 오시면 모아 두었다가 나중에 드립니다.',
          },
        ],
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 골목 안쪽 나무 문, 2층',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '3호선',
        subwayStation: '안국역',
        subwayExit: '2번 출구',
        subwayWalk:
          '안국역 2번 출구에서 북촌로를 따라 8분. 골목이 좁으니 천천히 오세요.',
        busRoutes: '재동초등학교 정류장 · 7025, 7212',
        parkingHours: '골목 안은 주차가 어렵습니다.',
        alternativeParking: '북촌 공영주차장 (도보 5분, 유료)',
      },
      {
        component: 'checklist',
        title: '오시기 전에',
        description: '방과 상을 세려고 미리 여쭙습니다.',
        items: [
          {
            label: '참석 여부',
            note: '{{eventDate-6}}까지 알려 주세요. 어른 수만 세면 됩니다.',
          },
          {
            label: '한 줄 편지',
            note: '어머니께 전하고 싶은 말을 짧게 적어 오세요. 크게 읽지는 않습니다.',
          },
          {
            label: '옷차림',
            note: '방바닥에 앉습니다. 편한 옷과 따뜻한 양말을 권합니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '문 열어 두겠습니다. 여섯 시에 뵙겠습니다. — 미경 · 상우 · 미래',
      },
    ],
  },
];
