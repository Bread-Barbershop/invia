import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

export const firstBirthdayCollection: ShowcaseInvitation[] = [
  {
    name: '비단에 담은 첫돌',
    description: '비단 조각보의 오방색 띠와 한복 사진을 담은 돌상 초대장.',
    palette: ['#F9F3E7', '#8A3932', '#302F29'],
    eyebrow: 'FIRST DOL',
    heading: '민준이의 첫 돌상',
    date: '2027-02-20',
    time: '12:00',
    venue: '예담헌 한옥스튜디오',
    venueAddress: '서울 종로구 북촌로11길 118',
    venueLat: 37.5839381,
    venueLng: 126.9848064,
    venueTel: '1544-6867',
    font: '고운 바탕',
    sectionStyle: 'paper',
    id: 'showcase-25',
    poster: {
      filename: 'firstBirthday_03',
      fontFamilies: [
        '고운 바탕',
        'SUIT',
      ],
    },
    bgmId: 'warm-hands-long-table',
    type: 'firstBirthday',
    message: [
      '민준이에게 첫 한복을 입히고 작은 상을 차립니다. 실타래와 붓 중 무엇을 먼저 잡을지, 사랑채에서 함께 지켜봐 주세요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      { component: 'divider', height: 66, color: '#8A3932' },
      {
        component: 'myChild',
        title: '처음 한복을 입은 날',
        name: '민준',
        birthday: '2026.02.20',
        message:
          '옷고름을 매어 주면 손뼉부터 쳐요. 오늘은 그 작은 손으로 돌잡이도 합니다.',
        image: SHOWCASE_PHOTOS.dolHanbokChild,
      },
      {
        component: 'calendar',
        title: '첫돌 잔칫날',
        template: 'calendarType7',
      },
      {
        component: 'timeline',
        title: '사랑채의 잔치 순서',
        items: [
          {
            time: '12:00',
            title: '가족 인사와 기념사진',
          },
          {
            time: '12:20',
            title: '민준이의 돌잡이',
          },
          {
            time: '12:40',
            title: '돌상 떡을 나누는 점심',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '첫돌 상차림',
        subtitle: 'Dol Table',
        style: 'classic',
        courses: [
          {
            name: '식사',
            dishes: ['소고기 미역국', '잡채'],
          },
          {
            name: '답례떡',
            dishes: ['백설기', '수수팥떡'],
          },
        ],
      },
      {
        component: 'gallery',
        title: '비단보에 싼 첫돌 사진',
        template: 'galleryType7',
        ratio: '4:3',
        images: [SHOWCASE_PHOTOS.dolHanbokChild, SHOWCASE_PHOTOS.hanbokBojagi],
      },
      { component: 'divider', height: 56, color: '#8A3932' },
      {
        component: 'place',
        title: '사랑채로 오시는 길',
        detail: '대문을 들어와 마당을 지나면 왼편 사랑채에 돌상이 있어요.',
      },
      {
        component: 'transportation',
        title: '북촌까지 오시는 길',
        subwayLine: '3호선',
        subwayStation: '안국역',
        subwayExit: '2번 출구',
        subwayWalk:
          '안국역 2번 출구에서 북촌로를 따라 도보 약 16분입니다. 재동초등학교를 지나 북촌로11길로 접어들면 왼쪽에 예담헌 대문이 보여요.',
        busRoutes: '북촌한옥마을 정류장에서 내리면 도보 5분입니다.',
        parkingHours:
          '골목 안에는 차를 세울 수 없어요. 북촌 공영주차장에 주차하시고 3분만 걸어오세요.',
      },
      {
        component: 'dressCode',
        title: '한복 입고 오셔도 좋아요',
        colors: ['#F9F3E7', '#8A3932', '#302F29'],
        guidelines: [
          '아이와 함께 오시면 편한 옷도 환영해요. 마당에서 사진 찍기 좋은 자리를 안내해 드릴게요.',
        ],
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message: '참석이 어려우신 분들의 마음만으로도 충분히 감사합니다.',
        groups: [
          {
            name: '민준이 부모',
            accounts: [
              {
                name: '김수연',
                bank: '우리은행',
                account: '110-000-000000',
              },
            ],
          },
        ],
      },
      {
        component: 'faq',
        title: '돌잔치에 오시기 전',
        items: [
          {
            question: '한복을 입고 와도 될까요?',
            answer:
              '네, 편하게 입고 오세요. 사랑채 마당에서 사진 찍기 좋은 자리를 안내해 드릴게요.',
          },
          {
            question: '아이 의자는 있나요?',
            answer:
              '유아 의자와 기저귀 교환대가 준비되어 있어요. 잠든 아이를 눕힐 방도 하나 비워 두었습니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '돌상에 올린 실타래처럼 오래오래 이어질 인연에 감사드립니다. 민준이네 올림',
      },
    ],
  },
  {
    name: '사과밭 첫 소풍',
    description: '사과 상자 라벨과 초록 격자무늬로 꾸민 과수원 소풍.',
    palette: ['#FFF4D9', '#883529', '#334A2F'],
    eyebrow: 'ORCHARD PICNIC',
    heading: '민준이의 사과밭으로',
    date: '2027-09-11',
    time: '11:00',
    venue: '행복한사과 체험농원',
    venueAddress: '경기 용인시 처인구 삼가동 411-76',
    venueLat: 37.2348132,
    venueLng: 127.1590088,
    venueTel: '010-3060-3077',
    font: 'LINESeedKR',
    sectionStyle: 'rounded',
    id: 'showcase-26',
    poster: {
      filename: 'firstBirthday_04',
      fontFamilies: [
        'DM Serif Display',
        'LINESeedKR',
        'SUIT',
        '고운 바탕',
      ],
    },
    bgmId: 'before-the-first-light',
    type: 'firstBirthday',
    message: [
      '사과가 빨갛게 익을 무렵 민준이가 한 살이 됩니다. 나무 그늘에 돗자리를 펴고 도시락을 같이 열어요.',
    ],
    sections: [
      {
        component: 'picture',
        title: '사과나무 아래에서',
        caption: '처음 만져 본 사과를 한참이나 놓지 않던 오후예요.',
        image: SHOWCASE_PHOTOS.dolOrchardChild,
      },
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'calendar',
        title: '소풍 가는 날',
        template: 'calendarType2',
      },
      {
        component: 'timeline',
        title: '소풍 시간표',
        items: [
          {
            time: '11:00',
            title: '사과나무 아래 가족사진',
          },
          {
            time: '11:30',
            title: '도시락 열기와 돌잡이',
          },
          {
            time: '12:00',
            title: '축하 카드 읽기',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '소풍 바구니',
        subtitle: 'Picnic Basket',
        style: 'bistro',
        courses: [
          {
            name: '도시락',
            dishes: ['달걀 샌드위치', '구운 채소'],
          },
          {
            name: '후식',
            dishes: ['사과 콤포트'],
          },
        ],
      },
      {
        component: 'gallery',
        title: '과수원의 오후 두 장',
        template: 'galleryType5',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.dolOrchardChild,
          SHOWCASE_PHOTOS.summerWildflowers,
        ],
      },
      {
        component: 'dressCode',
        title: '잔디에 앉기 편한 옷',
        colors: ['#FFF4D9', '#883529', '#334A2F'],
        guidelines: ['편한 신발과 햇빛을 가려 줄 모자를 챙겨 주세요.'],
      },
      {
        component: 'place',
        title: '돗자리가 있는 곳',
        detail:
          '과수원 입구의 사과 바구니 앞에서 만나요. 넓은 돗자리는 저희가 펴 둘게요.',
      },
      {
        component: 'transportation',
        title: '용인 과수원까지',
        subwayLine: '경전철 에버라인',
        subwayStation: '삼가역',
        subwayExit: '1번 출구',
        subwayWalk:
          '삼가역에서 과수원까지 걷는 길이 30분쯤 됩니다. 아이와 함께라면 택시를 권해요. 5분이면 도착해요.',
        busRoutes: '신논현역에서 5001B번 버스로 삼가역 하차.',
        parkingHours:
          '과수원 앞 마당에 주차할 수 있어요. 내비게이션에 행복한사과 체험농원을 찍고 오세요.',
      },
      {
        component: 'faq',
        title: '소풍 준비물',
        items: [
          {
            question: '돗자리는 챙겨야 하나요?',
            answer:
              '큰 돗자리는 준비해 두었어요. 아이가 앉을 작은 담요만 하나 가져와 주세요.',
          },
          {
            question: '사과를 따 볼 수 있나요?',
            answer:
              '소풍 뒤에 아이 손 닿는 낮은 가지에서 한두 개씩 따 보기로 했어요. 농장 주인분이 가위 사용법을 알려 주십니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '빈 바구니에 오늘의 웃음을 가득 담아 갈게요. 민준이네 드림',
      },
    ],
  },
  {
    name: '꼬마 선장의 항해일지',
    description: '파란 항로와 출항 도장을 찍은 아기 선장의 승선권.',
    palette: ['#EFF6F5', '#204C70', '#1C384A'],
    eyebrow: 'LITTLE VOYAGER',
    heading: '첫 항해에 함께 타세요',
    date: '2027-06-12',
    time: '14:00',
    venue: '서울마리나클럽 · 요트하우스',
    venueAddress: '서울 영등포구 여의서로 160',
    venueLat: 37.5347754,
    venueLng: 126.9115319,
    venueTel: '02-2088-4015',
    font: 'SUIT',
    sectionStyle: 'outlined',
    id: 'showcase-27',
    poster: {
      filename: 'firstBirthday_05',
      fontFamilies: [
        'SUIT',
        'Noto Serif KR',
        'Barlow Condensed',
        '고운 바탕',
      ],
    },
    bgmId: 'little-star-parade',
    type: 'firstBirthday',
    message: [
      '나무 배를 꼭 쥔 우리 집 꼬마 선장이 첫 항해를 시작합니다. 요트하우스에서 선원 여러분을 기다릴게요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'countdown',
        title: '출항까지 남은 날',
        onDayMessage: '오늘, 민준이가 첫 항해를 시작합니다.',
        afterMessage: '함께 타 주셔서 고마워요, 선원 여러분.',
      },
      {
        component: 'timeline',
        title: '선장의 항해일지',
        items: [
          {
            time: '14:00',
            title: '승선 기념 가족사진',
          },
          {
            time: '14:20',
            title: '꼬마 선장의 돌잡이',
          },
          {
            time: '14:45',
            title: '케이크와 간식',
          },
        ],
      },
      {
        component: 'myChild',
        title: '한 살짜리 선장님',
        name: '민준',
        birthday: '2026.06.12',
        message: '작은 배를 밀어 주면 파도 소리를 흉내 내며 방긋 웃어요.',
        image: SHOWCASE_PHOTOS.dolSailboatChild,
      },
      {
        component: 'calendar',
        title: '출항 시각',
        template: 'calendarType8',
      },
      {
        component: 'mealMenu',
        title: '승선 뒤의 간식',
        subtitle: 'Galley Snack',
        style: 'minimal',
        courses: [
          {
            name: '갑판 간식',
            dishes: ['버터 쿠키와 계절 과일'],
          },
          {
            name: '마실 것',
            dishes: ['사과 주스와 보리차'],
          },
        ],
      },
      {
        component: 'place',
        title: '승선하는 곳',
        detail: '마리나 2층 라운지에서 이름이 적힌 승선권을 드려요.',
      },
      {
        component: 'transportation',
        title: '여의도 마리나까지',
        subwayLine: '5호선·9호선',
        subwayStation: '여의도역',
        subwayExit: '3번 출구',
        subwayWalk:
          '여의도역에서 한강공원 방향으로 걸으면 30분쯤 걸어요. 행사 당일에는 여의도역 3번 출구에서 셔틀을 운행합니다.',
        shuttleStop: '여의도역 3번 출구 앞',
        shuttleInterval: '30분 간격 · 13:00~14:00',
        parkingHours:
          '마리나 주차장을 이용하시고 접수대에서 차량 번호를 말씀해 주세요.',
      },
      {
        component: 'notice',
        preset: 'time',
        title: '함께 만드는 항해도',
        heading: '방명록에 물결을 그려 주세요',
        message:
          '푸른 잉크로 한 줄씩 남겨 주시면 민준이 항해일지에 붙여 둘게요.',
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message: '멀리서 마음 보내 주시는 분들을 위해 계좌를 남겨 둡니다.',
        groups: [
          {
            name: '민준이 부모',
            accounts: [
              {
                name: '이현우',
                bank: '국민은행',
                account: '110-000-000000',
              },
            ],
          },
        ],
      },
      {
        component: 'faq',
        title: '승선 안내',
        items: [
          {
            question: '아이와 함께 타도 괜찮을까요?',
            answer:
              '물론입니다. 입구에서 승선권을 보여 주시면 유모차를 둘 자리와 좌석을 함께 안내해 드려요.',
          },
          {
            question: '배를 직접 탈 수 있나요?',
            answer:
              '이번 잔치는 요트하우스에서 열려요. 사진을 위한 배는 데크에 세워 두고, 아이들이 만져 볼 수 있게 해 두었습니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '민준이의 항해에 든든한 선원이 되어 주셔서 감사합니다.',
      },
    ],
  },
  {
    name: '달빛 자장가',
    description: '쪽빛 밤하늘에 별자리를 수놓고 포근한 잠자리 사진을 담았어요.',
    palette: ['#F2EFF7', '#635179', '#332B48'],
    eyebrow: 'LUNAR LULLABY',
    heading: '달님에게 들려줄 첫 생일',
    date: '2027-01-16',
    time: '17:00',
    venue: '더 루프 서울 · 달빛 라운지',
    venueAddress: '서울 중구 명동2가 2-23 8층',
    venueLat: 37.5637492,
    venueLng: 126.9854222,
    venueTel: '010-6556-0230',
    font: '고운 바탕',
    sectionStyle: 'plain',
    id: 'showcase-28',
    poster: {
      filename: 'firstBirthday_06',
      fontFamilies: [
        'Cormorant Garamond',
        '고운 바탕',
        'SUIT',
      ],
    },
    bgmId: 'softly-we-begin',
    type: 'firstBirthday',
    message: [
      '잠들기 전에 불러 주던 노래를 오늘은 함께 흥얼거리고 싶어요. 작은 별 하나가 첫 생일을 맞는 저녁입니다.',
    ],
    sections: [
      {
        component: 'myChild',
        title: '민준이가 잠드는 법',
        name: '민준',
        birthday: '2026.01.16',
        message: '별 무늬 이불 끝을 쥐면 금세 편안한 표정이 돼요.',
        image: SHOWCASE_PHOTOS.dolMoonlampChild,
      },
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'notice',
        preset: 'time',
        title: '민준이에게 별을 선물해요',
        heading: '별 모양 카드에 한마디',
        message:
          '저녁 식사 전, 카드에 짧은 자장가나 덕담을 적어 주세요. 부모가 모아 한 권의 그림책으로 엮을게요.',
      },
      { component: 'divider', height: 72, color: '#635179' },
      {
        component: 'calendar',
        title: '별이 뜰 무렵',
        template: 'calendarType4',
      },
      {
        component: 'timeline',
        title: '저녁의 순서',
        items: [
          {
            time: '17:00',
            title: '별 카드에 축하 인사 쓰기',
          },
          {
            time: '17:20',
            title: '첫 생일 촛불과 돌잡이',
          },
          {
            time: '17:45',
            title: '가족 저녁 식사',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '달빛 아래 저녁',
        subtitle: 'Moonlight Table',
        style: 'tasting',
        courses: [
          {
            name: '따뜻한 접시',
            dishes: ['단호박 수프와 구운 빵'],
          },
          {
            name: '마지막 한 입',
            dishes: ['우유 푸딩과 베리'],
          },
        ],
      },
      {
        component: 'place',
        title: '달빛 라운지 안내',
        detail: '엘리베이터로 8층에 오르면 남색 커튼이 달린 방이 있어요.',
      },
      {
        component: 'transportation',
        title: '명동 라운지까지',
        subwayLine: '4호선',
        subwayStation: '명동역',
        subwayExit: '8번 출구',
        subwayWalk: '명동역 8번 출구에서 퇴계로를 따라 도보 6분입니다.',
        busRoutes: '명동입구 정류장에서 내리면 건물이 바로 보여요.',
        parkingHours:
          '건물 주차장은 좁아요. 인근 명동 공영주차장을 권해 드리고, 접수대에 차량 번호를 말씀해 주세요.',
      },
      {
        component: 'dressCode',
        title: '밤이라 한 겹 더',
        colors: ['#F2EFF7', '#635179', '#332B48'],
        guidelines: [
          '해가 지면 쌀쌀해요. 아이는 긴팔 잠옷을 입혀 오시면 사진이 더 예뻐요.',
        ],
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message: '오지 못하시는 분들의 마음도 별처럼 모아 두겠습니다.',
        groups: [
          {
            name: '민준이 부모',
            accounts: [
              {
                name: '김수연',
                bank: '카카오뱅크',
                account: '110-000-000000',
              },
            ],
          },
        ],
      },
      {
        component: 'faq',
        title: '달빛방 안내',
        items: [
          {
            question: '아이가 잠들면 어떻게 하나요?',
            answer:
              '방 옆에 조용한 쉼방을 준비했어요. 잠든 아이를 눕히고 어른들은 천천히 이야기 나누시면 됩니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '오늘 들려주신 목소리를 오래 기억할게요. 좋은 꿈 꾸세요.',
      },
    ],
  },
  {
    name: '한 살 사진관',
    description: '흑백 은염 인화지와 필름 가장자리로 엮은 첫돌 사진전.',
    palette: ['#F4F1EB', '#55463A', '#242424'],
    eyebrow: 'PORTRAIT STUDIO',
    heading: '한 살의 얼굴을 전시합니다',
    date: '2027-03-20',
    time: '13:00',
    venue: '크레타 스튜디오',
    venueAddress: '서울 서대문구 연희동 70-7',
    venueLat: 37.5728384,
    venueLng: 126.9381143,
    venueTel: '02-3142-0010',
    font: 'Noto Serif KR',
    sectionStyle: 'paper',
    id: 'showcase-29',
    poster: {
      filename: 'firstBirthday_07',
      fontFamilies: [
        'SUIT',
        'Barlow Condensed',
        'Bodoni Moda',
        'Noto Serif KR',
      ],
    },
    bgmId: 'memory-in-motion',
    type: 'firstBirthday',
    message: [
      '웃다가 찡그리고 다시 활짝. 고른 사진마다 다른 얼굴이라 첫돌에 맞춰 작은 사진전을 열기로 했어요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '첫 전시의 대표 사진',
        caption: '셔터 소리에 웃음이 터진 순간을 골랐습니다.',
        image: SHOWCASE_PHOTOS.dolStudioChild,
      },
      {
        component: 'gallery',
        title: '인화지 위의 한 살',
        template: 'galleryType3',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.dolStudioPrints,
          SHOWCASE_PHOTOS.dolStudioFrames,
          SHOWCASE_PHOTOS.dolStudioChild,
        ],
      },
      {
        component: 'calendar',
        title: '사진관 여는 날',
        template: 'calendarType5',
      },
      {
        component: 'timeline',
        title: '사진관 예약표',
        items: [
          {
            time: '13:00',
            title: '전시 둘러보기',
          },
          {
            time: '13:30',
            title: '돌잡이와 가족사진 촬영',
          },
          {
            time: '14:00',
            title: '인화 사진 나누기',
          },
        ],
      },
      {
        component: 'dressCode',
        title: '흑백 단체사진',
        colors: ['#F4F1EB', '#55463A', '#242424'],
        guidelines: ['잔무늬가 적은 옷을 입으시면 표정이 사진에 더 잘 보여요.'],
      },
      {
        component: 'place',
        title: '스튜디오 위치',
        detail: '사진실 앞 작은 갤러리에서 먼저 인사 나눠요.',
      },
      {
        component: 'transportation',
        title: '연희동 스튜디오까지',
        subwayLine: '2호선·경의중앙선',
        subwayStation: '홍대입구역',
        subwayExit: '2번 출구',
        subwayWalk:
          '홍대입구역에서 택시로 약 5분입니다. 걷는다면 연희동 골목을 따라 40분쯤 걸려요.',
        busRoutes: '신촌역과 홍대입구역에서 연희동 방면 버스로 5분 거리입니다.',
        parkingHours:
          '스튜디오 앞에 두 대까지 세울 수 있어요. 차량 번호를 미리 알려 주시면 자리를 비워 둘게요.',
      },
      {
        component: 'myFamily',
        title: '초대장을 보낸 가족',
        members: [
          {
            relation: '엄마',
            name: '김수연',
          },
          {
            relation: '아빠',
            name: '이현우',
          },
        ],
        message: '엄마는 사진을 골랐고 아빠는 액자 뒷면에 날짜를 적었습니다.',
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message:
          '사진전에 와 주시는 것만으로 감사합니다. 마음을 보내실 분들을 위해 계좌를 적어 둡니다.',
        groups: [
          {
            name: '민준이 부모',
            accounts: [
              {
                name: '김수연',
                bank: '신한은행',
                account: '110-000-000000',
              },
            ],
          },
        ],
      },
      {
        component: 'closingComment',
        message: '여러분의 얼굴까지 담아 첫 앨범을 완성할게요.',
      },
    ],
  },
  {
    name: '꼬마 공룡 박물관',
    description:
      '숲빛 전시 라벨과 장난감 공룡 사진으로 만든 작은 박물관 입장권.',
    palette: ['#EFF2D8', '#426143', '#243B30'],
    eyebrow: 'DINO MUSEUM',
    heading: '첫돌 박물관이 문을 열어요',
    date: '2027-04-17',
    time: '11:30',
    venue: '서대문자연사박물관',
    venueAddress: '서울 서대문구 연희로32길 51',
    venueLat: 37.5767523,
    venueLng: 126.9378581,
    venueTel: '02-330-8899',
    font: 'ONE Mobile POP',
    sectionStyle: 'rounded',
    id: 'showcase-30',
    poster: {
      filename: 'firstBirthday_08',
      fontFamilies: [
        'SUIT',
        'Anton',
        'ONE Mobile POP',
        'Barlow Condensed',
      ],
    },
    bgmId: 'little-star-parade',
    type: 'firstBirthday',
    message: [
      '민준이의 방에 있는 공룡들이 오늘만큼은 전시실의 주인공이에요. 작은 관장님의 첫 생일에 놀러 오세요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'myChild',
        title: '민준 관장님의 최애 공룡',
        name: '민준',
        birthday: '2026.04.17',
        message: '목이 긴 초록 공룡을 가장 먼저 데려와 손님들에게 건넵니다.',
        image: SHOWCASE_PHOTOS.dolDinoChild,
      },
      {
        component: 'notice',
        preset: 'time',
        title: '전시실에서 즐겨요',
        heading: '공룡 발자국을 따라오세요',
        message:
          '1층 안내데스크에서 민준이 생일이라고 말씀해 주세요. 공룡 발자국 표지를 따라 3층 전시실로 오시면 작은 돌잡이 상이 있어요.',
      },
      {
        component: 'timeline',
        title: '박물관 관람 순서',
        items: [
          {
            time: '11:30',
            title: '입장권에 도장 찍기',
          },
          {
            time: '11:50',
            title: '공룡 발자국 따라 걷기',
          },
          {
            time: '12:20',
            title: '돌잡이와 사진',
          },
        ],
      },
      {
        component: 'calendar',
        title: '개관 일시',
        template: 'calendarType6',
      },
      {
        component: 'mealMenu',
        title: '관장님의 점심',
        subtitle: 'Dino Lunch',
        style: 'bistro',
        courses: [
          {
            name: '따뜻한 접시',
            dishes: ['단호박 수프', '미니 주먹밥'],
          },
          {
            name: '후식',
            dishes: ['공룡 모양 쿠키'],
          },
        ],
      },
      {
        component: 'place',
        title: '초록 전시실',
        detail:
          '1층 안내데스크 옆 강당에서 점심을 먹고, 전시실로 함께 올라가요.',
      },
      {
        component: 'transportation',
        title: '박물관까지',
        subwayLine: '2호선',
        subwayStation: '신촌역',
        subwayExit: '3번 출구',
        subwayWalk:
          '신촌역 3번 출구에서 7017번 버스로 박물관 입구까지 약 10분입니다. 언덕길이라 걸어오시려면 30분쯤 잡으세요.',
        parkingHours:
          '박물관 주차장이 넓어요. 주차 후 안내데스크에서 차량 번호를 등록해 주세요.',
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message: '멀리서 축하해 주시는 분들을 위해 계좌를 남깁니다.',
        groups: [
          {
            name: '민준이 부모',
            accounts: [
              {
                name: '이현우',
                bank: '하나은행',
                account: '110-000-000000',
              },
            ],
          },
        ],
      },
      {
        component: 'faq',
        title: '전시실 안내',
        items: [
          {
            question: '아이가 뛰어다녀도 되나요?',
            answer:
              '전시실 바닥은 푹신한 매트로 깔아 두었어요. 마음껏 걸어 다녀도 괜찮습니다.',
          },
          {
            question: '관람료는 미리 내야 하나요?',
            answer:
              '저희가 미리 끊어 두었어요. 1층 안내데스크에서 이름만 말씀하시면 됩니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '작은 박물관의 첫 손님이 되어 주셔서 감사합니다.',
      },
    ],
  },
  {
    name: '첫돌 우체국',
    description: '우표 테두리와 항공우편 띠에 아이의 사진을 붙인 첫 편지.',
    palette: ['#FFF2E7', '#9B463C', '#424A58'],
    eyebrow: 'AIR MAIL',
    heading: '민준이가 띄우는 첫 편지',
    date: '2027-05-15',
    time: '12:30',
    venue: '서울중앙우체국',
    venueAddress: '서울 중구 소공로 70',
    venueLat: 37.5613017,
    venueLng: 126.9821681,
    venueTel: '02-6450-1114',
    font: '고운 바탕',
    sectionStyle: 'outlined',
    id: 'showcase-31',
    poster: {
      filename: 'firstBirthday_09',
      fontFamilies: [
        'SUIT',
        '고운 바탕',
      ],
    },
    bgmId: 'honey-in-blue',
    type: 'firstBirthday',
    message: [
      '받는 분 칸에 한 분씩 이름을 적었습니다. 민준이가 태어나서 처음 띄우는 생일 초대장이에요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'myFamily',
        title: '초대장을 보낸 가족',
        members: [
          {
            relation: '엄마',
            name: '김수연',
          },
          {
            relation: '아빠',
            name: '이현우',
          },
        ],
        message: '엄마와 아빠가 봉투를 접고 민준이는 손도장을 보탰어요.',
      },
      {
        component: 'picture',
        title: '편지가 도착했어요',
        caption: '봉투를 한참 들여다보던 민준이의 오후.',
        image: SHOWCASE_PHOTOS.dolAirmailChild,
      },
      {
        component: 'gallery',
        title: '봉투와 편지지 두 장',
        template: 'galleryType4',
        ratio: '4:3',
        images: [SHOWCASE_PHOTOS.dolAirmailChild, SHOWCASE_PHOTOS.letterPaper],
      },
      { component: 'divider', height: 54, color: '#9B463C' },
      {
        component: 'calendar',
        title: '편지를 여는 날',
        template: 'calendarType2',
      },
      {
        component: 'notice',
        preset: 'time',
        title: '한 살에게 보내는 답장',
        heading: '손편지를 남겨 주세요',
        message:
          '편지방에 놓인 엽서에 한 문장씩 적어 주세요. 두 돌이 되면 함께 읽을게요.',
      },
      {
        component: 'timeline',
        title: '편지방 일정',
        items: [
          {
            time: '12:30',
            title: '축하 엽서 접수',
          },
          {
            time: '12:50',
            title: '돌잡이와 답장 추첨',
          },
          {
            time: '13:10',
            title: '가족 식사',
          },
        ],
      },
      {
        component: 'place',
        title: '첫돌 우체통 위치',
        detail:
          '우체국 1층 로비의 빨간 우체통 옆으로 오세요. 편지방은 그 옆 문으로 들어갑니다.',
      },
      {
        component: 'transportation',
        title: '중앙우체국까지',
        subwayLine: '1호선·2호선',
        subwayStation: '시청역',
        subwayWalk:
          '시청역에서 소공로를 따라 도보 15분입니다. 시청교차로에서 횡단보도를 두 번 건너면 우체국 정문이 보여요.',
        busRoutes: '주한영국대사관 앞 정류장에서 내리면 도보 3분입니다.',
        parkingHours:
          '지하 주차장을 이용하시고 접수대에서 차량 번호를 등록해 주세요.',
      },
      { component: 'divider', height: 64, color: '#9B463C' },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message: '답장 대신 마음을 보내 주셔도 고맙게 받겠습니다.',
        groups: [
          {
            name: '민준이 부모',
            accounts: [
              {
                name: '김수연',
                bank: '국민은행',
                account: '110-000-000000',
              },
            ],
          },
        ],
      },
      {
        component: 'faq',
        title: '편지 쓰는 법',
        items: [
          {
            question: '편지는 언제 쓰나요?',
            answer:
              '접수대에서 엽서를 받아 자유롭게 적어 주세요. 주소를 남기시면 민준이가 자라서 한 장씩 읽어 드립니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '소중한 답장은 우리 가족의 보관함에 차곡차곡 모아 둘게요.',
      },
    ],
  },
  {
    name: '겨울에 온 아이',
    description: '오방색 조각보와 한복 사진, 해가 드는 한옥 마루에서 차리는 첫돌 잔치.',
    palette: ['#F8F3EA', '#FA7564', '#000000'],
    eyebrow: 'FROM SEOJUN & HANEUL',
    heading: '겨울에 온 아이',
    date: '2027-02-20',
    time: '12:00',
    venue: '인비아 한옥',
    venueAddress: '서울특별시 종로구 옥인길 24',
    venueLat: 37.5808777,
    venueLng: 126.9673542,
    font: '고운 바탕',
    bodyFont: 'LINESeedKR',
    sectionStyle: 'paper',
    id: 'showcase-48',
    poster: {
      filename: 'firstBirthday_10',
      fontFamilies: [
        '고운 바탕',
        'SUIT',
      ],
    },
    bgmId: 'december-music-box',
    type: 'firstBirthday',
    message: [
      '작년 {{birthdayDate:month}}, 눈이 오던 날 도윤이가 태어났습니다. 그날부터 집 안이 조금씩 시끄러워지고, 조금씩 따뜻해졌습니다.',
      '첫 생일은 크게 하지 않으려 합니다. 가까운 분들만 모시고, 해가 드는 한옥 마루에 앉아 밥 한 끼 나누고 싶습니다.',
      '{{eventDate}} 낮, 잠깐 들러 도윤이 얼굴 한 번 봐 주세요.',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'myChild',
        title: '도윤이의 첫 겨울',
        subTitle: 'MY CHILD',
        name: '도윤',
        birthday: '2026.02.20',
        message:
          '잘 먹고 잘 웃고, 요즘은 어른 손가락을 하나씩 잡고 걷는 연습 중입니다. 좋아하는 건 미역국과 할머니 집 마루.',
        image: 'https://lh3.googleusercontent.com/d/1-JaCYcVKF-5LEHsaTtt6ncDC2PgBVN8y',
      },
      {
        component: 'gallery',
        title: '겨울의 조각들',
        subTitle: 'LITTLE MOMENTS',
        template: 'galleryType1',
        ratio: '3:4',
        images: [
          'https://lh3.googleusercontent.com/d/16NqswjJjwvmZASr9XWfjlF2CkmBwS1NF',
          'https://lh3.googleusercontent.com/d/1iK16ymcwWYr_DYfj1bMCBEIWOC5vEPJa',
          'https://lh3.googleusercontent.com/d/1PkJtpMMhYLkO_w6h6svDFxi83j5noiLv',
        ],
      },
      { component: 'divider', height: 54, color: '#FA7564' },
      {
        component: 'calendar',
        title: '오시는 날',
        subTitle: 'WHEN',
        template: 'calendarType9',
      },
      {
        component: 'place',
        title: '오시는 곳',
        subTitle: 'WHERE',
        detail: '· 사랑채',
        address: '서울특별시 종로구 옥인길 24',
        lat: 37.5808777,
        lng: 126.9673542,
      },
      {
        component: 'timeline',
        title: '그날의 순서',
        items: [
          { time: '12:00', title: '도착', description: '마루에 앉아 따뜻한 차 한 잔.' },
          {
            time: '12:30',
            title: '돌잡이',
            description: '도윤이가 무엇을 집을지 지켜봐 주세요.',
          },
          { time: '13:00', title: '식사', description: '한 상 가득 차려 두겠습니다.' },
          { time: '14:00', title: '사진', description: '마루에서 같이 한 장씩 남겨요.' },
        ],
      },
      {
        component: 'mealMenu',
        title: '그날의 밥상',
        subtitle: 'ON THE TABLE',
        style: 'garden',
        note: '아이 먹을 것은 따로 챙겨 두겠습니다.',
        courses: [
          {
            name: '먼저',
            dishes: [
              { name: '겨울 나물', description: '도라지와 시래기를 무쳐 놓았습니다.' },
            ],
          },
          {
            name: '함께',
            dishes: [
              { name: '소갈비찜과 미역국', description: '갓 지은 밥과 같이 나갑니다.' },
            ],
          },
          {
            name: '마지막',
            dishes: [
              { name: '수정과와 약과', description: '직접 담근 유자청을 곁들여.' },
            ],
          },
        ],
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '3호선',
        subwayStation: '경복궁역',
        subwayExit: '2번 출구',
        subwayWalk: '걸어서 8분, 은행나무가 있는 골목으로 들어오세요.',
        busRoutes: '종로 11번 마을버스 · 옥인동 정류장 하차',
        parkingHours:
          '골목 안에는 차가 들어갈 수 없습니다. 옥인동 공영주차장을 이용해 주세요.',
        alternativeParking: '옥인동 공영주차장 · 도보 3분',
      },
      {
        component: 'dressCode',
        title: '옷차림',
        colors: ['#F1DED9', '#E5E7EB', '#E1EBDD'],
        guidelines: [
          '마루에 앉아 식사하니 편한 옷과 따뜻한 양말을 챙겨 주세요.',
        ],
      },
      {
        component: 'notice',
        title: '알려드릴 것',
        heading: '조용한 골목, 느린 오후',
        message:
          '이웃이 사는 주택가라 목소리는 조금만 낮춰 주세요. 아이들이 뛰어도 괜찮습니다. 마루에 방석을 넉넉히 두겠습니다.',
        preset: 'party',
        image: 'https://lh3.googleusercontent.com/d/1e73wpZdQTKOzNdY2KmwOq3r08aMoaO0k',
      },
      {
        component: 'closingComment',
        message: '{{eventDate}}, 마루에 해가 들 때 뵙겠습니다.',
      },
    ],
  },
  {
    name: '백일, 한 해의 마지막 식탁',
    tags: ['백일'],
    description:
      '백일을 겸해 차리는 연말 가족 저녁, 촛불 켜진 한옥 사랑채의 초대.',
    palette: ['#F7F2E9', '#7C6A55', '#33302B'],
    eyebrow: 'ONE HUNDRED DAYS · WINTER',
    heading: '백일, 한 해의 마지막 식탁',
    date: '2026-12-27',
    time: '18:00',
    venue: '한옥 밥집 온기',
    venueAddress: '서울특별시 종로구 옥인길 24',
    venueLat: 37.5808777,
    venueLng: 126.9673542,
    font: '고운 바탕',
    bodyFont: 'LINESeedKR',
    sectionStyle: 'paper',
    id: 'showcase-63',
    poster: {
      filename: 'firstBirthday_11',
      fontFamilies: [
        '고운 바탕',
      ],
    },
    bgmId: 'warm-hands-long-table',
    type: 'firstBirthday',
    message: [
      '{{birthdayDate:month}}에 태어난 온이 덕에 엄마 아빠는\n매일 부엌 달력에 동그라미를 하나씩 쳐요.',
      '백 번째 동그라미를 그릴 날이\n달력 마지막 장에 있더라고요.',
      '{{eventDate}} 저녁에 온이 백일상을 차립니다.\n식구들끼리 모여 따뜻한 밥 한 그릇씩 해요.',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'myChild',
        title: '온이의 백 번째 날',
        subTitle: 'MY CHILD',
        name: '온',
        birthday: '2026.09.19',
        message:
          '잘 먹고 잘 자라는 중입니다. 요즘은 손끝으로 담요 결을 만지는 걸 좋아하고, 할머니 품에 안기면 금방 잠이 들어요.',
        image: SHOWCASE_PHOTOS.baekilCrib,
      },
      { component: 'divider', height: 68, color: '#7C6A55' },
      {
        component: 'calendar',
        title: '오시는 날',
        subTitle: 'WHEN',
        template: 'calendarType9',
      },
      {
        component: 'gallery',
        title: '겨울의 조각들',
        subTitle: 'LITTLE MOMENTS',
        template: 'galleryType1',
        ratio: '3:4',
        images: [
          SHOWCASE_PHOTOS.baekilHanok,
          SHOWCASE_PHOTOS.baekilBooties,
          SHOWCASE_PHOTOS.baekilCake,
        ],
      },
      {
        component: 'place',
        title: '오시는 곳',
        subTitle: 'WHERE',
        detail: '· 안쪽 사랑채',
        address: '서울특별시 종로구 옥인길 24',
        lat: 37.5808777,
        lng: 126.9673542,
      },
      {
        component: 'timeline',
        title: '온이의 백일상을 차리는 저녁',
        items: [
          {
            time: '17:30',
            title: '도착',
            description: '조금 일찍 오시면 생강차부터 내어 드릴게요.',
          },
          {
            time: '18:00',
            title: '백일상 인사',
            description: '짧게 인사하고 아이 얼굴을 보여 드릴게요.',
          },
          { time: '18:30', title: '저녁', description: '갈비찜이 식기 전에 식구들부터 드세요.' },
          {
            time: '20:00',
            title: '사진과 손도장',
            description: '마루에서 한 장씩, 손도장은 종이에 남겨 주세요.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '그날의 밥상',
        subtitle: 'ON THE TABLE',
        style: 'garden',
        note: '남은 백설기는 댁으로 가져가실 수 있게 싸 드려요.',
        courses: [
          {
            name: '먼저',
            dishes: [
              { name: '겨울 나물', description: '들기름에 볶은 시래기와 도라지무침' },
            ],
          },
          {
            name: '함께',
            dishes: [
              { name: '소갈비찜과 미역국', description: '미역국은 온이 할머니가 끓이셨어요.' },
            ],
          },
          {
            name: '마지막',
            dishes: [
              { name: '백설기와 수정과', description: '아침에 방앗간에서 찾아온 떡이에요.' },
            ],
          },
        ],
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '3호선',
        subwayStation: '경복궁역',
        subwayExit: '2번 출구',
        subwayWalk: '출구에서 옥인길 쪽으로 8분 정도 걸으면 큰 은행나무가 보여요. 거기서 골목으로 들어오세요.',
        busRoutes: '종로11번을 타고 옥인동에서 내리세요.',
        parkingHours:
          '차는 옥인동 공영주차장에 세우고 골목 안쪽까지 걸어오셔야 해요.',
        alternativeParking: '주차장에서 사랑채까지 걸어서 3분',
      },
      {
        component: 'dressCode',
        title: '옷차림',
        colors: ['#8C7A63', '#B8A48C', '#4A443C'],
        guidelines: [
          '낮은 상에 둘러앉을 거예요. 오래 앉아도 편한 바지를 권해요.',
        ],
      },
      { component: 'divider', height: 44, color: '#7C6A55' },
      {
        component: 'notice',
        title: '알려드릴 것',
        heading: '사랑채에 들어오실 때',
        message: [
          {
            label: '소리',
            body: '담 너머가 바로 이웃집이에요. 인사는 방 안에서 나눠요.',
          },
          {
            label: '아이',
            body: '아이가 잠들면 방 안에 작은 요람을 두겠습니다.',
          },
          {
            label: '자리',
            body: '마루에 방석은 넉넉히 준비해 두었어요.',
          },
        ],
        preset: 'party',
        image: SHOWCASE_PHOTOS.baekilTea,
      },
      {
        component: 'closingComment',
        message: '{{eventDate}}, 한 해의 마지막 식탁에서 뵙겠습니다. — 온이 엄마 아빠',
      },
    ],
  },
  {
    name: '이든이의 첫 봄',
    description:
      '줄무늬 돗자리 한 장, 비눗방울과 빨간 공. 연희동 집 마당에서 보내는 이든이의 돌잔치.',
    tags: ['돌잔치', '첫돌', '가족', '봄', '비눗방울', '필름앨범'],
    palette: ['#FFFBF1', '#254C3E', '#343B32'],
    eyebrow: 'FIRST BIRTHDAY',
    heading: '요즘 이든이는 하늘을 봐요',
    date: '2028-06-10',
    time: '11:30',
    venue: '연희동 마당집 · 마당과 거실',
    venueAddress: '서울 서대문구 연희로11길 24',
    venueLat: 37.5698,
    venueLng: 126.929,
    font: '고운 바탕',
    bodyFont: '고운 바탕',
    bodyFontSize: '16px',
    sectionStyle: 'plain',
    id: 'showcase-78',
    poster: {
      filename: 'firstBirthday_12',
      fontFamilies: ['고운 바탕', 'Allura'],
    },
    bgmId: 'soap-bubbles',
    type: 'firstBirthday',
    message: [
      '며칠 전 할머니가 마당에서\n비눗방울을 불어 주셨어요.',
      '그 뒤로는 현관문만 열어도\n고개부터 쏙 들어 올립니다.\n오늘도 뭐가 떠다니나 봐요.',
      '이든이가 한 살이 되는 날,\n다 같이 마당에 앉아 점심 드실래요?',
    ],
    sections: [
      { component: 'greeting', subTitle: '', paragraphLayout: 'letter' },
      { component: 'divider', height: 58, color: '#B13425' },
      {
        component: 'myChild',
        title: '이런 얼굴로 기다려요',
        name: '이든',
        birthday: '2027.06.10',
        message: '윗니 두 개가 났어요.\n웃을 때 잠깐 보여요.',
        image: SHOWCASE_PHOTOS.yardLaugh,
      },
      {
        component: 'calendar',
        title: '마당에 모이는 날',
        template: 'calendarType1',
      },
      {
        component: 'timeline',
        title: '이든이 낮잠에 맞춘 시간표',
        items: [
          { time: '11:30', title: '돗자리 펴고 비눗방울 불기' },
          {
            time: '12:00',
            title: '거실에서 돌잡이',
            description:
              '평소에 제일 좋아하는 빨간 공도 돌상 한쪽에 슬쩍 올려 둘 거예요.',
          },
          { time: '12:20', title: '케이크 앞에서 가족사진' },
          {
            time: '12:40',
            title: '점심 식사',
            description:
              '이든이는 아빠 품에서 한숨 잘 시간이에요. 어른들은 커피까지 천천히 드세요.',
          },
        ],
      },
      {
        component: 'gallery',
        title: '마당에 나갔다가',
        template: 'galleryType1',
        ratio: '1:1',
        images: [
          SHOWCASE_PHOTOS.yardSneakers,
          SHOWCASE_PHOTOS.yardBall,
          SHOWCASE_PHOTOS.yardNap,
        ],
      },
      { component: 'divider', height: 76, color: '#7F947A' },
      {
        component: 'mealMenu',
        title: '할머니 두 분이 차린 상',
        subtitle: '이든이네 점심',
        style: 'minimal',
        courses: [
          { name: '집밥', dishes: ['소고기 미역국', '잡채와 달걀말이'] },
          { name: '마당에서', dishes: ['숯불에 구운 버섯과 채소'] },
          { name: '후식', dishes: ['백설기와 생크림 케이크', '제철 과일'] },
        ],
        note: '따로 덜어 둘 반찬이 있으면 이든이 엄마에게 말씀해 주세요.',
      },
      {
        component: 'myFamily',
        title: '이든이네 식구들',
        members: [
          { relation: '엄마', name: '서연' },
          { relation: '아빠', name: '도현' },
          { relation: '할머니', name: '정자' },
          { relation: '외할머니', name: '미숙' },
        ],
        message:
          '정자 할머니는 미역국을, 미숙 할머니는 백설기를 맡으셨어요. 저희 둘은 설거지 담당입니다.',
      },
      {
        component: 'notice',
        title: '점심은 어디서 먹나요?',
        preset: 'party',
        heading: '마당과 거실에 자리를 마련해요',
        image: SHOWCASE_PHOTOS.ieunTable,
        message: [
          {
            label: '날이 좋으면',
            body: '그늘진 쪽으로 상을 내놓을게요. 의자에 앉으실 분은 거실 창가가 편해요.',
          },
          {
            label: '비가 오면',
            body: '거실에 둥근 상을 하나 더 펴요. 시간은 그대로예요.',
          },
        ],
      },
      {
        component: 'place',
        title: '연희동 우리 집',
        detail:
          '대문 옆 작은 문을 열고 들어오세요. 담장에 줄무늬 돗자리를 걸어 둘게요.',
      },
      {
        component: 'transportation',
        title: '골목 입구에서',
        subwayLine: '3호선',
        subwayStation: '홍제역',
        subwayExit: '4번 출구',
        busRoutes: '연희동성당 정류장 · 7017, 7713',
        parkingHours: '대문 앞 골목에는 주차가 어려워요.',
        alternativeParking: '연희동 공영주차장 (유료)',
      },
      {
        component: 'checklist',
        title: '오시기 전에',
        items: [
          {
            label: '함께 오시는 분',
            note: '{{eventDate-10}}까지 어른과 아이가 각각 몇 명인지 알려 주세요.',
          },
          {
            label: '햇볕 가릴 모자',
            note: '돗자리는 저희가 넉넉히 준비할게요.',
          },
        ],
      },
      {
        component: 'account',
        title: '이든이의 첫 통장',
        message:
          '멀리 계신 가족들이 물어보셔서 남겨요. 이든이가 자라면 축하해 주신 분들 이름을 하나씩 읽어 줄게요.',
        groups: [
          {
            name: '이든이 부모',
            accounts: [{ name: '서연', bank: '국민은행', account: '' }],
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '가실 때 백설기 한 봉지씩 꼭 챙겨 가세요.\n두 분이 새벽부터 나눠 담으신 떡이에요.\n\n이든이 엄마 아빠 드림',
      },
    ],
  },
];
