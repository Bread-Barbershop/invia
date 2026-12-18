import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

// 카운트다운은 개막 다음 날부터 afterMessage를 보여 준다. 사흘간의 마켓은
// 첫날부터 종료 후까지 모두 정확한 날짜와 운영 시간을 표시한다.
const postcardMarketSchedule =
  '{{eventDate:weekday}}부터 {{eventDate+2:weekday}}까지\n매일 낮 12시부터 저녁 7시까지';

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
    poster: {
      filename: 'wedding_17',
      fontFamilies: [
        'Cormorant Garamond',
        '고운 바탕',
      ],
    },
    bgmId: 'softly-we-begin',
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
    poster: {
      filename: 'exhibition_04',
      fontFamilies: [
        'Cormorant Garamond',
        '고운 바탕',
      ],
    },
    bgmId: 'december-music-box',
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
  // 2026-12-04 야간 신규 템플릿 2종 — 겨울밤 집들이와 캔들라이트 브라이덜 샤워.
  // 66·67과 같은 이유로 이 파일 끝에 덧붙인다(쇼케이스 미리보기 순서 단언 보호).
  {
    name: '겨울밤 전 부치는 집',
    tags: ['홈파티', '겨울밤'],
    description: '겨울밤, 부침개와 막걸리로 사람을 부르는 작은 집.',
    palette: ['#F7EFE3', '#9A4B3B', '#3A302A'],
    eyebrow: 'A WINTER JEON NIGHT',
    heading: '겨울밤, 전을 부칩니다',
    date: '2026-12-19',
    time: '18:00',
    venue: '연희동 우리 집 · 3층 거실',
    venueAddress: '서울 서대문구 연희로12길 34',
    venueLat: 37.5716,
    venueLng: 126.9312,
    font: 'Noto Serif KR',
    bodyFont: 'SUIT',
    sectionStyle: 'paper',
    id: 'showcase-69',
    poster: {
      filename: 'homeParty_04',
      fontFamilies: [
        'Cormorant Garamond',
        'Noto Serif KR',
      ],
    },
    bgmId: 'quiet-step-to-forever',
    type: 'homeParty',
    message: [
      '겨울이 되면 이상하게 전이 먹고 싶어집니다. 김치전 한 판, 해물파전 한 판, 동그랑땡까지 부쳐 놓고 막걸리 한 사발 옆에 두는 저녁이요.',
      '이 집에 산 지는 이 년이 넘었는데, 문을 열어 두고 사람을 부른 건 손에 꼽습니다. 그래서 이번에는 부엌을 하루 내주기로 했습니다.',
      '팬이 두 개뿐이라 한 번에 많이 나오지는 않습니다. 기다리는 동안 마루에 앉아 막걸리부터 드세요. 오래 계셔도 괜찮습니다.',
      '유나 · 재현 올림',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'countdown',
        title: '전 부치기까지',
        onDayMessage: '오늘입니다. 팬부터 달궈 두었습니다.',
        afterMessage: '와 주셔서 고맙습니다. 남은 전은 싸 드렸어요.',
      },
      {
        component: 'calendar',
        title: '집들이 날짜',
        template: 'calendarType2',
      },
      {
        component: 'gallery',
        title: '오늘 부친 것들',
        subTitle: 'WHAT WE FRY',
        template: 'galleryType2',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.jeonTable,
          SHOWCASE_PHOTOS.jeonHands,
          SHOWCASE_PHOTOS.jeonWindow,
        ],
      },
      {
        component: 'picture',
        title: '문을 여는 사람',
        image: SHOWCASE_PHOTOS.jeonDoor,
        caption:
          '현관 벨을 누르면 유나가 나옵니다. 손에 전 부치는 냄새가 먼저 닿을 거예요. 신발은 문 앞에 두고 편하게 들어오세요.',
      },
      {
        component: 'timeline',
        title: '저녁의 순서',
        items: [
          {
            time: '18:00',
            title: '도착과 첫 사발',
            description:
              '문을 열어 두고 기다립니다. 막걸리와 탄산수 중에 골라 드세요.',
          },
          {
            time: '18:40',
            title: '첫 판',
            description:
              '김치전부터 부칩니다. 뜨거울 때 한 조각씩 나눠 드세요.',
          },
          {
            time: '19:40',
            title: '국물과 고기',
            description:
              '전만으로는 아쉬우니까요. 뚝배기 김치찌개와 구운 목살을 올립니다.',
          },
          {
            time: '21:00',
            title: '마루에서 마지막 잔',
            description:
              '식탁을 치우고 마루에 앉습니다. 담요를 챙겨 두었습니다.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '오늘의 전',
        subtitle: 'Jeon, Soup & Makgeolli',
        style: 'bistro',
        courses: [
          {
            name: '첫 판',
            dishes: ['김치전', '동그랑땡과 간장'],
          },
          {
            name: '두 번째 판',
            dishes: [
              { name: '해물파전', description: '쪽파 넉넉히' },
              { name: '버섯전', description: '표고와 새송이' },
            ],
          },
          {
            name: '국물',
            dishes: ['뚝배기 김치찌개', '구운 목살과 소금'],
          },
        ],
        note: '막걸리는 생막걸리와 탄산수를 준비합니다. 술을 드시지 않아도 괜찮도록 보리차와 식혜를 넉넉히 둡니다.',
      },
      {
        component: 'checklist',
        title: '빈손으로 오세요',
        description: '와 주시는 것만으로 충분합니다. 다만 몇 가지만 미리 알려 주세요.',
        items: [
          { label: '양말', note: '마루에 앉으니 따뜻한 양말을 신고 오시면 좋아요.' },
          {
            label: '막걸리 한 병',
            note: '드실 술이 따로 있으면 한 병만 들고 오세요. 나머지는 제가 준비합니다.',
          },
          {
            label: '주차',
            note: '골목 안은 주차가 어려워요. 연희공원 공영주차장에서 걸어 6분입니다.',
          },
          {
            label: '반려동물',
            note: '아쉽지만 집에 고양이가 있어요. 아이들은 조용한 방에 있게 하겠습니다.',
          },
          {
            label: '참석 알려 주기',
            note: '인원에 맞춰 반죽을 준비하니, 오시는 분 수를 미리 알려 주세요.',
          },
        ],
      },
      {
        component: 'notice',
        title: '집 안에서',
        heading: '미리 알려 드립니다',
        preset: 'time',
        message: [
          {
            label: '환기',
            body: '전을 부치면 연기가 납니다. 창은 열어 두겠지만 얇은 겉옷을 하나 가져오시면 좋아요.',
          },
          {
            label: '자리',
            body: '식탁은 작고 마루가 넓습니다. 방석은 넉넉히 준비해 두었으니 아무 데나 앉으세요.',
          },
          {
            label: '늦게 오셔도',
            body: '열한 시쯤 마지막 판을 부칩니다. 늦어지면 미리 알려 주시면 그 시간에 맞춰 놓을게요.',
          },
        ],
      },
      {
        component: 'place',
        title: '오시는 곳',
        subTitle: 'LOCATION',
        detail: '· 3층, 엘리베이터 없음',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '3호선',
        subwayStation: '홍제역',
        subwayExit: '3번 출구',
        subwayWalk:
          '홍제역 3번 출구에서 연희로를 따라 12분쯤 걸어오시면 됩니다. 초입의 작은 빵집을 지나 두 번째 골목에서 오른쪽입니다.',
        busRoutes: '간선 701 · 지선 7017 (연희동성당 앞 하차, 도보 3분)',
        parkingHours:
          '건물 마당에는 한 대도 세울 수 없습니다. 아래 공영주차장을 이용해 주세요.',
        alternativeParking:
          '연희공원 공영주차장(도보 6분, 저녁 시간대 할인)을 권합니다. 초대를 오실 때 주차한 자리 번호를 알려 주시면 확인해 드릴게요.',
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '몇 시까지 있어도 되나요?',
            answer:
              '막차 시간만 지키시면 됩니다. 열두 시가 넘으면 조용히 정리하지만, 재우고 가셔도 괜찮아요. 이불은 두 채 준비해 두었습니다.',
          },
          {
            question: '음식 알레르기가 있어요.',
            answer:
              '미리 알려 주세요. 해물파전은 해물을 빼고 따로 부쳐 드릴 수 있습니다. 밀가루가 어려우시면 메밀 반죽으로 한 판 준비하겠습니다.',
          },
          {
            question: '아이와 함께 가도 되나요?',
            answer:
              '괜찮습니다. 다만 마루에 뜨거운 팬이 오가지 않도록 아이는 안방 쪽에 앉히려 합니다. 유아용 의자와 그림책도 있어요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '{{eventDate}}, 팬 달궈 놓고 기다릴게요. 유나 · 재현',
      },
    ],
  },
  {
    name: '캔들라이트 브라이덜 샤워',
    tags: ['브라이덜샤워', '겨울밤', '촛불'],
    description: '촛불 켜진 작은 바에서, 신부의 마지막 미혼의 밤을 함께.',
    palette: ['#F7F0EC', '#6B4453', '#2E2529'],
    eyebrow: 'A BRIDAL SHOWER · WINTER NIGHT',
    heading: '지유의 겨울밤에 초대합니다',
    date: '2027-01-16',
    time: '19:00',
    venue: '바 보테 · 성수',
    venueAddress: '서울 성동구 연무장길 21 1층',
    venueLat: 37.5445,
    venueLng: 127.0557,
    font: '고운 바탕',
    bodyFont: 'SUIT',
    sectionStyle: 'outlined',
    id: 'showcase-70',
    poster: {
      filename: 'bridalShower_05',
      fontFamilies: [
        'Cormorant Garamond',
        '고운 바탕',
      ],
    },
    bgmId: 'quiet-step-to-forever',
    type: 'bridalShower',
    message: [
      '3월에 결혼하는 지유가 요즘 자주 하는 말이 "조용히 한잔하고 싶다"였습니다. 그래서 결혼식 이야기는 잠시 접어 두고, 지유가 좋아하는 성수의 작은 바를 하룻밤 빌렸습니다.',
      '촛불 켜고 작은 케이크 세 개 놓고, 잔은 다섯 개만 올립니다. 각자 지유에게 하고 싶은 말을 한 장 적어 오시면, 그걸 모아 봉투 하나에 담아 드릴게요.',
      '선물은 정말 필요 없습니다. 신부는 실버나 아이보리 한 조각만 걸치고 오면 되고, 우리는 옆에서 사진이나 찍고 있겠습니다.',
      '수아 · 민지 올림',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'countdown',
        title: '샤워까지',
        onDayMessage: '오늘 밤입니다. 촛불 켜 두었습니다.',
        afterMessage: '어제 밤은 오래 기억할 것 같아요. 사진은 곧 보내 드립니다.',
      },
      {
        component: 'calendar',
        title: '겨울밤의 약속',
        template: 'calendarType3',
      },
      {
        component: 'picture',
        title: '오늘의 신부, 지유',
        image: SHOWCASE_PHOTOS.candleShowerBride,
        caption:
          '결혼 준비로 지친 날에도 이 자리에 앉으면 웃는 얼굴이 먼저 나옵니다. 오늘은 지유가 마지막으로 "미혼"이라는 말을 붙일 수 있는 밤이에요.',
      },
      {
        component: 'gallery',
        title: '잔을 들기 전',
        subTitle: 'BEFORE THE FIRST GLASS',
        template: 'galleryType5',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.candleShowerToast,
          SHOWCASE_PHOTOS.candleShowerTable,
          SHOWCASE_PHOTOS.candleShowerNotes,
        ],
      },
      {
        component: 'interview',
        title: '신부에게 한 가지만 물었습니다',
        question: '결혼을 앞두고 지금 가장 기다리는 순간은?',
        answer:
          '식이 끝나고 신랑과 둘이서 신발을 벗어 던지는 순간이요. 그때서야 진짜 끝났다는 생각이 들 것 같아요. 그 전까지는 아마 계속 뭔가를 확인하고 있을 거예요.',
        image: SHOWCASE_PHOTOS.candleShowerCover,
      },
      {
        component: 'timeline',
        title: '밤의 순서',
        items: [
          {
            time: '19:00',
            title: '도착과 촛불',
            description:
              '문을 열면 바 안쪽에 작은 방이 있습니다. 그쪽으로 들어오시면 됩니다.',
          },
          {
            time: '19:30',
            title: '첫 잔과 편지',
            description:
              '샴페인을 따르고, 가져오신 편지를 한 장씩 읽습니다. 길지 않아도 괜찮아요.',
          },
          {
            time: '20:30',
            title: '케이크와 사진',
            description:
              '작은 케이크 세 개에 초를 꽂습니다. 다 같이 한 장, 지유 혼자 한 장.',
          },
          {
            time: '22:00',
            title: '바깥에서 마지막 잔',
            description:
              '바 앞 골목에서 마지막으로 한 잔 합니다. 겉옷 꼭 챙겨 오세요.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '핑거 푸드와 샴페인',
        subtitle: 'Finger Food & Champagne',
        style: 'tasting',
        courses: [
          {
            name: '잔과 함께',
            dishes: ['올리브와 마리네이드 멜론', '그뤼에르 치즈와 크래커'],
          },
          {
            name: '따뜻한 접시',
            dishes: [
              { name: '트러플 감자 스프', description: '작은 컵에 담아' },
              '버터 갈릭 새우',
            ],
          },
          {
            name: '마지막에',
            dishes: ['미니 케이크 세 종', '얼그레이 티와 민트'],
          },
        ],
        note: '샴페인은 한 병 반쯤 준비합니다. 술을 드시지 않으면 같은 잔에 스파클링 사이다를 따라 드릴게요.',
      },
      {
        component: 'dressCode',
        title: '실버와 아이보리',
        colors: ['#F2EDE6', '#C9C4C9', '#3E2C35'],
        guidelines: [
          '신부가 실버나 아이보리 한 조각을 걸치고 오기로 했습니다. 같은 계열로 맞춰 오시면 사진이 훨씬 예쁘게 나와요.',
          '바가 좁고 조명이 낮습니다. 굽이 높은 신발보다 편한 구두나 부츠를 권합니다.',
          '사진은 필름 카메라로 찍습니다. 번쩍이는 액세서리보다 매트한 소재가 잘 나옵니다.',
        ],
      },
      {
        component: 'checklist',
        title: '와 주실 때',
        description: '다섯 명이면 바가 꽉 찹니다. 그래서 몇 가지를 미리 정해 두었어요.',
        items: [
          {
            label: '신부에게 쓰는 편지 한 장',
            note: '얇은 봉투에 넣어 오시면 모아서 따로 드립니다. 길지 않아도 괜찮아요.',
          },
          {
            label: '선물은 마음만',
            note: '정말 아무것도 가져오지 마세요. 신혼집 목록은 따로 정리해서 나중에 공유할게요.',
          },
          {
            label: '늦게 와도 괜찮아요',
            note: '열한 시 전에만 오시면 됩니다. 늦어지면 메시지 한 줄 주세요.',
          },
          {
            label: '사진 촬영',
            note: '지유가 사진 찍히는 걸 좋아합니다. 필름 카메라와 폴라로이드는 저희가 준비합니다.',
          },
          {
            label: '주차',
            note: '골목 주차가 어렵습니다. 성수역 공영주차장이나 대중교통을 이용해 주세요.',
          },
        ],
      },
      {
        component: 'place',
        title: '오시는 곳',
        subTitle: 'LOCATION',
        detail: '· 1층, 바 안쪽 작은 방',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '2호선',
        subwayStation: '성수역',
        subwayExit: '3번 출구',
        subwayWalk:
          '성수역 3번 출구에서 연무장길을 따라 8분쯤 걸어오시면 됩니다. 구부러진 골목 끝에 네온 없는 작은 간판이 있어요.',
        busRoutes: '간선 2016 · 지선 2413 (성수사거리 하차, 도보 5분)',
        parkingHours:
          '가게 앞에는 주차할 수 없습니다. 성수역 공영주차장(도보 6분)을 이용해 주세요.',
        alternativeParking:
          '주말 저녁에는 골목이 막힙니다. 차를 가져오시면 성수역 지하주차장을 권하고, 대신 입구까지 마중 나가겠습니다.',
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '신부는 이 자리를 알고 있나요?',
            answer:
              '네. 사실 지유가 이 바를 먼저 추천했어요. 다만 어떤 사람들이 오는지는 모릅니다. 다섯 명 모두 지유가 좋아하는 사람들이라는 것만 알아요.',
          },
          {
            question: '남자친구나 남편도 함께 가도 되나요?',
            answer:
              '아쉽지만 이번은 신부와 여자 사람들 다섯 명으로 자리를 잡았습니다. 자리가 좁아서요. 다음 모임에는 함께 모시겠습니다.',
          },
          {
            question: '결혼식이 3월인데 그 전에 따로 만날 수 있나요?',
            answer:
              '물론입니다. 2월에 신혼집 정리하는 날을 잡으려고 해요. 그때 편하게 또 뵙겠습니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '{{eventDate}}, 촛불 하나 켜 두고 기다릴게요. 수아 · 민지',
      },
    ],
  },
];
