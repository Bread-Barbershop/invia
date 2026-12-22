import { templateImageUrl } from '../utils/media/templateMedia';

import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

export const seminarCollection: ShowcaseInvitation[] = [
  {
    name: '흙의 작업실',
    description: '물레 위 손동작을 크게 싣고 흙빛 견본을 곁들인 공예 워크숍.',
    palette: ['#F6EAE2', '#8A4734', '#42362F'],
    eyebrow: 'MATERIAL STUDIES',
    heading: '손끝으로 읽는 흙',
    date: '2027-03-13',
    time: '14:00',
    venue: '인비아 공방 · 물레실',
    font: 'Noto Serif KR',
    sectionStyle: 'paper',
    id: 'showcase-37',
    poster: {
      filename: 'seminar_06',
      fontFamilies: [
        'SUIT',
        'DM Serif Display',
        '고운 바탕',
      ],
    },
    bgmId: 'slow-afternoon-light',
    type: 'seminar',
    message: [
      '같은 흙도 손에 주는 힘에 따라 다른 그릇이 됩니다. 물레 앞에서 흙을 만져 보고 각자의 작은 잔을 빚습니다.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '물레 위의 손',
        caption: '속도를 낮추고 양손의 압력을 맞추는 과정부터 살펴봅니다.',
        image: SHOWCASE_PHOTOS.clayHands,
      },
      {
        component: 'speakerInformation',
        title: '물레 시연과 작업 지도',
        name: '정우진 도예가',
        bio: '생활 도자기를 만드는 도예가입니다. 오늘은 손에 닿는 흙의 밀도로 물레 속도와 힘을 조절하는 방법을 보여 드립니다.',
        image: SHOWCASE_PHOTOS.clayPotter,
      },
      {
        component: 'timeline',
        title: '작업실 프로그램',
        items: [
          {
            time: '14:00',
            title: '흙의 수분과 질감 관찰',
          },
          {
            time: '14:25',
            title: '물레 성형 시연',
          },
          {
            time: '15:00',
            title: '개별 잔 만들기와 피드백',
          },
        ],
      },
      {
        component: 'calendar',
        title: '워크숍 일시',
      },
      {
        component: 'dressCode',
        title: '작업복 안내',
        colors: ['#F6EAE2', '#8A4734', '#42362F'],
        guidelines: [
          '흙이 묻어도 괜찮은 옷으로 오세요. 앞치마는 공방에서 제공합니다.',
        ],
      },
      {
        component: 'place',
        title: '작업실 위치',
        detail: '공방 안쪽 물레실에 개인 도구를 준비해 둡니다.',
      },
      {
        component: 'notice',
        preset: 'time',
        title: '완성된 잔 찾기',
        heading: '가마 소성 후 수령',
        message:
          '작품 바닥에 이름을 새겨 주세요. 소성이 끝나면 공방에서 수령 일정을 안내합니다.',
      },
      {
        component: 'closingComment',
        message:
          '당신의 손이 남긴 모양을 작업실에서 만날 수 있기를 기대합니다.',
      },
    ],
  },
  {
    name: '프리즘 광학 세미나',
    description: '빛의 스펙트럼 사진과 파장 눈금으로 짠 광학 실험 프로그램.',
    palette: ['#EEF2F6', '#405A76', '#1F2C39'],
    eyebrow: 'SPECTRUM LAB',
    heading: '빛이 갈라지는 순간',
    date: '2027-06-19',
    time: '15:00',
    venue: '인비아 랩 · 광학실',
    font: 'SUIT',
    sectionStyle: 'outlined',
    id: 'showcase-38',
    poster: {
      filename: 'seminar_07',
      fontFamilies: [
        'SUIT',
        'Barlow Condensed',
      ],
    },
    bgmId: 'quiet-signal',
    type: 'seminar',
    message: [
      '유리 프리즘에 흰빛을 통과시키고, 벽에 맺힌 색의 간격을 직접 재어 봅니다. 관찰 기록을 함께 비교할 분들을 초대합니다.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'timeline',
        title: '실험 순서',
        items: [
          {
            time: '15:00',
            title: '굴절과 분산 미니 강연',
          },
          {
            time: '15:25',
            title: '프리즘 각도별 스펙트럼 기록',
          },
          {
            time: '16:00',
            title: '팀별 관찰 결과 비교',
          },
        ],
      },
      {
        component: 'picture',
        title: '한 줄기 빛의 경로',
        caption: '입사각을 바꿀 때마다 색 띠가 이동하는 모습을 살펴봅니다.',
        image: SHOWCASE_PHOTOS.prismLight,
      },
      {
        component: 'calendar',
        title: '실험실 개방 시간',
        template: 'calendarType4',
      },
      {
        component: 'notice',
        preset: 'time',
        title: '기록지 배부',
        heading: '연필 한 자루면 충분합니다',
        message:
          '광원과 프리즘, 눈금이 표시된 실험 용지는 자리마다 준비해 둡니다.',
      },
      {
        component: 'place',
        title: '실험실 안내',
        detail: '광학실 입구에서 팀 번호와 테이블을 확인해 주세요.',
      },
      {
        component: 'mealMenu',
        title: '실험 뒤의 커피',
        subtitle: 'Lab Break',
        style: 'minimal',
        courses: [
          {
            name: '마실 것',
            dishes: ['드립커피', '캐모마일'],
          },
          {
            name: '곁들임',
            dishes: ['아몬드 비스코티'],
          },
        ],
      },
      {
        component: 'faq',
        title: '실험실 안내',
        items: [
          {
            question: '준비물이 있나요?',
            answer: '연필과 종이만 있으면 됩니다. 프리즘과 광원은 실험실에서 나눠 드려요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '당일 기록한 스펙트럼은 실험 노트에 담아 가져가실 수 있습니다.',
      },
    ],
  },
  {
    name: '도시 산책 기록',
    description: '건축 사진과 답사 경로를 함께 읽는 도시 관찰자의 현장 수첩.',
    palette: ['#F4F2E8', '#516048', '#323B32'],
    eyebrow: 'URBAN FIELD NOTES',
    heading: '걷는 속도로 읽는 도시',
    date: '2027-09-18',
    time: '10:00',
    venue: '인비아 건축라운지 · 로비',
    font: 'SUIT',
    sectionStyle: 'plain',
    id: 'showcase-39',
    poster: {
      filename: 'seminar_08',
      fontFamilies: [
        'SUIT',
      ],
    },
    bgmId: 'slow-afternoon-light',
    type: 'seminar',
    message: [
      '늘 지나던 계단도 천천히 보면 새로운 길이 보입니다. 짧은 강의 후 골목을 걸으며 도시의 높이와 그림자를 스케치합니다.',
    ],
    sections: [
      {
        component: 'picture',
        title: '답사 노트의 첫 장',
        caption: '계단의 폭과 난간의 그림자를 바탕으로 사람의 동선을 읽습니다.',
        image: templateImageUrl('8f1c20a62f364f167a0af5ad.webp'),
      },
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'place',
        title: '답사 집결지',
        detail: '로비의 큰 도면 앞에서 모여 함께 출발합니다.',
      },
      {
        component: 'timeline',
        title: '도보 답사 코스',
        items: [
          {
            time: '10:00',
            title: '로비에서 지도 읽기',
          },
          {
            time: '10:20',
            title: '골목 계단과 경사로 답사',
          },
          {
            time: '11:10',
            title: '스케치 공유와 토의',
          },
        ],
      },
      {
        component: 'calendar',
        title: '걷는 날',
      },
      {
        component: 'notice',
        preset: 'time',
        title: '현장 스케치',
        heading: '발걸음으로 길의 폭을 재어 보세요',
        message:
          '지도에 계단의 폭과 경사 방향을 적어 둡니다. 돌아와서 같은 구간을 걸은 다른 팀의 기록과 겹쳐 봅니다.',
      },
      {
        component: 'dressCode',
        title: '답사 준비물',
        colors: ['#F4F2E8', '#516048', '#323B32'],
        guidelines: [
          '걷기 편한 신발과 작은 수첩을 가져오세요. 클립보드는 현장에서 빌려드립니다.',
        ],
      },
      {
        component: 'closingComment',
        message: '여러분이 찾은 도시의 한 장면을 마지막 지도에 더해 주세요.',
      },
    ],
  },
  {
    name: '커피 감각 연구소',
    description: '커핑 볼 사진 아래 향미와 시음 순서를 적어 둔 테이스팅 카드.',
    palette: ['#F8EFDC', '#80522F', '#433627'],
    eyebrow: 'CUPPING ROOM',
    heading: '한 잔을 읽는 세 가지 감각',
    date: '2027-11-13',
    time: '13:30',
    venue: '인비아 로스터리 · 커핑룸',
    font: '고운 바탕',
    sectionStyle: 'rounded',
    id: 'showcase-40',
    poster: {
      filename: 'seminar_09',
      fontFamilies: [
        'SUIT',
        'DM Serif Display',
        '고운 바탕',
      ],
    },
    bgmId: 'tea-for-two-gently',
    type: 'seminar',
    message: [
      '같은 원두에서도 누군가는 감귤을, 누군가는 견과를 떠올립니다. 세 잔을 블라인드로 맛보고 자기만의 언어로 향미를 기록해 보세요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'calendar',
        title: '커핑 세션 예약 시간',
        template: 'calendarType1',
      },
      {
        component: 'timeline',
        title: '테이스팅 순서',
        items: [
          {
            time: '13:30',
            title: '마른 원두의 향 맡기',
          },
          {
            time: '13:50',
            title: '세 잔 블라인드 커핑',
          },
          {
            time: '14:20',
            title: '향미 노트 교환',
          },
        ],
      },
      {
        component: 'picture',
        title: '세 잔을 놓는 테이블',
        caption: '각 자리에는 커핑 스푼과 기록 카드, 입을 헹굴 물이 놓입니다.',
        image: templateImageUrl('7e48327fca1a077c344fa0f8.webp'),
      },
      {
        component: 'notice',
        preset: 'time',
        title: '시음 전 안내',
        heading: '향수는 하루 쉬어 주세요',
        message:
          '커피 향을 함께 느낄 수 있도록 진한 향이 나는 제품은 피해주세요.',
      },
      {
        component: 'place',
        title: '로스터리 커핑룸',
        detail: '로스팅 기계 옆 유리문에서 명단을 확인합니다.',
      },
      {
        component: 'mealMenu',
        title: '커핑 테이블',
        subtitle: 'Cupping Flight',
        style: 'tasting',
        courses: [
          {
            name: '첫 잔',
            dishes: ['에티오피아 워시드'],
          },
          {
            name: '두 번째 잔',
            dishes: ['콜롬비아 내추럴'],
          },
        ],
      },
      {
        component: 'faq',
        title: '커핑 전에',
        items: [
          {
            question: '커피를 잘 몰라도 괜찮을까요?',
            answer: '전혀 문제없습니다. 향과 온도만 느껴 보셔도 충분해요. 향수는 하루 쉬어 주세요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '정답을 찾을 필요는 없습니다. 오늘 느낀 향 하나를 적어 가져가세요.',
      },
    ],
  },
  {
    id: 'showcase-59',
    poster: {
      filename: 'seminar_11',
      fontFamilies: [
        'Pretendard',
        '마루 부리',
      ],
    },
    bgmId: 'softly-we-begin',
    type: 'seminar',
    name: '다시, 같은 테이블',
    tags: ['동문회'],
    description: '긴 테이블 하나에 마주 앉아 근황을 나누는 스물여덟 번째 겨울 동창회.',
    palette: ['#F7F1E7', '#3B312B', '#2C2623'],
    font: '마루 부리',
    bodyFont: 'Pretendard',
    sectionStyle: 'paper',
    eyebrow: 'CLASS OF 2001',
    heading: '다시, 같은 테이블',
    message: [
      '한빛고 28회 친구들, 벌써 10년입니다. 마지막으로 다 같이 모였을 때가 서른이었으니 이제 마흔을 바라보는 얼굴들이겠네요.',
      '{{eventDate:weekday}} 저녁, 연남동의 작은 식당을 통째로 빌렸습니다. 긴 테이블 하나에 다 앉을 수 있는 곳이라 자리를 나눌 필요도 없어요.',
      '회비는 3만 원입니다. 술은 각자 먹은 만큼 조금 더하고, 부담스러우면 3만 원만 내도 괜찮습니다. 열 명이 와도, 스무 명이 와도 그날은 재미있을 겁니다.',
      '총무 도현 올림',
    ],
    date: '2026-12-12',
    time: '18:00',
    venue: '삼거리 식당',
    venueAddress: '서울특별시 마포구 성미산로 152',
    venueLat: 37.5642246,
    venueLng: 126.9234339,
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'countdown',
        title: '다시 모이는 날까지',
        onDayMessage: '오늘입니다. 늦게 와도 괜찮아요.',
        afterMessage: '어제 와 주셔서 고마웠어요. 사진은 단톡방에 올릴게요.',
      },
      {
        component: 'calendar',
        title: '모이는 날',
        template: 'calendarType1',
      },
      {
        component: 'notice',
        preset: 'time',
        title: '모임 공지',
        heading: '이번엔 미리 알려 둘게요',
        message: [
          {
            label: '자리',
            body: '자리는 6시부터 열어 둡니다.',
          },
          {
            label: '회비',
            body: '회비는 3만 원이고, 술은 각자 먹은 만큼만 조금 더하겠습니다. 부담 갖지 마시고 3만 원만 내셔도 됩니다.',
          },
          {
            label: '아이',
            body: '아이를 데리고 와도 괜찮습니다. 다만 식당이 작아서 유모차는 입구 한쪽에 세워 두어야 해요.',
          },
        ],
        image: SHOWCASE_PHOTOS.alumniGlasses,
      },
      {
        component: 'timeline',
        title: '그날의 순서',
        items: [
          { time: '18:00', title: '도착, 그리고 인사', description: '1부. 자리 앉아 근황 한마디씩.' },
          { time: '19:00', title: '저녁 식사', description: '2부. 국물 있는 안주부터 천천히.' },
          { time: '20:10', title: '럭키드로우', description: '3부. 준비한 선물은 다섯 개, 제비뽑기로.' },
          { time: '21:00', title: '사진 한 장', description: '나가기 전에 다 같이 한 컷.' },
        ],
      },
      {
        component: 'gallery',
        title: '그날의 테이블',
        subTitle: 'THE TABLE',
        template: 'galleryType6',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.alumniTable,
          SHOWCASE_PHOTOS.alumniPrints,
          SHOWCASE_PHOTOS.alumniGlasses,
        ],
      },
      {
        component: 'picture',
        title: '그때 그 복도',
        image: SHOWCASE_PHOTOS.alumniHall,
        caption:
          '3년 내내 오가던 복도입니다. 창문 위치도, 바닥 소리도 그대로예요. 그날은 이 복도가 아니라 테이블에서 만납시다.',
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 2층, 빨간 문',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '2호선',
        subwayStation: '홍대입구역',
        subwayExit: '3번 출구',
        subwayWalk:
          '3번 출구에서 연남동 쪽으로 걸어 10분입니다. 골목이 많으니 지도에서 삼거리 식당을 한 번 확인해 주세요.',
        busRoutes: '간선 271 · 602, 지선 7011 · 7013 (동교동삼거리 하차, 도보 5분)',
        parkingHours: '식당 앞에 두 대까지 가능합니다. 차를 가져오실 분은 미리 단톡방에 남겨 주세요.',
        alternativeParking: '성미산로 공영주차장(도보 4분, 유료). 자리가 좁으니 대중교통을 권합니다.',
      },
      {
        component: 'account',
        title: '회비 안내',
        message:
          '회비는 3만 원입니다. 술은 각자 먹은 만큼만 조금 더하고, 부담스러우면 3만 원만 내셔도 됩니다. 오셔서 내셔도 되고 미리 보내셔도 됩니다.',
        groups: [
          {
            name: '회비',
            accounts: [{ name: '김도현', bank: '국민은행', account: '012345-01-234567' }],
          },
        ],
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '술값은 얼마나 더 내나요?',
            answer:
              '정해 두지 않았습니다. 각자 마신 만큼만 조금 더하고, 못 마시면 내지 않으셔도 됩니다. 계산은 총무가 한 번에 하고 단톡방에 정산을 올리겠습니다.',
          },
          {
            question: '차를 가져가도 되나요?',
            answer:
              '식당 앞에 두 대까지 가능합니다. 자리가 없으면 성미산로 공영주차장(도보 4분, 유료)을 이용하시면 됩니다.',
          },
          {
            question: '유모차가 테이블 옆에 들어갈까요?',
            answer:
              '테이블 사이가 좁아 유모차는 입구에 세워 주세요. 아이가 먹을 음식은 따로 챙겨 오시면 좋아요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '늦게 와도 괜찮습니다. 그날 봅시다.',
      },
    ],
  },
  {
    name: '편지 쓰는 겨울',
    description:
      '동네 문구점 2층에서 여는 열 자리 편지 쓰기 모임, 겨울 저녁의 두 시간.',
    palette: ['#F3EFE6', '#3F4E52', '#2C2A26'],
    font: '고운 바탕',
    bodyFont: 'Pretendard',
    sectionStyle: 'paper',
    eyebrow: 'A WINTER LETTER EVENING',
    heading: '편지 쓰는 겨울',
    message: [
      '12월이 되면 문구점 창가에 편지지 상자를 꺼내 둡니다. 한 해 동안 미뤄 둔 인사가 있다면 이번 겨울에 한 장 써 보시길 권합니다.',
      '2층 작업실에 긴 탁자를 놓고 열 자리를 준비합니다. 편지지와 봉투, 만년필과 우표는 저희가 준비합니다.',
      '오시는 분은 마음속에 한 사람만 데려오시면 됩니다. 다 쓰신 편지는 그날 저희가 우체통에 넣어 드립니다.',
      '문구점 종이 드림',
    ],
    date: '2026-12-20',
    time: '19:00',
    venue: '문구점 종이 · 2층 작업실',
    venueAddress: '서울특별시 마포구 성미산로 27 2층',
    venueLat: 37.5629,
    venueLng: 126.9255,
    type: 'seminar',
    id: 'showcase-65',
    poster: {
      filename: 'seminar_13',
      fontFamilies: [
        '고운 바탕',
      ],
    },
    bgmId: 'softly-we-begin',
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '손으로 쓰는 저녁',
        image: SHOWCASE_PHOTOS.letterHands,
        caption:
          '잘 쓰지 않아도 괜찮습니다. 지우고 싶으면 새 장을 드립니다. 한 장에 세 문장이면 충분합니다.',
      },
      {
        component: 'calendar',
        title: '모임 일시',
        template: 'calendarType7',
      },
      {
        component: 'timeline',
        title: '저녁의 순서',
        items: [
          {
            time: '18:45',
            title: '문을 열고 차를 올립니다',
            description:
              '작업실 문은 조금 일찍 엽니다. 오셔서 앉아 계셔도 좋습니다. 유자차와 군밤을 준비해 둡니다.',
          },
          {
            time: '19:10',
            title: '편지지 고르기',
            description:
              '두꺼운 것, 얇은 것, 줄이 있는 것. 손에 드는 종이를 먼저 고릅니다.',
          },
          {
            time: '19:30',
            title: '첫 문장',
            description:
              '누구에게 쓸지 잠깐 이야기하고, 첫 문장만 같이 써 봅니다. 그다음은 각자 조용히.',
          },
          {
            time: '20:20',
            title: '봉투와 우표',
            description:
              '주소를 쓰고 봉합니다. 주소를 모르면 그 자리에서 여쭤보고 적어 둡니다.',
          },
          {
            time: '21:00',
            title: '마지막 인사',
            description:
              '다 쓴 편지는 저희가 모아 두었다가 다음 날 아침 우체통에 넣습니다.',
          },
        ],
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 초록 문을 열고 2층으로 올라오세요',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '2호선 · 공항철도',
        subwayStation: '홍대입구역',
        subwayExit: '3번 출구',
        subwayWalk:
          '홍대입구역 3번 출구에서 연남동 골목으로 8분쯤 걸어오세요. 성미산로를 따라 오시면 오른쪽에 초록 문이 있습니다.',
        busRoutes: '지선 7011 · 7711 (연남동 주민센터 앞 하차, 도보 2분)',
        parkingHours:
          '골목 안에는 차를 세울 곳이 거의 없습니다. 근처 공영주차장을 이용해 주세요.',
        alternativeParking:
          '성미산로 공영주차장(도보 4분)을 권합니다. 저녁에는 자리가 넉넉한 편입니다.',
      },
      {
        component: 'gallery',
        title: '모임을 준비하며',
        subTitle: 'BEFORE THE EVENING',
        template: 'galleryType1',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.letterEnvelopes,
          SHOWCASE_PHOTOS.letterShop,
          SHOWCASE_PHOTOS.letterTable,
        ],
      },
      {
        component: 'checklist',
        title: '와서 하실 세 가지',
        description: '준비물은 없습니다. 다만 마음에 두고 오시면 좋은 것들입니다.',
        items: [
          {
            label: '편지 쓸 사람 한 명',
            note: '오래 연락하지 못한 사람이어도 좋습니다.',
          },
          {
            label: '그 사람의 주소',
            note: '모르면 그날 저희가 여쭤보고 적어 둡니다.',
          },
          {
            label: '편하게 쓸 수 있는 손',
            note: '만년필이 익숙하지 않으시면 연필과 볼펜도 준비해 둡니다.',
          },
        ],
      },
      {
        component: 'notice',
        preset: 'time',
        title: '열 자리 안내',
        heading: '늦으셔도 괜찮습니다',
        message: [
          {
            label: '자리',
            body: '정원은 열 명입니다. 자리를 잡아 두어야 해서 오시기 전에 문자 한 통만 주세요.',
          },
          {
            label: '시간',
            body: '19시에 시작하지만 늦게 오셔도 편지 쓸 시간은 넉넉합니다.',
          },
          {
            label: '편지',
            body: '그날 다 못 쓰셨어도 괜찮습니다. 봉투와 우표를 드리니 집에 가져가셔서 마저 쓰셔도 좋고, 다음 모임에 가져오셔도 됩니다.',
          },
        ],
        image: SHOWCASE_PHOTOS.letterShop,
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '편지를 처음 써 보는데 괜찮을까요?',
            answer:
              '괜찮습니다. 첫 문장을 어떻게 시작할지 같이 이야기하는 시간이 있습니다. 잘 쓰는 것보다 오래 남는 한 장을 목표로 합니다.',
          },
          {
            question: '혼자 가도 되나요?',
            answer:
              '그렇습니다. 혼자 오시는 분이 절반쯤 됩니다. 옆자리와 가볍게 인사하고 각자 쓰시면 됩니다.',
          },
          {
            question: '아이랑 같이 편지를 써도 될까요?',
            answer:
              '작업실이 좁아 열 명이면 가득 찹니다. 아쉽지만 이번 모임은 어른만 모시려 합니다. 다음 달 낮 모임에는 아이 자리를 따로 만들 예정입니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '{{eventDate}} 저녁, 창가 자리를 비워 두겠습니다. 문구점 종이 드림',
      },
    ],
  },
];
