import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

// 카운트다운은 개막 다음 날부터 afterMessage를 보여 준다. 사흘간의 마켓은
// 첫날부터 종료 후까지 모두 정확한 날짜와 운영 시간을 표시한다.
const postcardMarketSchedule =
  '2026년 12월 18일(금)부터 20일(일)까지\n매일 낮 12시부터 저녁 7시까지';

// 2026-12-03 야간 신규 템플릿 2종 — 감성 스몰 웨딩과 겨울 그림엽서 마켓.
//
// 카테고리 컬렉션 파일에 넣지 않고 여기에 모아 둔 이유: 쇼케이스 미리보기의
// '이전/다음 초대장' 순서를 단언하는 테스트(`ShowcasePreviewProvider.test.tsx`)가
// 기존 배열 순서(22→23→24→58→64→25, 44→…→62→0)를 그대로 확인하고 있어,
// 새 템플릿은 그 두 구간 바깥(세미나 다음, 가족 모임 앞)에만 더한다.
export const newTemplateCollection: ShowcaseInvitation[] = [
  {
    type: 'wedding',
    id: 'showcase-66',
    name: '책방 마당의 작은 결혼식',
    tags: ['스몰웨딩'],
    description:
      '동네 책방 마당에 서른 개의 의자를 놓고 여는, 서두르지 않는 작은 결혼식.',
    palette: ['#F7F3EA', '#6F7F5E', '#3B3D36'],
    font: '고운 바탕',
    bodyFont: 'SUIT',
    sectionStyle: 'paper',
    eyebrow: 'A SMALL WEDDING',
    heading: '책방 마당에서 결혼합니다',
    message: [
      '같이 다니던 동네 책방에 마당이 있다는 걸 알게 된 건 작년 겨울이었습니다. 그날부터 두 사람은 여기서 결혼하면 좋겠다고, 농담처럼 말해 왔습니다.',
      '큰 홀도, 긴 순서도 없이 서른 명만 모시고 예식을 올립니다. 끝나면 마당에 긴 식탁을 펴고 해가 질 때까지 천천히 저녁을 나누려 합니다.',
      '오시는 길이 조금 헷갈리실 수 있어요. 골목 안쪽이라 주차가 어렵습니다. 가까운 주차장과 오시는 길을 아래에 적어 두었습니다.',
      '도현 · 예린 올림',
    ],
    date: '2027-05-15',
    time: '16:00',
    venue: '책방 서로 · 마당',
    venueAddress: '서울 마포구 와우산로29길 12',
    venueLat: 37.5537,
    venueLng: 126.9223,
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'coupleIntroduction',
        title: '두 사람',
        groom: '도현',
        bride: '예린',
        story:
          '책방에서 같은 책을 두 번 집어 든 것이 시작이었습니다. 그 뒤로 매달 마지막 주 토요일은 이 마당에서 만났고, 오늘은 그 마당에 의자를 놓습니다. 두 사람이 나란히 앉아 읽는 시간이 좋아서, 그 시간을 지켜봐 줄 사람들을 부릅니다.',
      },
      {
        component: 'calendar',
        title: '예식 일시',
        template: 'calendarType3',
      },
      {
        component: 'countdown',
        title: '예식까지',
        eventDateTime: '2027-05-15T16:00',
        onDayMessage: '오늘입니다. 마당에서 기다리고 있을게요.',
        afterMessage: '함께해 주셔서 고마웠습니다. 사진은 곧 보내 드릴게요.',
      },
      {
        component: 'gallery',
        title: '식 전, 마당의 오후',
        subTitle: 'BEFORE THE CEREMONY',
        template: 'galleryType2',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.bookshopDetail,
          SHOWCASE_PHOTOS.bookshopTable,
          SHOWCASE_PHOTOS.bookshopGuests,
        ],
      },
      {
        component: 'picture',
        title: '서른 개의 의자',
        image: SHOWCASE_PHOTOS.bookshopCeremony,
        caption:
          '의자마다 손님 이름을 적은 작은 종이를 놓아 두었습니다. 자리는 정해 두지 않았으니, 앉고 싶은 사람 옆에 앉으세요. 마당이 좁아 서른 개가 전부입니다.',
      },
      {
        component: 'timeline',
        title: '예식 순서',
        items: [
          {
            time: '15:30',
            title: '도착, 마당에서 차 한 잔',
            description:
              '초록 대문을 열고 들어오시면 마당 왼쪽에 차를 두었습니다. 자유롭게 앉아 계세요.',
          },
          {
            time: '16:00',
            title: '예식',
            description:
              '긴 순서 없이, 두 사람이 서로에게 인사하고 서른 분께 인사를 드립니다.',
          },
          {
            time: '16:40',
            title: '다 같이 한 장',
            description:
              '책장 앞에 모여 사진을 찍습니다. 해가 아직 높아 빛이 좋습니다.',
          },
          {
            time: '17:30',
            title: '마당의 저녁',
            description:
              '긴 식탁에 둘러앉아 저녁을 나눕니다. 늦게 오셔도 자리는 남겨 두겠습니다.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '마당의 저녁',
        subtitle: 'Dinner in the Yard',
        style: 'bistro',
        courses: [
          {
            name: '먼저',
            dishes: ['구운 채소와 리코타', '바질 오일과 소금'],
          },
          {
            name: '메인',
            dishes: ['허브 닭구이', '감자 그라탱과 어린잎'],
          },
          {
            name: '마지막',
            dishes: ['레몬 타르트', '따뜻한 홍차'],
          },
        ],
        note: '술은 마당 한쪽에 조용히 두었습니다. 마시지 않으셔도 괜찮도록 차와 주스를 넉넉히 준비합니다.',
      },
      {
        component: 'dressCode',
        title: '복장',
        colors: ['#F7F3EA', '#6F7F5E', '#B08968'],
        guidelines: [
          '정해진 색은 없습니다. 편한 옷으로 오세요.',
          '마당이 비탈이라 굽이 낮은 신발을 권합니다.',
          '해가 지면 쌀쌀합니다. 얇은 겉옷을 하나 챙겨 주세요.',
        ],
      },
      {
        component: 'notice',
        preset: 'time',
        title: '예식 안내',
        heading: '이웃집과 붙어 있는 마당이라',
        message: [
          {
            label: '소리 · 사진',
            body: '예식 동안은 목소리를 조금만 낮춰 주세요. 사진은 예식이 끝난 뒤에 다 같이 찍겠습니다.',
          },
          {
            label: '아이와 함께',
            body: '아이와 함께 오셔도 좋습니다. 마당 한쪽에 돗자리와 아이 의자를 펴 두겠습니다.',
          },
        ],
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 골목 안쪽, 초록 대문. 문이 열려 있으면 안으로 들어오세요.',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '2호선 · 공항철도',
        subwayStation: '홍대입구역',
        subwayExit: '7번 출구',
        subwayWalk:
          '홍대입구역 7번 출구에서 와우산로29길을 따라 여덟 분쯤 걸어오시면 됩니다. 골목이 좁아 큰 차보다 걸어오시는 편을 권합니다.',
        busRoutes: '마포 08 · 7016 (서교동주민센터 하차, 도보 3분)',
        parkingHours:
          '서교공영주차장을 이용해 주세요. 걸어서 5분 거리이고, 예식 시간 세 시간은 저희가 확인해 드립니다.',
        alternativeParking:
          '골목길에 세우시면 견인될 수 있습니다. 주차장에 세우시고 연락 주시면 마중 나가겠습니다.',
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message:
          '축의금은 사양하려 했는데, 마음을 전하고 싶어 하시는 분들이 계셔서 계좌만 조용히 적어 둡니다. 오셔서 함께해 주시는 것만으로 충분합니다.',
        groups: [
          {
            name: '신랑 측',
            accounts: [{ name: '도현', bank: '신한은행', account: '' }],
          },
          {
            name: '신부 측',
            accounts: [{ name: '예린', bank: '국민은행', account: '' }],
          },
        ],
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '아이와 함께 가도 되나요?',
            answer:
              '물론입니다. 마당 한쪽에 돗자리와 낮은 의자를 두고, 아이가 먹을 수 있는 과일과 주스를 준비하겠습니다. 책장 아래 작은 그림책도 몇 권 꺼내 두겠습니다.',
          },
          {
            question: '주차는 어떻게 하나요?',
            answer:
              '골목 안에는 세울 수 없습니다. 서교공영주차장에 세우시고 다섯 분쯤 걸어오시면 됩니다. 예식 시간 세 시간은 저희가 확인해 드리니, 나가실 때 말씀해 주세요.',
          },
          {
            question: '늦게 도착하면 어떻게 하나요?',
            answer:
              '예식은 서른 분이면 끝나고, 그 뒤로는 마당에서 저녁을 먹습니다. 늦으셔도 자리는 그대로 두고 따뜻한 것만 새로 데워 드릴게요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '서른 명과 서른 개의 의자로 시작하는 하루입니다. 천천히 오세요. 도현 · 예린 올림',
      },
    ],
  },
  {
    name: '겨울 그림엽서 마켓',
    tags: ['팝업', '일러스트'],
    description: '성수동 작은 작업실에서 세 사람이 그린 그림과 백 장의 엽서를 나누는 사흘.',
    palette: ['#F6F1E6', '#A9694F', '#33302B'],
    eyebrow: 'WINTER POSTCARD MARKET',
    heading: '백 장의 엽서가 기다립니다',
    date: '2026-12-18',
    time: '12:00',
    venue: '작업실 온기 · 2층',
    venueAddress: '서울 성동구 성수이로7길 8',
    venueLat: 37.5446,
    venueLng: 127.0557,
    font: '고운 바탕',
    bodyFont: 'SUIT',
    sectionStyle: 'paper',
    id: 'showcase-67',
    type: 'exhibition',
    message: [
      '한 해 동안 그린 그림 중에서 백 장을 골라 엽서로 찍었습니다. 큰 전시가 아니라, 작업실 문을 열고 손님을 맞는 작은 마켓입니다.',
      '엽서는 한 장에 삼천 원, 다섯 장을 고르면 만 이천 원입니다. 포장은 신문지와 실로만 합니다.',
      '따뜻한 차를 끓여 두겠습니다. 오래 머무셔도 괜찮습니다.',
      '셈 · 모래 · 유월',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'calendar',
        title: '여는 날',
        template: 'calendarType1',
      },
      {
        component: 'countdown',
        title: '마켓 일정',
        eventDateTime: '2026-12-18T12:00',
        onDayMessage: postcardMarketSchedule,
        afterMessage: postcardMarketSchedule,
      },
      {
        component: 'eventGuide',
        title: '마켓에서',
        intro: '정해진 순서는 없습니다. 이런 것들을 준비해 두었어요.',
        items: [
          {
            title: '엽서 고르기',
            description:
              '백 장을 벽과 탁자에 나누어 걸어 두었습니다. 하나씩 들춰 보시고, 마음에 드는 것을 탁자 위에 모아 두세요.',
            time: '12:00 – 19:00',
            place: '2층 안쪽 벽',
          },
          {
            title: '판화 찍어 보기',
            description:
              '모래가 린넨 판화를 찍습니다. 원하시면 직접 롤러를 굴려 한 장 찍어 가셔도 됩니다. 손에 묻어도 지는 잉크입니다.',
            time: '15:00',
            place: '창가 작업대',
          },
          {
            title: '그림 이야기',
            description:
              '유월이 엽서에 담긴 그림을 한 장씩 설명합니다. 어떤 골목에서 그렸는지, 무엇을 보고 그렸는지.',
            time: '17:00',
            place: '긴 탁자',
          },
        ],
      },
      {
        component: 'gallery',
        title: '작업실의 겨울',
        subTitle: 'THE STUDIO',
        template: 'galleryType4',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.postcardWall,
          SHOWCASE_PHOTOS.postcardPrint,
          SHOWCASE_PHOTOS.postcardVisitors,
        ],
      },
      {
        component: 'picture',
        title: '2층으로 오르는 계단',
        image: SHOWCASE_PHOTOS.postcardStairs,
        caption:
          '계단 끝 문에 엽서 몇 장을 걸어 두었습니다. 문이 반쯤 열려 있으면 영업 중입니다. 늦게 오시면 조명을 하나 더 켜 두겠습니다.',
      },
      {
        component: 'notice',
        preset: 'time',
        title: '관람 안내',
        heading: '좁은 작업실이라',
        message: [
          {
            label: '인원',
            body: '작업실이 넓지 않아 한 번에 여덟 명까지만 들어옵니다. 자리가 없으면 계단에서 잠깐 기다려 주세요.',
          },
          {
            label: '결제',
            body: '엽서는 현금과 계좌이체로 받고, 카드 단말기는 준비하지 못했습니다.',
          },
        ],
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 2층, 초록 문. 계단이 가파르니 천천히 올라오세요.',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '2호선',
        subwayStation: '뚝섬역',
        subwayExit: '4번 출구',
        subwayWalk:
          '뚝섬역 4번 출구에서 성수이로7길을 따라 여섯 분쯤 걸어오시면 됩니다. 큰길에서 골목으로 한 번만 꺾으면 됩니다.',
        busRoutes: '2016 · 2413 (성수사거리 하차, 도보 4분)',
        parkingHours:
          '건물 주차장은 없습니다. 성수이로 공영주차장(도보 4분)을 이용해 주세요. 주말 낮에는 자리가 금방 찹니다.',
        alternativeParking:
          '주차장이 가득 차면 성수동 카페 골목의 유료 주차장을 이용하시고, 영수증을 가져오시면 엽서 한 장을 드립니다.',
      },
      {
        component: 'organizerInformation',
        title: '그린 사람들',
        organizer: '셈 · 모래 · 유월',
        message:
          '셈은 식물을, 모래는 판화를, 유월은 동네 풍경을 그립니다. 셋이 함께 문을 여는 마켓은 이번이 두 번째입니다. 그림을 팔아서 버는 돈의 절반은 내년 봄 작업실 임대료로 쓰고, 나머지는 다음 엽서를 찍는 데 씁니다.',
        image: SHOWCASE_PHOTOS.postcardPrint,
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '카드로 결제할 수 있나요?',
            answer:
              '카드 단말기는 없습니다. 현금이나 계좌이체로 받습니다. 계좌이체를 원하시면 계산할 때 말씀해 주세요. 현금이 없으시면 가까운 편의점에서 찾아오셔도 됩니다.',
          },
          {
            question: '아이와 함께 가도 되나요?',
            answer:
              '괜찮습니다. 다만 작업실에 날카로운 판화 도구와 잉크가 있어요. 아이 손이 닿지 않는 자리에 엽서를 낮게 걸어 두었으니, 그 앞에서 함께 보시면 좋겠습니다.',
          },
          {
            question: '엽서가 다 떨어지면 어떻게 하나요?',
            answer:
              '인기 있는 그림은 미리 조금 더 찍어 두었습니다. 그래도 다 나가면 마켓이 끝난 뒤에 다시 찍어 봄에 안내드릴게요. 원하시는 그림 이름을 적어 두시면 먼저 알려 드립니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '크리스마스 전에 한 장 골라 가세요. 문은 저녁 일곱 시에 닫습니다. 셈 · 모래 · 유월',
      },
    ],
  },
];
