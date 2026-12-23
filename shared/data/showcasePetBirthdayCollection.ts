import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

// 2026-12-04 정기 11시 루틴 — 반려견 첫 생일.
//
// 카테고리 컬렉션 파일에 넣지 않고 따로 둔 이유: 홈 쇼케이스의 '이전/다음 초대장'
// 순서를 단언하는 테스트(`ShowcasePreviewProvider.test.tsx`)가 기존 구간을 그대로
// 확인하고 있어, 새 템플릿은 배열 맨 끝(송년·신년 다음)에만 더한다.
export const petBirthdayCollection: ShowcaseInvitation[] = [
  {
    type: 'birthday',
    id: 'showcase-68',
    poster: {
      filename: 'birthday_14',
      fontFamilies: [
        '나눔 스퀘어 네오',
        '고운 바탕',
      ],
    },
    bgmId: 'honey-in-blue',
    name: '콩이의 첫 생일',
    tags: ['반려견', '작은 생일상'],
    description:
      '한 살이 된 강아지의 생일. 거실 러그를 걷어 두고 열 명 남짓만 부릅니다.',
    palette: ['#F6F1E7', '#6E7A5A', '#2E2A24'],
    font: '고운 바탕',
    bodyFont: 'SUIT',
    sectionStyle: 'paper',
    eyebrow: 'HAPPY FIRST BIRTHDAY',
    heading: '콩이의 첫 생일',
    message: [
      '작년 겨울, 눈이 그친 밤에 콩이가 우리 집에 왔습니다. 손바닥만 하던 녀석이 이제는 현관 벨만 울려도 거실 끝까지 달려 나옵니다.',
      '한 살이 되는 날, 콩이가 좋아하는 사람들만 불러 조촐하게 생일상을 차리려 합니다. 러그를 걷어 두고, 콩이가 제일 좋아하는 창가 자리를 비워 두었어요.',
      '따뜻한 코코아 한 잔 들고 잠깐 들러 주세요. 낯선 얼굴도 금방 좋아하는 아이입니다.',
      '{{eventDate:weekday}} 저녁, 집에서 뵙겠습니다.',
    ],
    date: '2026-12-20',
    time: '17:00',
    venue: '연남동 · 성미산 자락 작은 집',
    venueAddress: '서울 마포구 성미산로 161',
    venueLat: 37.5631,
    venueLng: 126.9253,
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'countdown',
        title: '콩이의 생일까지',
        onDayMessage: '오늘이에요. 콩이가 문 앞에서 기다리고 있습니다.',
        afterMessage: '함께해 주셔서 고마워요. 내년에도 부를게요.',
      },
      {
        component: 'calendar',
        title: '오시는 날',
        subTitle: 'WHEN',
        template: 'calendarType7',
      },
      {
        component: 'place',
        title: '오시는 곳',
        subTitle: 'WHERE',
        detail: '· 초록 대문, 2층. 문이 열려 있으면 그냥 들어오세요.',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '2호선 · 공항철도',
        subwayStation: '홍대입구역',
        subwayExit: '3번 출구',
        subwayWalk:
          '3번 출구에서 성미산로를 따라 십 분쯤 걸어오세요. 가로수가 끝나는 지점에서 오른쪽으로 꺾으면 초록 대문이 나옵니다.',
        busRoutes: '마포 08 · 7011 (성미산입구 하차, 도보 2분)',
        parkingHours:
          '골목에는 차를 세울 수 없습니다. 성미산 공영주차장에 세우고 걸어오세요.',
        alternativeParking:
          '주차장에서 집까지 삼 분입니다. 짐이 있으면 마중 나가겠습니다.',
      },
      {
        component: 'timeline',
        title: '그날의 저녁',
        items: [
          {
            time: '17:00',
            title: '도착',
            description: '현관에서 신발만 벗고 들어오세요. 콩이가 먼저 인사합니다.',
          },
          {
            time: '17:30',
            title: '산책',
            description: '성미산 둘레길 한 바퀴. 목줄과 배변봉투는 챙겨 두었습니다.',
          },
          {
            time: '18:00',
            title: '케이크',
            description: '콩이 케이크에 초 하나. 같이 불어 주세요.',
          },
          {
            time: '18:30',
            title: '사진',
            description: '창가 소파 앞에서 한 장씩. 콩이는 사진 찍는 걸 좋아합니다.',
          },
        ],
      },
      { component: 'divider', height: 40, thickness: 2, color: '#6E7A5A' },
      {
        component: 'picture',
        title: '우리 집 창가',
        image: SHOWCASE_PHOTOS.petWindow,
        caption: '해가 드는 오후면 꼭 여기서 잠이 듭니다. 이 집에서 제일 좋아하는 자리예요.',
      },
      {
        component: 'gallery',
        title: '요즘의 콩이',
        subTitle: 'THESE DAYS',
        template: 'galleryType7',
        ratio: '3:4',
        images: [
          SHOWCASE_PHOTOS.petHug,
          SHOWCASE_PHOTOS.petFlowers,
          SHOWCASE_PHOTOS.petBrush,
          SHOWCASE_PHOTOS.petClose,
        ],
      },
      {
        component: 'mealMenu',
        title: '생일상',
        subtitle: 'ON THE TABLE',
        style: 'garden',
        note: '못 먹는 재료가 있다면 알려 주세요. 콩이 간식은 전용 그릇에 담아 둘게요.',
        courses: [
          {
            name: '콩이 몫',
            dishes: [
              {
                name: '닭가슴살 케이크',
                description: '요거트로 얇게 아이싱했어요.',
              },
              '말린 오리 육포',
            ],
          },
          {
            name: '사람 몫',
            dishes: [
              {
                name: '핫초코와 크림라떼',
                description: '우유 대신 두유도 준비해 두었습니다.',
              },
              '브라우니와 버터 쿠키',
            ],
          },
        ],
      },
      {
        component: 'dressCode',
        title: '옷차림',
        colors: ['#F1E7D8', '#6E7A5A', '#2E2A24'],
        guidelines: [
          '털이 묻어도 괜찮은 옷으로 와 주세요.',
          '바닥에 앉아 놀 예정이라 편한 바지가 좋습니다.',
          '해가 지면 쌀쌀해요. 두꺼운 양말을 챙겨 오세요.',
        ],
      },
      {
        component: 'notice',
        preset: 'party',
        title: '알려드릴 것',
        heading: '작은 집이라, 몇 가지만',
        message: [
          {
            label: '강아지와 함께',
            body: '다른 아이들이 놀라지 않게 목줄을 잠깐 잡아 주세요. 물그릇은 거실 한쪽에 두었습니다.',
          },
          {
            label: '사진',
            body: '콩이 사진은 마음껏 찍어 주세요. 사람 얼굴이 크게 나온 사진은 올리기 전에 한 번만 물어봐 주세요.',
          },
        ],
        image: SHOWCASE_PHOTOS.petNotice,
      },
      {
        component: 'faq',
        title: '궁금할 만한 것들',
        items: [
          {
            question: '아이와 함께 가도 되나요?',
            answer:
              '네. 콩이가 낯선 얼굴을 보면 짖기도 해서 처음 인사는 조금 떨어져서 해 주세요. 콩이는 제가 데리고 있을게요.',
          },
          {
            question: '선물은 챙겨야 하나요?',
            answer:
              '콩이는 공을 굴려 주는 사람을 제일 좋아해요. 선물은 생략하고 한 번씩만 놀아 주세요.',
          },
          {
            question: '주차가 되나요?',
            answer:
              '골목에는 차를 세울 수 없어요. 성미산 공영주차장을 이용하시고, 짐이 있으면 미리 말씀해 주세요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '{{eventDate}} 저녁, 콩이가 문 앞에서 기다리고 있을게요.',
      },
    ],
  },
];
