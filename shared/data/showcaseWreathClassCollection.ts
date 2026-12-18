import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

// 2026-12-09 오전 11시 루틴 — 연남동 공방의 겨울 리스 원데이 클래스.
//
// 카테고리 컬렉션 파일에 넣지 않고 여기에 둔 이유: 쇼케이스 미리보기의
// '이전/다음 초대장' 순서를 단언하는 테스트가 기존 배열 순서를 그대로 확인하고 있어,
// 새 템플릿은 그 끝(책 낭독회 다음)에만 더한다.
export const wreathClassCollection: ShowcaseInvitation[] = [
  {
    name: '초록을 엮는 저녁',
    description:
      '연남동 공방에서 여는 겨울 리스 원데이 클래스. 여덟 자리, 두 시간의 저녁 수업.',
    tags: ['원데이 클래스', '플라워 클래스', '리스', '공방', '겨울'],
    palette: ['#F4EFE6', '#3B4A3A', '#2A2A26'],
    eyebrow: 'ONE-DAY WREATH CLASS',
    heading: '초록을 엮는 저녁',
    date: '2026-12-17',
    time: '19:00',
    venue: '공방 여백 · 연남동',
    venueAddress: '서울 마포구 성미산로 152',
    venueLat: 37.5621,
    venueLng: 126.9226,
    font: '고운 바탕',
    bodyFont: 'SUIT',
    sectionStyle: 'paper',
    id: 'showcase-74',
    poster: {
      filename: 'seminar_15',
      fontFamilies: [
        '나눔 스퀘어 네오',
        '고운 바탕',
      ],
    },
    bgmId: 'quiet-step-to-forever',
    type: 'seminar',
    message: [
      '{{eventDate:weekday}} 저녁 일곱 시, 연남동 골목의 작은 공방에서 리스를 만듭니다. 올해는 처음으로 수업을 열고, 여덟 분만 받기로 했습니다.',
      '자작나무 가지에 구상나무와 유칼립투스를 올리고, 마른 오렌지와 계피, 솔방울을 하나씩 답니다. 두 시간이면 손에 한 점이 남습니다.',
      '손이 느린 분도 끝에는 자기 리스를 들고 나가게 됩니다. 잘 만드는 것보다 마음에 드는 자리를 하나 찾는 저녁이면 좋겠습니다.',
      '만든 리스는 그날 바로 가져가실 수 있습니다. 문에 걸어 두면, 겨울이 한 겹 남는 셈입니다.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '작업대 위의 두 시간',
        image: SHOWCASE_PHOTOS.wreathHands,
        caption:
          '철사 대신 가지끼리 엇갈려 엮습니다. 처음엔 어색해도 두어 번 감으면 손이 기억합니다.',
      },
      {
        component: 'calendar',
        title: '수업 일시',
        template: 'calendarType9',
      },
      {
        component: 'timeline',
        title: '수업 흐름',
        items: [
          {
            time: '18:40',
            title: '문을 열고, 차를 따릅니다',
            description:
              '도착하시면 따뜻한 차부터 드립니다. 앞치마와 가위는 자리에 준비해 둡니다.',
          },
          {
            time: '19:00',
            title: '가지 다듬기',
            description:
              '자작나무 가지를 손에 맞게 자르고, 구상나무와 유칼립투스를 길이별로 나눕니다.',
          },
          {
            time: '19:30',
            title: '엮기',
            description:
              '철사 없이 가지끼리 엇갈리게 엮습니다. 손이 아프면 잠깐 쉬셔도 됩니다.',
          },
          {
            time: '20:10',
            title: '장식',
            description:
              '마른 오렌지와 계피, 솔방울 중 마음에 드는 것을 골라 답니다.',
          },
          {
            time: '20:40',
            title: '마무리',
            description: '이름표를 달고, 켜진 저녁에 사진을 한 장씩 남깁니다.',
          },
        ],
      },
      {
        component: 'gallery',
        title: '지난 겨울, 같은 작업대에서',
        template: 'galleryType3',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.wreathRibbon,
          SHOWCASE_PHOTOS.wreathMinimal,
          SHOWCASE_PHOTOS.wreathStudio,
        ],
      },
      {
        component: 'mealMenu',
        title: '차와 다과',
        subtitle: '수업 내내 곁에 두는 것들',
        style: 'ivy',
        courses: [
          {
            name: '다과상',
            dishes: ['대추차 · 유자차', '호두 정과', '버터 스콘', '귤 마들렌'],
          },
          {
            name: '마실 것',
            dishes: ['따뜻한 물', '보리차'],
          },
        ],
        note: '차는 수업 내내 채워 드립니다. 알레르기가 있으시면 신청할 때 알려 주세요.',
      },
      {
        component: 'checklist',
        title: '챙겨 오실 것',
        description:
          '가위와 앞치마는 공방에 있습니다. 아래 세 가지만 생각해 오세요.',
        items: [
          {
            label: '편한 소매',
            note: '가지가 옷에 걸립니다. 소매가 좁은 옷이 편합니다.',
          },
          {
            label: '가져갈 가방',
            note: '리스 지름은 30cm 남짓입니다. 종이봉투도 괜찮습니다.',
          },
          {
            label: '손에 익은 가위',
            note: '공방 가위를 드리지만, 쓰던 가위가 있으면 가져오셔도 됩니다.',
          },
        ],
      },
      {
        component: 'speakerInformation',
        title: '가르치는 사람',
        name: '연우',
        bio: '연남동에서 열 해째 꽃을 다루고 있습니다. 결혼식 장식과 계절 수업을 오가며, 요즘은 겨울 가지를 엮는 일을 가장 좋아합니다.',
        image: SHOWCASE_PHOTOS.wreathTeacher,
      },
      {
        component: 'interview',
        title: '플로리스트에게 묻다',
        question: '왜 하필 겨울에 리스를 만드나요?',
        answer:
          '한 해 중 가장 조용한 재료가 겨울 가지입니다. 잎이 진 뒤에야 가지의 모양이 보이거든요. 그걸 둥글게 엮으면 지나간 계절을 한 바퀴 접어 두는 기분이 납니다.',
        image: SHOWCASE_PHOTOS.wreathDoor,
      },
      {
        component: 'organizerInformation',
        title: '수업을 여는 곳',
        organizer: '공방 여백',
        message:
          '연남동 골목 2층, 나무 작업대 여섯 개가 놓인 작은 공방입니다. 평소에는 꽃과 가지로 집을 꾸미는 물건을 만듭니다.',
        image: SHOWCASE_PHOTOS.wreathAtelier,
      },
      {
        component: 'place',
        title: '공방 여백',
        detail: '· 골목 안쪽, 나무 계단 2층',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '2호선 · 공항철도',
        subwayStation: '홍대입구역',
        subwayExit: '3번 출구',
        subwayWalk:
          '성미산로를 따라 골목으로 8분. 저녁에는 가로등이 켜져 있습니다.',
        busRoutes: '동교동삼거리 정류장 · 271, 602, 7016',
        parkingHours: '건물 주차는 없습니다.',
        alternativeParking: '연남 공영주차장(도보 3분, 유료)',
      },
      {
        component: 'notice',
        title: '알아두실 점',
        heading: '여덟 자리, 두 시간',
        message: [
          {
            label: '신청',
            body: '이름과 인원을 남겨 주시면 자리를 잡아 둡니다. 여덟 자리가 차면 그대로 마감합니다.',
          },
          {
            label: '참가비',
            body: '한 분 68,000원입니다. 재료와 차, 다과가 모두 들어 있습니다.',
          },
          {
            label: '취소',
            body: '사흘 전까지 알려 주시면 전액 돌려드립니다. 그 뒤에는 재료를 준비해 두어 절반만 돌려드립니다.',
          },
        ],
        preset: 'time',
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '혼자 가도 어색하지 않을까요?',
            answer:
              '혼자 오시는 분이 더 많습니다. 두 분씩 짝을 지어 서로의 리스를 봐 주는 정도라, 편하게 오셔도 됩니다.',
          },
          {
            question: '손재주가 없어도 만들 수 있나요?',
            answer:
              '네. 자르고 엮는 순서를 하나씩 같이 합니다. 지난 수업에서도 처음 하는 분이 대부분이었습니다.',
          },
          {
            question: '아이와 함께 갈 수 있나요?',
            answer:
              '초등학교 3학년 이상이면 보호자와 함께 참여할 수 있습니다. 다만 가위를 쓰니 자리는 따로 안내드립니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '문을 열면 겨울이 한 겹 걸립니다. 그 저녁에 뵙겠습니다. — 연우',
      },
    ],
  },
];
