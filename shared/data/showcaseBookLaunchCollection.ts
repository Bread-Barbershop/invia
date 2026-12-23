import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

// 2026-12-05 오전 11시 루틴 — 첫 책 출간 기념 낭독회.
//
// 카테고리 컬렉션 파일에 넣지 않고 여기에 둔 이유: 쇼케이스 미리보기의
// '이전/다음 초대장' 순서를 단언하는 테스트가 기존 배열 순서를 그대로 확인하고 있어,
// 새 템플릿은 그 끝(반려견 생일 다음)에만 더한다.
export const bookLaunchCollection: ShowcaseInvitation[] = [
  {
    type: 'seminar',
    id: 'showcase-71',
    poster: {
      filename: 'seminar_14',
      fontFamilies: [
        'Nanum Square Neo',
        '고운 바탕',
      ],
    },
    bgmId: 'quiet-signal',
    name: '책이 나왔습니다',
    tags: ['출간기념', '낭독회'],
    description: '작은 서점 2층에서 처음 책을 펴고, 두 편을 읽습니다.',
    palette: ['#F4EFE6', '#7A5C43', '#26241F'],
    font: '고운 바탕',
    bodyFont: 'SUIT',
    sectionStyle: 'paper',
    eyebrow: 'A FIRST BOOK',
    heading: '책이 나왔습니다',
    message: [
      '3년 동안 틈틈이 써 둔 글을 모아, 이번 주에 처음 책으로 받았습니다. 표지를 넘길 때 손이 조금 떨렸습니다.',
      '혼자 조용히 넘기기에는 아쉬워서, 책이 도착한 날부터 이 자리를 생각했습니다. 작은 서점 2층, 스무 명이 앉으면 꽉 차는 방입니다.',
      '책에서 두 편을 골라 읽고, 그 글을 왜 썼는지 이야기하겠습니다. 궁금한 것은 그때 편하게 물어 주세요.',
      '책을 사지 않으셔도 괜찮습니다. 오셔서 앉아 계신 것만으로 충분합니다. 지우 드림',
    ],
    date: '2027-01-17',
    time: '17:00',
    venue: '서점 문장 · 2층 낭독방',
    venueAddress: '서울 종로구 북촌로11길 12',
    venueLat: 37.5826,
    venueLng: 126.985,
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '3년치 원고',
        image: SHOWCASE_PHOTOS.bookManuscript,
        caption:
          '버린 글까지 세면 이만큼입니다. 책에 남은 것은 열여덟 편뿐입니다.',
      },
      {
        component: 'calendar',
        title: '책을 건네는 날',
        template: 'calendarType3',
      },
      {
        component: 'countdown',
        title: '책이 나오기까지',
        onDayMessage: '오늘입니다. 서점 문장 2층에서 기다리겠습니다.',
        afterMessage: '첫 독자가 되어 주셔서 고맙습니다. 낭독회 사진은 내일 보내 드릴게요.',
      },
      {
        component: 'gallery',
        title: '서점 문장의 겨울',
        subTitle: 'THE BOOKSHOP',
        template: 'galleryType2',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.bookTable,
          SHOWCASE_PHOTOS.bookShelves,
          SHOWCASE_PHOTOS.bookLamp,
        ],
      },
      {
        component: 'interview',
        title: '이 책에 대하여',
        question: '왜 하필 겨울에 쓴 글부터 묶었나요?',
        answer:
          '글을 쓰기 시작한 것이 겨울이었고, 끝까지 남은 글도 대부분 겨울에 쓴 것들이었습니다. 여름에 쓴 글은 거의 다 지웠어요. 추운 날의 문장이 조금 더 솔직해지더군요.',
        image: SHOWCASE_PHOTOS.bookTea,
      },
      {
        component: 'timeline',
        title: '저녁의 순서',
        items: [
          {
            time: '16:40',
            title: '문을 엽니다',
            description:
              '일찍 오셔도 괜찮습니다. 2층에 차를 준비해 두겠습니다.',
          },
          {
            time: '17:00',
            title: '낭독, 두 편',
            description:
              '「창문 쪽 자리」와 「일 년의 끝」을 읽습니다. 십오 분쯤 걸립니다.',
          },
          {
            time: '17:30',
            title: '이야기',
            description:
              '왜 이 글을 썼는지, 무엇을 지웠는지 이야기합니다. 질문은 중간에 하셔도 됩니다.',
          },
          {
            time: '18:10',
            title: '사인과 인사',
            description:
              '책을 가져오신 분은 앞장에 이름을 적어 드립니다. 급하지 않으니 다 하실 때까지 기다릴게요.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '책방의 다과',
        subtitle: 'Tea & Something Sweet',
        style: 'minimal',
        courses: [
          {
            name: '차',
            dishes: ['대추차', '유자차'],
          },
          {
            name: '곁들임',
            dishes: ['버터 스콘', '귤과 호두'],
          },
        ],
        note: '차는 두 번 더 내려 드립니다. 따뜻한 물은 옆에 두었어요.',
      },
      {
        component: 'eventGuide',
        title: '저녁에 있는 것들',
        intro: '오래 앉아 계셔도 좋도록 작은 것들을 준비했습니다.',
        items: [
          {
            title: '책갈피',
            description:
              '이 책의 첫 문장을 인쇄한 책갈피를 한 장씩 드립니다.',
            time: '도착할 때',
            place: '입구 테이블',
          },
          {
            title: '질문 쪽지',
            description:
              '말하기 어려운 질문은 종이에 적어 주세요. 낭독이 끝난 뒤에 대신 읽어 드립니다.',
            time: '낭독 뒤',
            place: '의자 옆',
          },
          {
            title: '남는 책',
            description:
              '그날 남은 책은 서점에 두고 갑니다. 다음 주에 오셔도 살 수 있어요.',
            time: '저녁 뒤',
            place: '1층 계산대',
          },
        ],
      },
      {
        component: 'checklist',
        title: '오시기 전에',
        description: '스무 자리라 미리 여쭙습니다.',
        items: [
          {
            label: '참석 여부',
            note: '{{eventDate-7}}까지 알려 주시면 자리를 잡아 두겠습니다.',
          },
          {
            label: '가지고 오실 것',
            note: '책은 없어도 됩니다. 조명이 조금 어두우니 안경이 필요하시면 챙겨 오세요.',
          },
          {
            label: '주차',
            note: '서점 앞에는 세울 곳이 없습니다. 근처 공영주차장을 알려 드릴게요.',
          },
          {
            label: '사진',
            note: '낭독 중에는 찍지 않으셔도 좋고, 찍으셔도 괜찮습니다. 다른 분 얼굴이 크게 나오지 않게만 부탁드립니다.',
          },
        ],
      },
      {
        component: 'place',
        title: '서점 문장',
        detail:
          '북촌로에서 골목으로 한 번 접어들면 낮은 담장에 나무 간판이 하나 있습니다. 문을 열고 1층 책장을 지나 2층으로 올라오시면 됩니다.',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '3호선',
        subwayStation: '안국역',
        subwayExit: '2번 출구',
        subwayWalk:
          '안국역 2번 출구에서 북촌로를 따라 10분쯤 걸어오시면 됩니다. 책방 앞 골목부터는 길이 가파릅니다.',
        busRoutes: '109번, 151번, 1711번을 타시면 북촌한옥마을에서 내리세요.',
        parkingHours:
          '서점 앞에는 주차할 곳이 없습니다. 북촌 공영주차장을 이용해 주세요. 차량 번호를 미리 알려 주시면 등록해 드립니다.',
        alternativeParking:
          '골목이 좁아 차로 들어오기 어렵습니다. 주차장에서 걸어서 3분 거리입니다.',
      },
      {
        component: 'notice',
        title: '안내',
        heading: '낭독하는 방은 조금 어둡습니다',
        message: [
          {
            label: '자리',
            body: '스무 석을 준비합니다. 예약 없이 오셔도 서 있을 자리는 있습니다.',
          },
          {
            label: '촬영',
            body: '행사 사진은 서점에서 한두 장만 찍어 다음 날 보내 드립니다.',
          },
        ],
        preset: 'time',
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '책을 미리 사야 하나요?',
            answer:
              '아닙니다. 그날 서점에서도 살 수 있고, 사지 않으셔도 앉아 계실 수 있습니다. 첫 인쇄가 오백 부라 그날 다 팔리면 다음 주에 다시 들어옵니다.',
          },
          {
            question: '낭독 중에 아이와 잠시 나가도 될까요?',
            answer:
              '낭독은 15분 정도 걸립니다. 그동안 1층 책방에서 아이와 책을 보다가 다시 올라오셔도 돼요.',
          },
          {
            question: '늦게 도착하면 들어갈 수 없나요?',
            answer:
              '낭독이 시작된 뒤에 오시면 문 옆자리로 안내해 드립니다. 조용히 들어오시면 됩니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '책을 덮은 뒤에도 한참 앉아 계셔도 좋습니다. {{eventDate}}, 서점 문장에서 기다리겠습니다. 지우 올림',
      },
    ],
  },
];
