import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

export const yearEndCollection: ShowcaseInvitation[] = [
  {
    name: '한 해의 마지막 병',
    tags: ['송년회'],
    description: '한남동 작은 와인룸에서 여덟 명이 나눠 마시는, 한 해의 마지막 저녁.',
    palette: ['#F7F0E6', '#7C2C3A', '#2B2224'],
    eyebrow: 'YEAR-END WINE DINNER',
    heading: '한 해의 마지막 병을 함께',
    date: '2026-12-19',
    time: '19:00',
    venue: '한남동 리브 와인룸 · 2층 프라이빗 룸',
    venueAddress: '서울 용산구 이태원로54길 21',
    venueLat: 37.5341,
    venueLng: 127.0013,
    font: '고운 바탕',
    bodyFont: 'Pretendard',
    sectionStyle: 'paper',
    id: 'showcase-60',
    poster: {
      filename: 'yearEnd_01',
      fontFamilies: [
        'Cormorant Garamond',
        '고운 바탕',
        'Pretendard',
      ],
    },
    bgmId: 'in-the-arms-of-a-violin',
    type: 'yearEnd',
    message: [
      '매년 한 해가 저물 때 작은 송년회를 엽니다. 올해는 여덟 명이 겨우 앉는 와인룸을 빌렸어요. 창밖이 어두워지면 촛불만 켜 두고, 여섯 병을 천천히 비우려고 합니다.',
      '선물은 준비하지 마세요. 각자 올해 가장 자주 생각한 사람이 한 명쯤 있을 텐데, 그 이야기를 한 번씩 꺼내는 것으로 이 저녁을 마무리하고 싶습니다.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'countdown',
        title: '송년회까지',
        onDayMessage: '오늘 밤, 첫 잔을 따릅니다.',
        afterMessage: '함께해 주셔서 고맙습니다. 좋은 한 해 마무리하세요.',
      },
      {
        component: 'calendar',
        title: '송년회 날짜',
        template: 'calendarType2',
      },
      {
        component: 'picture',
        title: '유진 그리고 태호',
        image: SHOWCASE_PHOTOS.y1WineHost,
        caption:
          '작년 송년회 마지막에 남은 한 잔으로 찍은 사진이에요. 올해도 이 자리에서 뵙고 싶습니다.',
      },
      {
        component: 'gallery',
        title: '작년 이맘때의 식탁',
        template: 'galleryType4',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.y1WineTable,
          SHOWCASE_PHOTOS.y1WinePour,
          SHOWCASE_PHOTOS.y1WineRoom,
        ],
      },
      {
        component: 'timeline',
        title: '저녁의 순서',
        items: [
          {
            time: '19:00',
            title: '도착과 첫 잔',
            description: '샴페인으로 시작합니다. 코트는 2층 안쪽 옷장에 걸어 두세요.',
          },
          {
            time: '19:40',
            title: '여섯 병의 이야기',
            description: '한 병씩 짧게 소개합니다. 산지 이야기는 제가 조금 보태서 해 볼게요.',
          },
          {
            time: '21:00',
            title: '따뜻한 메인',
            description: '소스 냄새가 퍼지면 자리에 앉아 주세요. 양은 넉넉히 준비했습니다.',
          },
          {
            time: '22:30',
            title: '디저트와 한 잔',
            description: '남은 병 중에서 마지막 한 잔을 골라 나눠 마시고 천천히 마무리해요.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '여섯 병의 저녁',
        subtitle: 'Six Bottles, One Night',
        style: 'tasting',
        courses: [
          {
            name: '첫 병 · 샴페인',
            dishes: ['굴과 레몬', '바게트에 얹은 리에트'],
          },
          {
            name: '두 번째 · 화이트',
            dishes: ['관자 구이와 버터 소스', '구운 방울토마토 샐러드'],
          },
          {
            name: '세 번째 · 레드',
            dishes: [{ name: '소고기 스테이크', description: '체리 소스, 감자 퓌레' }],
          },
          {
            name: '마지막 병 · 디저트 와인',
            dishes: ['바스크 치즈케이크', '무화과와 쌉싸름한 초콜릿'],
          },
        ],
        note: '술을 마시지 않으시는 분께는 같은 순서로 무알코올 페어링을 준비합니다.',
      },
      {
        component: 'dressCode',
        title: '드레스 코드',
        colors: ['#2B2224', '#7C2C3A', '#D9C7A7'],
        guidelines: [
          '블랙이나 버건디처럼 어두운 색을 편하게 입고 오세요.',
          '실내가 조금 서늘합니다. 겉옷 대신 두꺼운 니트를 추천해요.',
          '구두는 굽이 낮은 것으로 부탁드립니다. 2층까지 계단이 있어요.',
        ],
      },
      {
        component: 'checklist',
        title: '와 주시기 전에',
        description: '여덟 자리뿐이라 몇 가지만 미리 알려 주시면 좋겠습니다.',
        items: [
          {
            label: '와인 주문 마감',
            note: '{{eventDate-7}}에 와인을 주문합니다. 그전에 술 드실 분이 몇 분인지 알려 주세요.',
          },
          {
            label: '마시지 않는 술',
            note: '무알코올로 준비할 테니 미리 한 가지만 말씀해 주세요.',
          },
          {
            label: '주차',
            note: '가게 주차는 두 대까지 가능합니다. 차량 번호를 미리 보내 주세요.',
          },
          {
            label: '선물은 사양합니다',
            note: '와인이 남으면 오히려 제가 죄송해집니다. 빈손으로 오세요.',
          },
        ],
      },
      {
        component: 'eventGuide',
        title: '저녁 사이의 작은 순서',
        intro: '정해진 프로그램은 없지만, 이 세 가지는 꼭 해 보려고 합니다.',
        items: [
          {
            title: '올해의 한 병',
            description: '한 사람당 한 잔씩, 올해 가장 맛있었던 술을 이야기해 주세요.',
            time: '19:40',
            place: '테이블',
          },
          {
            title: '자리 바꾸기',
            description: '메인 요리가 나오면 한 번 자리를 바꿉니다. 옆 사람과 인사해요.',
            time: '21:00',
            place: '',
          },
          {
            title: '한 사람 이야기',
            description: '올해 가장 자주 생각한 사람에 대해 한 문장씩만 나눠요.',
            time: '22:30',
            place: '촛불 앞에서',
          },
        ],
      },
      {
        component: 'place',
        title: '한남동 리브 와인룸',
        detail:
          '이태원로에서 골목으로 한 번 들어오면 검은 간판이 보입니다. 2층 문을 열고 오시면 돼요.',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '6호선',
        subwayStation: '한강진역',
        subwayExit: '3번 출구',
        subwayWalk:
          '한강진역 3번 출구에서 골목을 따라 7분 정도 걸어오시면 됩니다. 가게 앞에 작은 나무가 하나 있어요.',
        busRoutes: '2014, 6211 · 이태원로 하차',
        parkingHours:
          '가게 앞 주차는 두 대까지 가능합니다. 만차일 때는 근처 공영주차장을 안내해 드릴게요.',
        alternativeParking:
          '술을 드시는 분은 차를 두고 오시는 게 좋습니다. 돌아가실 때 택시를 불러 드릴게요.',
      },
      {
        component: 'notice',
        title: '오시기 전에',
        heading: '저녁 7시에 문을 닫아 둡니다',
        message:
          '여덟 명이 모두 오면 그때부터 서비스가 시작돼요. 10분 이상 늦으실 것 같으면 메시지 한 줄만 남겨 주세요.',
        preset: 'time',
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '와인을 한 병 가져가도 되나요?',
            answer:
              '마음은 고맙지만 이번에는 준비한 여섯 병으로 충분합니다. 대신 올해 가장 맛있었던 술 이야기를 들려주세요.',
          },
          {
            question: '음식 알레르기가 있는데 괜찮을까요?',
            answer:
              '{{eventDate-7}}까지 알려 주시면 코스 한 접시를 따로 준비합니다. 해산물을 빼는 것도 어렵지 않아요.',
          },
          {
            question: '몇 시쯤 끝나나요?',
            answer:
              '열한 시 전후로 마무리합니다. 더 이야기하고 싶으신 분은 남아서 마지막 잔을 나눠도 좋아요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '한 해를 잘 보냈다는 말은 혼자 하면 조금 허전하더라고요. 이 자리에서 같이 말해 주세요. 유진 · 태호 올림',
      },
    ],
  },
  {
    name: '아듀',
    tags: ['송년회', '새해'],
    description: '성수동 라운지에서 새해를 세는 밤. 열두 시에 잔을 부딪히고 돌아갑니다.',
    palette: ['#F2EFE9', '#B08A2E', '#1B1F24'],
    eyebrow: 'LOUNGE PARTY',
    heading: '마지막 밤은 여기서',
    date: '2026-12-31',
    time: '21:00',
    venue: '성수동 스튜디오 오 · 라운지',
    venueAddress: '서울 성동구 연무장길 45',
    venueLat: 37.5425,
    venueLng: 127.056,
    font: 'SUIT',
    sectionStyle: 'outlined',
    id: 'showcase-61',
    poster: {
      filename: 'yearEnd_02',
      fontFamilies: [
        'Clash Grotesk',
        'SUIT',
        'Hahmlet',
      ],
    },
    bgmId: 'december-music-box',
    type: 'yearEnd',
    message: [
      '올해 찍은 사진 중에 다시 봐도 웃긴 게 있으면 한 장씩 보내 주세요. 제 몫은 여름휴가 때 찍힌 사진으로 벌써 골라 뒀어요.',
      '성수동에 큰 화면이 있는 곳을 빌렸어요. 자정까지 사진을 넘겨 보다가 다 같이 한 살 더 먹어요. 먹을 것과 마실 건 제가 준비할게요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'countdown',
        title: '자정까지',
        onDayMessage: '오늘 밤, 올해의 마지막 촛불을 켭니다.',
        afterMessage: '새해 복 많이 받으세요. 새해에도 잘 부탁합니다.',
      },
      {
        component: 'calendar',
        title: '연말 모임',
        template: 'calendarType4',
      },
      {
        component: 'picture',
        title: '지후, 오늘의 호스트',
        image: SHOWCASE_PHOTOS.y2PartyHost,
        caption: '지난달 라운지에서. 이 자리가 제일 마음에 들어서 여기로 정했어요.',
      },
      {
        component: 'gallery',
        title: '작년 마지막 밤',
        template: 'galleryType3',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.y2PartyRoom,
          SHOWCASE_PHOTOS.y2PartyToast,
          SHOWCASE_PHOTOS.y2PartyFriends,
        ],
      },
      {
        component: 'timeline',
        title: '밤의 순서',
        items: [
          {
            time: '21:00',
            title: '문 열기',
            description: '먼저 온 사람부터 소파에 앉아 한 잔씩 시작해요.',
          },
          {
            time: '22:00',
            title: '올해 돌아보기',
            description: '사진 몇 장을 띄우고, 올해 가장 웃겼던 일을 하나씩 말해요.',
          },
          {
            time: '23:30',
            title: '새해 첫 소원',
            description: '종이에 한 줄씩 적어요. 봉투에 넣어 두었다가 내년에 다시 열어요.',
          },
          {
            time: '00:00',
            title: '건배',
            description: '샴페인 잔을 들고 열두 시를 같이 셉니다. 조명은 그때만 밝게.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '밤 사이의 접시',
        subtitle: 'For the Last Night',
        style: 'bistro',
        courses: [
          {
            name: '도착과 함께',
            dishes: ['트러플 감자칩', '올리브와 캐슈넛'],
          },
          {
            name: '열 시쯤',
            dishes: [{ name: '미니 함박 버거', description: '치즈, 양파 잼' }],
          },
          {
            name: '자정에',
            dishes: ['샴페인과 딸기', '미니 케이크 한 조각'],
          },
          {
            name: '마지막에',
            dishes: ['따뜻한 어묵국', '숙취를 위한 진한 커피'],
          },
        ],
        note: '술은 두 종류만 준비합니다. 더 필요한 건 각자 한 병씩.',
      },
      {
        component: 'eventGuide',
        title: '세 가지만 준비했습니다',
        intro: '순서에 얽매이지 않되, 이 셋은 꼭 하고 싶어요.',
        items: [
          {
            title: '올해의 사진 한 장',
            description: '휴대폰에 있는 올해 사진 중 하나를 미리 골라 오세요.',
            time: '22:00',
            place: '프로젝터',
          },
          {
            title: '새해 첫 문장',
            description: '새해의 첫 문장을 종이에 적습니다. 잘 안 읽히게 접어 주세요.',
            time: '23:30',
            place: '테이블',
          },
          {
            title: '열두 시 건배',
            description: '밖에서 폭죽 소리가 들리면 잔을 들고 서로에게 한마디씩.',
            time: '00:00',
            place: '테라스',
          },
        ],
      },
      {
        component: 'dressCode',
        title: '오늘의 옷',
        colors: ['#1B1F24', '#B08A2E', '#F2EFE9'],
        guidelines: [
          '검정 계열이면 무엇이든 좋아요. 편한 신발로 오세요.',
          '반짝이는 액세서리 하나쯤은 환영입니다.',
          '새벽에는 많이 추워요. 겉옷은 꼭 챙겨 주세요.',
        ],
      },
      {
        component: 'checklist',
        title: '와서 챙겨 주세요',
        description: '인원을 맞춰야 해서 두 가지만 미리 알려 주세요.',
        items: [
          {
            label: '자정까지 함께하실 분',
            note: '일찍 가셔야 한다면 {{eventDate-5}}까지 도착 시간과 함께 알려 주세요.',
          },
          {
            label: '올해 사진 한 장',
            note: '휴대폰에 있는 걸로 충분합니다. 미리 한 장만 골라 주세요.',
          },
          {
            label: '귀가 계획',
            note: '자정이 넘으면 택시가 잡기 어려워요. 미리 생각해 두시면 좋습니다.',
          },
          {
            label: '숙박이 필요하면',
            note: '근처에 괜찮은 숙소를 알고 있어요. 말씀 주시면 알려 드릴게요.',
          },
        ],
      },
      {
        component: 'place',
        title: '성수동 스튜디오 오',
        detail:
          '연무장길 큰길에서 골목으로 들어와 주세요. 회색 철문에 작은 조명이 달려 있고, 초인종을 누르면 열어 드려요.',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '2호선',
        subwayStation: '성수역',
        subwayExit: '3번 출구',
        subwayWalk:
          '성수역 3번 출구에서 연무장길을 따라 8분 정도 걸어오시면 됩니다. 밤에는 골목이 어두우니 큰길 쪽으로 오세요.',
        parkingHours:
          '건물 주차는 불가능합니다. 근처 공영주차장은 자정에 닫으니 대중교통을 권해요.',
        alternativeParking:
          '차를 가져오시면 근처에 두고 걸어오세요. 대신 집에 갈 때는 택시를 불러 드릴게요.',
      },
      {
        component: 'notice',
        title: '새벽 두 시, 마무리',
        heading: '이웃이 있는 건물입니다',
        message:
          '새벽 두 시에는 음악을 끄고 정리합니다. 더 있고 싶은 분은 앞쪽 소파에서 조용히 이야기해요.',
        preset: 'time',
      },
      {
        component: 'faq',
        title: '묻기 전에',
        items: [
          {
            question: '술을 안 마셔도 괜찮을까요?',
            answer:
              '전혀 문제없습니다. 탄산수와 차도 넉넉히 준비해 두었으니 편하게 오세요.',
          },
          {
            question: '친구를 데려가도 되나요?',
            answer:
              '자리가 남으면 좋습니다. {{eventDate-5}}까지 이름을 알려 주시면 자리를 하나 더 두겠습니다.',
          },
          {
            question: '새벽에 집에 갈 수 있을까요?',
            answer:
              '자정 이후에는 택시를 미리 불러 두는 게 좋아요. 성수역 첫차는 다섯 시 반쯤입니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '잘 보낸 한 해도, 아쉬운 한 해도 마지막 밤은 같이 보내면 조금 가벼워지더라고요. {{eventDate}}에 봐요. 지후 올림',
      },
    ],
  },
  {
    name: '새해 첫 브런치',
    tags: ['새해'],
    description: '북촌 한옥 카페의 새해 아침. 마당에 해가 들면 식탁을 엽니다.',
    palette: ['#FBF8F1', '#8C9A7E', '#333A31'],
    eyebrow: 'NEW YEAR BRUNCH',
    heading: '새해의 첫 식탁',
    date: '2027-01-03',
    time: '10:30',
    venue: '북촌 온담 · 마당이 있는 카페',
    venueAddress: '서울 종로구 북촌로11길 12',
    venueLat: 37.5826,
    venueLng: 126.9845,
    font: '나눔 스퀘어 네오',
    sectionStyle: 'rounded',
    id: 'showcase-62',
    poster: {
      filename: 'yearEnd_03',
      fontFamilies: [
        'Prata',
        '나눔 스퀘어 네오',
      ],
    },
    bgmId: 'before-the-first-light',
    type: 'yearEnd',
    message: [
      '새해 첫 아침은 늘 비워 둡니다. 조금 늦게 일어나서 마당에 해가 다 들면, 작년에 못 만난 사람들을 불러 아침을 먹어요.',
      '올해는 북촌의 작은 한옥 카페를 빌렸습니다. 열 명이 조금 넘는 자리예요. 커피는 두 번 내리고, 빵은 아침에 갓 구운 걸로 준비합니다.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'calendar',
        title: '새해 첫 아침',
        template: 'calendarType1',
      },
      {
        component: 'countdown',
        title: '새해 첫 아침까지',
        onDayMessage: '오늘 아침, 마당에 식탁을 폈습니다.',
        afterMessage: '새해 첫 아침부터 와 주셔서 고맙습니다. 집까지 조심히 가세요.',
      },
      {
        component: 'gallery',
        title: '겨울 마당의 아침',
        template: 'galleryType2',
        ratio: '1:1',
        images: [
          SHOWCASE_PHOTOS.y3BrunchTable,
          SHOWCASE_PHOTOS.y3BrunchWindow,
          SHOWCASE_PHOTOS.y3BrunchCoffee,
        ],
      },
      {
        component: 'picture',
        title: '서연, 아침을 준비하는 사람',
        image: SHOWCASE_PHOTOS.y3BrunchHost,
        caption:
          '작년 첫 브런치날, 커피를 세 번 내리고 나서 겨우 한 장 찍었어요. 올해도 그럴 것 같습니다.',
      },
      {
        component: 'interview',
        title: '호스트에게 묻다',
        question: '새해 첫 아침은 왜 이렇게 시작하나요?',
        answer:
          '한 해의 첫 식사를 천천히 먹으면, 남은 날들도 조금 천천히 흘러갈 것 같아서요. 거창한 계획보다 따뜻한 것 한 접시를 먼저 먹고 싶습니다.',
        image: SHOWCASE_PHOTOS.y3BrunchCoffee,
      },
      {
        component: 'timeline',
        title: '아침의 순서',
        items: [
          {
            time: '10:30',
            title: '도착과 커피',
            description: '먼저 오신 분부터 햇볕 드는 쪽에 앉으세요.',
          },
          {
            time: '11:00',
            title: '첫 접시',
            description: '빵과 수프부터 나옵니다. 따뜻할 때 드세요.',
          },
          {
            time: '12:00',
            title: '마당 산책',
            description: '원하시는 분만요. 북촌 골목은 한 바퀴 돌면 십 분이면 충분해요.',
          },
          {
            time: '13:00',
            title: '마지막 커피',
            description: '디저트는 따로 없어요. 대신 커피를 한 번 더 내려 드릴게요.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '새해 첫 식탁',
        subtitle: 'First Table of the Year',
        style: 'minimal',
        courses: [
          {
            name: '먼저',
            dishes: ['따뜻한 단호박 수프', '갓 구운 사워도우와 발효 버터'],
          },
          {
            name: '접시',
            dishes: ['수란과 구운 버섯', '리코타와 겨울 채소 샐러드'],
          },
          {
            name: '마지막',
            dishes: ['리코타 팬케이크', '귤 마멀레이드와 크림'],
          },
        ],
        note: '커피는 드립으로 두 번 내립니다. 차가 필요하신 분은 미리 말씀해 주세요.',
      },
      {
        component: 'eventGuide',
        title: '아침에 곁들이는 것',
        intro: '오래 앉아 있기 위한 작은 장치들이에요.',
        items: [
          {
            title: '올해의 한 줄',
            description: '새해 다짐을 한 줄만 적어요. 다 적으시면 벽에 붙여 둡니다.',
            time: '11:30',
            place: '마당 벽',
          },
          {
            title: '책 한 권 바꿔 읽기',
            description: '다 읽은 책이 있으면 한 권 가져오세요. 하나씩 바꿔 갑니다.',
            time: '아무 때나',
            place: '카페 책장',
          },
          {
            title: '마당 산책',
            description: '밖은 아직 춥습니다. 목도리를 챙겨 오시면 좋아요.',
            time: '12:00',
            place: '북촌 골목',
          },
        ],
      },
      {
        component: 'checklist',
        title: '오시기 전에',
        description: '한옥이라 몇 가지 안내가 필요합니다.',
        items: [
          {
            label: '브런치 열두 자리',
            note: '{{eventDate-4}}까지 인원수를 보내 주세요. 아이가 있다면 작은 의자도 준비할게요.',
          },
          {
            label: '차량 번호',
            note: '근처 공영주차장에 등록해 드립니다. 번호를 미리 보내 주세요.',
          },
          {
            label: '실내화',
            note: '마루에 오를 때는 벗어 주세요. 양말은 따뜻하게 신고 오세요.',
          },
          {
            label: '책 한 권',
            note: '선택이에요. 바꿔 읽고 싶은 책이 있으면 가져오세요.',
          },
        ],
      },
      {
        component: 'place',
        title: '북촌 온담',
        detail:
          '북촌로에서 골목으로 들어와 회색 담장을 따라가면 나무 문이 보여요. 문을 밀고 들어오시면 마당이 있습니다.',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '3호선',
        subwayStation: '안국역',
        subwayExit: '2번 출구',
        subwayWalk:
          '안국역 2번 출구에서 북촌 방향으로 10분 정도 걸어오시면 됩니다. 오르막이 조금 있어요.',
        busRoutes: '109, 151, 1711 · 북촌한옥마을 하차',
        parkingHours:
          '가게 앞 주차는 없습니다. 북촌 공영주차장을 이용하시고 차량 번호를 미리 알려 주세요.',
        alternativeParking:
          '골목이 좁아 차로는 들어오기 어렵습니다. 주차장에서 걸어서 3분 거리예요.',
      },
      {
        component: 'notice',
        title: '오시기 전에',
        heading: '한옥 마루는 조금 낮습니다',
        message:
          '테이블이 낮은 편이라 무릎이 불편하신 분께는 의자를 따로 준비해 드립니다. 미리 말씀해 주세요.',
        preset: 'clothes',
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '아이도 같이 아침을 먹을 수 있을까요?',
            answer:
              '물론입니다. 마당에 작은 의자를 하나 두고, 아이가 먹을 수 있는 빵도 준비할게요.',
          },
          {
            question: '늦게 도착하면 어려울까요?',
            answer:
              '열한 시까지 오시면 됩니다. 그 뒤에 오시면 접시는 따로 데워 드릴게요.',
          },
          {
            question: '커피를 못 마시는데 괜찮을까요?',
            answer:
              '차와 따뜻한 유자차를 준비합니다. 미리 한 가지만 알려 주세요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '새해의 첫 식사는 같이 먹는 사람이 절반이라고 생각합니다. 천천히 오세요. 서연 올림',
      },
    ],
  },
];
