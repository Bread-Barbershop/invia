import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

// 2026-12-10 오전 11시 루틴 — 성북동 집 거실의 작은 하우스 콘서트(살롱 음악회).
//
// 카테고리 컬렉션 파일에 넣지 않고 여기에 둔 이유: 쇼케이스 미리보기의
// '이전/다음 초대장' 순서를 단언하는 테스트가 기존 배열 순서를 그대로 확인하고 있어,
// 새 템플릿은 그 끝(책 낭독회 다음)에만 더한다.
export const salonConcertCollection: ShowcaseInvitation[] = [
  {
    name: '겨울 살롱',
    description:
      '성북동 집의 거실에서 여는 작은 음악회. 첼로와 피아노, 그리고 열두 개의 의자.',
    tags: ['하우스 콘서트', '살롱 음악회', '홈파티', '겨울'],
    palette: ['#14100F', '#C9A227', '#F6EFE3'],
    eyebrow: 'A WINTER SALON CONCERT',
    heading: '겨울 살롱',
    date: '2026-12-19',
    time: '19:30',
    venue: '성북동의 집 · 거실',
    venueAddress: '서울 성북구 성북로4길 17',
    venueLat: 37.593,
    venueLng: 126.9964,
    font: 'Hahmlet',
    bodyFont: '나눔 스퀘어 네오',
    sectionStyle: 'paper',
    id: 'showcase-75',
    type: 'homeParty',
    message: [
      '12월 19일 토요일 저녁 일곱 시 반, 성북동 집의 거실에서 작은 음악회를 엽니다. 작년 겨울에도 같은 자리에서 했고, 올해는 첼로와 피아노로 두 사람이 옵니다.',
      '의자는 열두 개만 놓습니다. 소파와 창가, 바닥에 앉아 한 시간 남짓 듣는 정도의 자리입니다. 악기와 가까워서, 숨소리까지 들릴 겁니다.',
      '프로그램은 생상스의 백조로 시작해 겨울에 곁들이는 짧은 곡들을 지나, 바흐의 아리아로 닫습니다. 곡과 곡 사이에는 아무 말도 넣지 않았습니다.',
      '연주가 끝나면 차와 따뜻한 것을 나눕니다. 오실 때는 편한 옷이면 충분합니다.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '연주가 시작되는 자리',
        image: SHOWCASE_PHOTOS.salonKeys,
        caption:
          '거실 창가의 피아노. 조명은 한 단만 낮추고, 나머지는 촛불에 맡깁니다.',
      },
      {
        component: 'calendar',
        title: '일시',
        template: 'calendarType8',
      },
      {
        component: 'timeline',
        title: '저녁의 순서',
        items: [
          {
            time: '19:10',
            title: '문을 엽니다',
            description:
              '차를 따르고, 앉을 자리를 고르시면 됩니다. 신발은 현관에 두고 오세요.',
          },
          {
            time: '19:30',
            title: '1부',
            description:
              '생상스의 백조로 시작해, 겨울에 곁들이는 짧은 곡 네 곡을 연주합니다.',
          },
          {
            time: '20:10',
            title: '쉬는 시간',
            description:
              '십오 분. 창가에서 바깥을 보시거나, 악기를 가까이에서 보셔도 좋습니다.',
          },
          {
            time: '20:25',
            title: '2부',
            description:
              '바흐의 아리아 두 곡과, 두 사람이 함께 편곡한 곡 하나로 이어집니다.',
          },
          {
            time: '21:10',
            title: '차와 이야기',
            description:
              '따뜻한 차와 빵을 나누고, 연주자와 이야기 나누셔도 좋습니다.',
          },
        ],
      },
      {
        component: 'gallery',
        title: '작년 겨울, 같은 거실에서',
        template: 'galleryType1',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.salonPiano,
          SHOWCASE_PHOTOS.salonTable,
          SHOWCASE_PHOTOS.salonString,
        ],
      },
      {
        component: 'interview',
        title: '연주하는 사람에게 묻다',
        question: '집에서 연주하는 것과 무대에서 연주하는 것은 어떻게 다른가요?',
        answer:
          '거실에서는 사람의 얼굴이 다 보입니다. 숨을 고르는 소리도 들리고요. 대신 곡을 시작하기 전에, 모두가 같은 공기를 마시고 있다는 게 느껴집니다. 그래서 첫 음을 훨씬 조용히 냅니다.',
        image: SHOWCASE_PHOTOS.salonPlayer,
      },
      {
        component: 'mealMenu',
        title: '연주 뒤에 나오는 것',
        subtitle: 'Tea & Small Plates',
        style: 'minimal',
        courses: [
          {
            name: '따뜻한 것',
            dishes: [
              {
                name: '대추차 · 진저 레몬티',
                description: '주전자에 데워 두고, 잔에 따라 드립니다.',
              },
            ],
          },
          {
            name: '곁들임',
            dishes: [
              {
                name: '치즈와 크래커',
                description: '마른 과일과 견과, 버터 파운드 케이크',
              },
            ],
          },
          {
            name: '마무리',
            dishes: [
              {
                name: '따뜻한 물',
                description: '돌아가실 때 잔을 하나 더 채워 드립니다.',
              },
            ],
          },
        ],
        note: '술은 준비하지 않습니다. 가져오셔도 좋지만, 연주 중에는 조용히 부탁드립니다.',
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 골목 안쪽, 대문 옆 작은 종을 눌러 주세요',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '4호선',
        subwayStation: '한성대입구역',
        subwayExit: '6번 출구',
        subwayWalk:
          '성북로를 따라 언덕으로 12분. 저녁에는 골목이 어두우니 천천히 오세요.',
        busRoutes: '성북구청 정류장 · 111, 2112',
        parkingHours: '골목 안 주차는 어렵습니다.',
        alternativeParking: '성북구청 공영주차장 (도보 6분, 유료)',
      },
      {
        component: 'notice',
        title: '알아두실 점',
        heading: '열두 자리, 한 시간 반',
        message: [
          {
            label: '자리',
            body: '자리는 열두 개입니다. 두 분이 오시면 네 자리가 남습니다.',
          },
          {
            label: '연주 중',
            body: '곡이 시작되면 문을 닫습니다. 늦으시면 쉬는 시간에 들어오실 수 있습니다.',
          },
          {
            label: '사진',
            body: '연주 중 사진은 찍지 말아 주세요. 끝난 뒤에는 얼마든지 괜찮습니다.',
          },
        ],
        preset: 'time',
        image: SHOWCASE_PHOTOS.salonBread,
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '혼자 가도 어색하지 않을까요?',
            answer:
              '혼자 오시는 분이 더 많습니다. 앉는 자리도 정해 두지 않아, 옆 사람과 자연스럽게 이야기하게 됩니다.',
          },
          {
            question: '무엇을 입고 가야 하나요?',
            answer: '집에서 편하게 입으시던 옷이면 됩니다. 슬리퍼는 준비해 둡니다.',
          },
          {
            question: '참가비가 있나요?',
            answer:
              '없습니다. 다만 다음 계절에도 이 자리를 이어가고 싶어서, 마음에 드는 차 한 봉지가 있으면 가져오셔도 좋습니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '문을 열어 두겠습니다. 조용히 오셔도, 조금 늦으셔도 괜찮습니다.',
      },
    ],
  },
];
