import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

// 2026-12-07 오전 11시 루틴 — 겨울 부엌 사진전.
//
// 카테고리 컬렉션 파일에 넣지 않고 여기에 둔 이유: 쇼케이스 미리보기의
// '이전/다음 초대장' 순서를 단언하는 테스트가 기존 배열 순서를 그대로 확인하고 있어,
// 새 템플릿은 그 끝(첫 책 출간 낭독회 다음)에만 더한다.
export const kitchenExhibitionCollection: ShowcaseInvitation[] = [
  {
    type: 'exhibition',
    id: 'showcase-72',
    poster: {
      filename: 'exhibition_05',
      fontFamilies: [
        'Nanum Square Neo',
        '고운 바탕',
      ],
    },
    bgmId: 'warm-hands-long-table',
    name: '겨울 부엌',
    tags: ['사진전', '오프닝'],
    description: '한 겨울 동안 열두 집의 부엌을 찍은 사진 열두 장.',
    palette: ['#F2EEE4', '#6C5942', '#2B2822'],
    font: '고운 바탕',
    bodyFont: 'SUIT',
    sectionStyle: 'outlined',
    eyebrow: 'WINTER KITCHENS',
    heading: '겨울 부엌, 열두 채',
    message: [
      '지난 1월부터 한 해 동안, 아는 분들이 소개해 준 집의 부엌을 하나씩 찾아가 사진을 찍었습니다. 열두 집이었고, 사진은 이백 장쯤 남았습니다.',
      '김장을 하던 날의 부엌, 이사 온 지 사흘 된 집의 부엌, 새벽 다섯 시에 국을 끓이던 부엌. 다 다른데 이상하게 다 비슷했습니다. 누군가 방금 밥을 먹었거나, 곧 먹을 것 같은 냄새가 났습니다.',
      '그중 열두 장을 골라 작은 갤러리 2층에 걸었습니다. 넓지 않은 자리라 오프닝 날 저녁에 다 모시지는 못할 것 같습니다. 전시는 열흘 동안 열어 두니, 편한 날 오셔도 됩니다.',
      '따뜻한 차를 끓여 두겠습니다. 사진을 한참 보셔도 괜찮고, 보다가 말을 걸어 주셔도 좋습니다. 소윤',
    ],
    date: '2026-12-19',
    time: '18:00',
    venue: '갤러리 우물 · 2층',
    venueAddress: '서울 마포구 망원로8길 21',
    venueLat: 37.5564928,
    venueLng: 126.9061795,
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'calendar',
        title: '문을 여는 날',
        template: 'calendarType1',
      },
      {
        component: 'gallery',
        title: '걸린 사진들',
        subTitle: 'TWELVE KITCHENS',
        template: 'galleryType4',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.kitchenWall,
          SHOWCASE_PHOTOS.kitchenStove,
          SHOWCASE_PHOTOS.kitchenSteam,
          SHOWCASE_PHOTOS.kitchenTable,
        ],
      },
      {
        component: 'countdown',
        title: '오프닝까지',
        onDayMessage: '오늘 저녁, 2층 문을 엽니다.',
        afterMessage: '전시는 {{eventDate+9}}까지 이어집니다. 오프닝 이후에도 천천히 오세요.',
      },
      {
        component: 'picture',
        title: '이백 장 중 열두 장',
        image: SHOWCASE_PHOTOS.kitchenHands,
        caption:
          '버린 사진이 훨씬 많습니다. 초점이 나간 것, 집주인이 손을 흔든 것, 너무 어두워 아무것도 안 보이는 것.',
      },
      {
        component: 'interview',
        title: '찍은 사람, 소윤',
        question: '남의 집 부엌을 찍는 일은 어떻게 시작했나요?',
        answer:
          '겨울에는 집에 있는 시간이 길어지잖아요. 그해에 창문 밖을 보는 대신 안을 보게 됐습니다. 부엌은 집에서 제일 솔직한 곳이에요. 정리되지 않은 것도 그대로 있고, 누가 어디에 뭘 두는지 다 보입니다. 처음엔 눈치가 보여서 다섯 집에서 거절을 당했어요. 그래도 한 집에서 찍게 해 준 사진이 좋아서 계속 부탁하게 됐습니다.',
        image: SHOWCASE_PHOTOS.kitchenPortrait,
      },
      {
        component: 'timeline',
        title: '오프닝 저녁의 순서',
        items: [
          {
            time: '18:00',
            title: '문을 엽니다',
            description:
              '계단으로 올라오시면 바로 사진이 걸려 있습니다. 차를 먼저 드셔도 됩니다.',
          },
          {
            time: '19:00',
            title: '작가와 한 바퀴',
            description:
              '열두 장을 차례로 보며 짧게 설명합니다. 중간에 질문하셔도 괜찮습니다.',
          },
          {
            time: '19:40',
            title: '찍지 못한 이야기',
            description:
              '어떤 집에서 무엇을 봤는지, 사진을 찍지 못한 집도 있었다는 이야기를 조금 합니다.',
          },
          {
            time: '20:20',
            title: '남아서 마저',
            description:
              '차와 빵을 더 준비해 두었습니다. 문은 아홉 시 반까지 열어 둡니다.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '그날의 차와 빵',
        subtitle: 'Tea, Bread, and Something Warm',
        style: 'bistro',
        courses: [
          {
            name: '차',
            dishes: ['대추차', '생강차'],
          },
          {
            name: '빵',
            dishes: ['호밀 식빵', '버터와 소금'],
          },
          {
            name: '곁들임',
            dishes: ['귤청', '구운 호두'],
          },
        ],
        note: '차는 계속 끓여 두고, 빵은 여덟 시에 한 번 더 가져옵니다.',
      },
      {
        component: 'eventGuide',
        title: '전시 기간에 있는 것들',
        intro: '오프닝에 못 오셔도 볼 수 있는 것들을 준비해 두었습니다.',
        items: [
          {
            title: '작가의 노트',
            description:
              '열두 장 옆에 작은 종이를 걸어 두었습니다. 찍은 날의 이야기와 그 집 주인이 해 준 말 한 줄.',
            time: '전시 기간 내내',
            place: '사진 옆',
          },
          {
            title: '엽서',
            description:
              '마음에 드는 사진 한 장을 엽서로 찍어 두었습니다. 한 장에 이천 원이고, 받은 돈은 다음 겨울 촬영에 보탭니다.',
            time: '13:00 – 20:00',
            place: '2층 입구 탁자',
          },
          {
            title: '조용한 시간',
            description:
              '평일 오후 세 시에서 다섯 시는 사람이 적습니다. 천천히 보고 싶으시면 그 시간을 권합니다.',
            time: '평일 15:00 – 17:00',
            place: '전시장 전체',
          },
        ],
      },
      {
        component: 'checklist',
        title: '오시기 전에',
        description: '자리가 넓지 않아 몇 가지만 미리 여쭙습니다.',
        items: [
          {
            label: '참석 여부',
            note: '오프닝은 서른 명쯤 앉을 수 있습니다. {{eventDate-3}}까지 알려 주시면 자리를 잡아 두겠습니다.',
          },
          {
            label: '복장',
            note: '2층까지 계단이 있고 바람이 셉니다. 따뜻하게 입고 오세요.',
          },
          {
            label: '촬영',
            note: '전시장 사진은 찍으셔도 됩니다. 다른 분 얼굴이 크게 나오지 않게만 부탁드립니다.',
          },
          {
            label: '입장료',
            note: '없습니다. 엽서를 사시면 그 돈은 작가에게 갑니다.',
          },
        ],
      },
      {
        component: 'place',
        title: '갤러리 우물',
        detail:
          '망원시장 골목을 지나 작은 철문을 열면 1층에 빵집이 있습니다. 그 옆 계단으로 2층에 올라오시면 됩니다. 문에 사진 한 장이 붙어 있습니다.',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '6호선',
        subwayStation: '망원역',
        subwayExit: '1번 출구',
        subwayWalk:
          '망원역 1번 출구에서 망원시장 방향으로 6분쯤 걸어오시면 됩니다. 시장 초입에서 오른쪽 골목으로 한 번만 꺾으면 됩니다.',
        busRoutes: '7011, 7733 · 망원시장 하차',
        parkingHours:
          '갤러리 앞에는 차를 세울 곳이 없습니다. 가까운 공영주차장을 이용해 주세요. 주말 저녁에는 자리가 금방 찹니다.',
        alternativeParking:
          '골목이 좁아 큰 차는 들어오기 어렵습니다. 주차장에서 걸어오시는 편이 낫습니다.',
      },
      {
        component: 'notice',
        title: '관람 안내',
        heading: '좁은 계단 하나로 오릅니다',
        message: [
          {
            label: '계단',
            body: '2층까지 좁은 계단이 하나입니다. 유모차나 큰 짐은 1층 빵집에 맡기실 수 있습니다.',
          },
          {
            label: '관람 시간',
            body: '오후 한 시부터 여덟 시까지 열고, 월요일은 쉽니다. 오프닝 날만 밤 아홉 시 반까지 엽니다.',
          },
          {
            label: '작품',
            body: '전시한 열두 장은 팔지 않습니다. 같은 사진으로 더 큰 인화를 원하시면 주문을 받아 다음 주에 드립니다.',
          },
        ],
        preset: 'time',
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '예약 없이 가도 되나요?',
            answer:
              '네. 오프닝 날 저녁만 자리가 모자랄 수 있어 미리 알려 주시면 좋습니다. 다른 날은 예약 없이 오셔도 됩니다.',
          },
          {
            question: '아이와 함께 가도 되나요?',
            answer:
              '괜찮습니다. 다만 2층 계단이 가파르니 손을 잡고 올라와 주세요. 아이가 심심해하면 1층 빵집에서 기다리셔도 됩니다.',
          },
          {
            question: '사진을 살 수 있나요?',
            answer:
              '전시한 열두 장은 팔지 않습니다. 엽서는 현장에서 살 수 있고, 큰 인화는 주문을 받아 다음 주에 드립니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '열두 집의 부엌을 다 보여 드리고 나면, 봄에 또 다른 문을 두드려 볼 생각입니다. {{eventDate}} 저녁, 천천히 오세요. 소윤 올림',
      },
    ],
  },
];
