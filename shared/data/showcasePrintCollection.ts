import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

export const printCollection: ShowcaseInvitation[] = [
  {
    id: 'showcase-81',
    type: 'wedding',
    poster: {
      filename: 'wedding_19',
      fontFamilies: ['DM Sans', 'Mrs Saint Delafield', '고운 바탕'],
    },
    name: '제주에서 보낸 여름',
    description: '둘이 뛰던 제주 바닷가 사진 위에 손으로 흘려 쓴 청첩장.',
    tags: ['프린트 컬렉션', '스몰웨딩', '바다', '스냅', '손글씨'],
    palette: ['#F4F8FA', '#275A7E', '#243C4B'],
    font: '고운 바탕',
    bodyFont: 'SUIT',
    sectionStyle: 'plain',
    bgmId: 'where-the-vows-bloom',
    eyebrow: 'OUR SUMMER',
    heading: '이준과 소라, 결혼합니다',
    date: '2027-06-19',
    time: '16:30',
    venue: '휘닉스 아일랜드 제주',
    venueAddress: '제주특별자치도 서귀포시 성산읍 섭지코지로 107',
    venueLat: 33.4302921,
    venueLng: 126.9293643,
    message: [
      '지난여름 제주에서 찍은 사진입니다. 삼각대를 세워 놓고 셔터를 눌렀는데, 돌아오는 길에 슬리퍼 한 짝이 벗겨져서 둘 다 웃음이 터졌어요.',
      '이 사진을 인화하러 간 날, 우리 여기서 결혼하자는 얘기가 나왔습니다.',
      '먼 길 오시는 분들과 오래 함께하고 싶어 식과 저녁 사이를 넉넉히 비워 뒀습니다. 그날 저희와 바닷길을 걸어요.',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      { component: 'divider', height: 64, color: '#83A7AE' },
      {
        component: 'myFamilyWedding',
        title: '두 집안이 함께 초대합니다',
        groomFamilySuffix: '의 아들 이준',
        brideFamilySuffix: '의 딸 소라',
        groomFamily: [
          { relation: '아버지', name: '정상훈' },
          { relation: '어머니', name: '이혜원' },
        ],
        brideFamily: [
          { relation: '아버지', name: '한재호' },
          { relation: '어머니', name: '김미영' },
        ],
      },
      { component: 'calendar', title: '예식 일시', template: 'calendarType6' },
      {
        component: 'gallery',
        title: '필름 한 롤에서 고른 네 장',
        template: 'galleryType7',
        ratio: '1:1',
        images: [
          SHOWCASE_PHOTOS.jejuBreakers,
          SHOWCASE_PHOTOS.jejuDaisies,
          SHOWCASE_PHOTOS.jejuRings,
          SHOWCASE_PHOTOS.jejuTable,
        ],
      },
      {
        component: 'timeline',
        title: '그날 오후',
        items: [
          { time: '16:00', title: '로비에서 만나 함께 정원으로' },
          {
            time: '16:30',
            title: '결혼식',
            description: '서로에게 쓴 편지를 읽고 반지를 나눠 낍니다.',
          },
          { time: '17:00', title: '기념사진과 바닷길 산책' },
          { time: '18:00', title: '저녁 식사' },
        ],
      },
      {
        component: 'place',
        title: '제주 동쪽, 섭지코지',
        detail: '모이는 곳은 본관 로비입니다.',
      },
      {
        component: 'faq',
        title: '제주에 오시기 전에',
        items: [
          {
            question: '공항에서 같이 갈 수 있을까요?',
            answer:
              '오후 한 시에 공항에서 출발하는 차를 빌렸어요. 함께 타실 분은 {{eventDate-7}}까지 이준에게 도착 편명을 보내 주세요.',
          },
          {
            question: '비가 와도 정원에서 하나요?',
            answer:
              '비가 오거나 바람이 많이 불면 실내에서 진행합니다. 어느 쪽이든 로비에서 저희 가족이 맞이할게요.',
          },
          {
            question: '산책길은 걷기 편한가요?',
            answer:
              '돌길이 조금 있어서 낮은 신발이 편합니다. 식사 장소로 바로 가셔도 돼요.',
          },
        ],
      },
      { component: 'divider', height: 44, color: '#83A7AE' },
      {
        component: 'closingComment',
        message:
          '돌아가실 때는 의자에 묶어 둔 작은 꽃다발을 한 묶음씩 가져가세요. 이준과 소라 드림',
      },
    ],
  },
  {
    id: 'showcase-82',
    type: 'birthday',
    poster: {
      filename: 'birthday_16',
      fontFamilies: ['DM Sans', 'DM Serif Display', 'Pretendard'],
    },
    name: '후추와 체리 케이크',
    description: '유나의 생일 카드에 몰래 끼어든 검은 고양이 한 마리.',
    tags: ['프린트 컬렉션', '고양이', '일러스트', '핑크'],
    palette: ['#FFEAF0', '#AC1C30', '#391F25'],
    font: 'LINESeedKR',
    bodyFont: 'Pretendard',
    sectionStyle: 'rounded',
    bgmId: 'lemonade-swing',
    eyebrow: 'MAKE A WISH!',
    heading: '초대장에 후추가 끼어든 사연',
    date: '2027-04-03',
    time: '15:00',
    venue: '연남동 작은 식탁',
    venueAddress: '서울특별시 마포구 동교로 233',
    venueLat: 37.5609199,
    venueLng: 126.9240616,
    message: [
      '초대장 그리려고 종이를 폈더니\n후추가 그 위에 떡하니 앉는 거야.',
      '한참을 안 비켜 주길래 그냥 그렸어.\n내 생일인데 표지엔 고양이만 있네.',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      { component: 'divider', height: 42, thickness: 2, color: '#BA2D48' },
      {
        component: 'countdown',
        title: '유나의 생일 파티까지',
        onDayMessage: '오늘 세 시에 만나. 체리 많이 올려 달라고 했어!',
        afterMessage:
          '너희가 그린 후추들, 냉장고에 다 붙여 놨어!',
      },
      {
        component: 'calendar',
        title: '우리 만나는 날',
        template: 'calendarType4',
      },
      {
        component: 'dressCode',
        title: '후추처럼 까맣게',
        colors: ['#282122', '#594648', '#F74A65'],
        guidelines: [
          '검은색이나 짙은 갈색 옷을 입고 와 줘.',
          '후추랑 똑같은 나비넥타이는 내가 만들었어. 사진 찍을 때 빌려줄게.',
        ],
      },
      {
        component: 'mealMenu',
        title: '세 시의 간식',
        subtitle: 'Birthday Tea',
        style: 'ribbon',
        courses: [
          { name: '한 잔', dishes: ['딸기 우유', '따뜻한 얼그레이'] },
          { name: '한 접시', dishes: ['오이 샌드위치', '버터 쿠키'] },
          { name: '주인공', dishes: ['생체리 쇼트케이크'] },
        ],
      },
      { component: 'divider', height: 54, color: '#BA2D48' },
      {
        component: 'picture',
        title: '초대장 모델, 후추',
        image: SHOWCASE_PHOTOS.wishCat,
        caption:
          '후추는 집에서 낮잠 잘 예정이야.\n네 시에 촛불 불고 이 사진을 보며\n각자 삼십 초 안에 후추를 그려 보자.',
      },
      {
        component: 'place',
        title: '연남동에서 봐',
        detail: '2층 창가에 긴 테이블을 예약했어.',
      },
      {
        component: 'transportation',
        title: '역에서 걸어오면',
        subwayLine: '2호선 · 경의중앙선 · 공항철도',
        subwayStation: '홍대입구역',
        subwayExit: '3번 출구',
        subwayWalk:
          '연트럴파크 쪽으로 나와서 동교로를 따라 걸어와. 입구에 빨간 리본을 매달아 둘게.',
      },
      {
        component: 'closingComment',
        message: '수염이 몇 가닥인지는 나도 몰라.\n연필은 내가 챙길게. 세 시에 봐!\n유나가',
      },
    ],
  },
  {
    id: 'showcase-83',
    type: 'homeParty',
    poster: {
      filename: 'homeParty_05',
      fontFamilies: ['Pretendard', 'DM Sans', 'Anton', 'Italianno'],
    },
    name: '여섯 자리 파스타 클럽',
    description: '빨간 체크 식탁보를 펴고 생면을 같이 뽑는 연희동 저녁 모임.',
    tags: ['프린트 컬렉션', '요리 모임', '디너', '일러스트'],
    palette: ['#FFF5DB', '#193780', '#3C2820'],
    font: 'Paperlogy',
    bodyFont: 'Pretendard',
    sectionStyle: 'ticket',
    bgmId: 'honey-in-blue',
    eyebrow: 'PASTA CLUB',
    heading: '면 뽑으러 오세요',
    date: '2027-05-15',
    time: '18:00',
    venue: '연희동 수민이네 부엌',
    venueAddress: '서울 서대문구 연희로11길 27',
    venueLat: 37.5702,
    venueLng: 126.9291,
    message: [
      '이사할 때 다들 사 준 제면기, 드디어 상자에서 꺼냈어요. 다섯 번쯤 연습하니 이제 면이 안 끊어져요.',
      '반죽은 제가 미리 해 놓을게요. 둘씩 짝지어 한 사람은 손잡이를 돌리고 한 사람은 면을 받아 주세요. 세 팀이면 저녁이 다 됩니다.',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      { component: 'divider', height: 54, color: '#193780' },
      {
        component: 'mealMenu',
        title: '오늘의 메뉴',
        subtitle: 'Pasta Club',
        style: 'bistro',
        courses: [
          {
            name: '먼저',
            dishes: [
              {
                name: '구운 빵과 리코타',
                description: '레몬 껍질을 갈고 후추를 듬뿍',
              },
            ],
          },
          {
            name: '생면 두 접시',
            dishes: [
              '방울토마토와 바질을 넣은 스파게티',
              '버섯 버터 탈리아텔레',
            ],
          },
          {
            name: '마지막 한 숟갈',
            dishes: ['바닐라 젤라토에 뜨거운 에스프레소'],
          },
        ],
        note: '밀가루와 달걀, 유제품을 써요. 못 먹는 재료는 미리 얘기해 주세요.',
      },
      {
        component: 'calendar',
        title: '저녁 여섯 시부터',
        template: 'calendarType3',
      },
      {
        component: 'picture',
        title: '한 타래가 한 사람 몫',
        image: SHOWCASE_PHOTOS.pastaNests,
        caption:
          '면을 뽑는 것보다 여섯 덩이로 똑같이 나누는 게 더 어렵더라고요. 큰 건 먼저 오는 분 드릴게요.',
      },
      {
        component: 'checklist',
        title: '부엌에 오기 전에',
        description: '장보기는 제가 맡습니다.',
        items: [
          {
            label: '참석 여부 알려 주기',
            note: '{{eventDate-3}}까지 단체 채팅방에 남겨 주세요.',
          },
          {
            label: '밀가루 묻어도 되는 옷 입기',
            note: '앞치마는 여섯 장 마련해 뒀어요.',
          },
          {
            label: '작은 밀폐 용기 하나 챙기기',
            note: '남은 생면을 담아 갈 때 써요.',
          },
        ],
      },
      {
        component: 'place',
        title: '수민이네 오는 길',
        detail:
          '골목 초입에서 연락 주세요. 반죽은 잠깐 덮어 두고 마중 나갈게요.',
      },
      { component: 'divider', height: 40, color: '#C73326' },
      {
        component: 'afterParty',
        title: '설거지 내기',
        venue: '거실 턴테이블 앞',
        dateTime: '저녁 여덟 시 반',
        description:
          '첫 소절 듣고 노래 맞히기. 꼴찌 둘이 설거지하고 나머지 넷이 물기를 닦아요.',
      },
      {
        component: 'closingComment',
        message: '늦게 오면 도착할 때 맞춰 면을 삶을게요. 뛰어오지 마세요!',
      },
    ],
  },
  {
    id: 'showcase-84',
    type: 'exhibition',
    poster: {
      filename: 'exhibition_06',
      fontFamilies: ['Pretendard', 'DM Sans', 'Cormorant Garamond'],
    },
    name: '잔상, 푸른 식물도감',
    description: '고사리와 들풀의 윤곽을 햇빛으로 인화한 서윤재의 청사진 전시.',
    tags: ['프린트 컬렉션', '사진전', '시아노타입', '개인전', '코발트'],
    palette: ['#EFF3FD', '#11369A', '#182548'],
    font: 'Pretendard',
    bodyFont: 'SUIT',
    sectionStyle: 'outlined',
    bgmId: 'quiet-signal',
    eyebrow: 'AFTERIMAGE',
    heading: '잎이 있던 자리',
    date: '2027-05-07',
    time: '12:00',
    venue: '북촌 갤러리 결',
    venueAddress: '서울 종로구 북촌로5길 10',
    venueLat: 37.5794441,
    venueLng: 126.9844313,
    message: [
      '오전 열한 시, 작업실 창가에 종이를 한 장 내놓습니다. 산책길에 주운 잎을 그 위에 얹고 차 한 잔 마실 동안 기다립니다.',
      '종이를 물에 헹구면 잎이 있던 자리만 희게 남습니다. 이렇게 모은 스물네 장을 북촌에서 펼쳐 보입니다.',
      '서윤재 드림',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      { component: 'divider', height: 76, thickness: 2, color: '#144EAF' },
      {
        component: 'gallery',
        title: '고사리, 들풀, 수국',
        subTitle: 'CYANOTYPE ON PAPER',
        template: 'galleryType4',
        ratio: '1:1',
        images: [
          SHOWCASE_PHOTOS.cyanotypeFern,
          SHOWCASE_PHOTOS.cyanotypeGrass,
          SHOWCASE_PHOTOS.cyanotypeHydrangea,
        ],
      },
      {
        component: 'interview',
        title: '작가와의 대화',
        question: '표지에 있는 양귀비는 어떻게 찍었나요?',
        answer:
          '한 송이는 활짝 피고 한 송이는 고개를 숙일 때까지 기다렸어요. 둘을 포개 놓으니 얇은 꽃잎을 통과한 빛이 종이에 고스란히 남더군요.',
        image: SHOWCASE_PHOTOS.cyanotypePoppies,
      },
      { component: 'calendar', title: '전시 첫날', template: 'calendarType8' },
      {
        component: 'notice',
        preset: 'time',
        title: '관람 안내',
        heading: '{{eventDate:long}} — {{eventDate+9:long}}',
        message: [
          {
            label: '열흘간 휴관 없이',
            body: '낮 12시부터 저녁 7시까지 문을 엽니다. 마지막 입장은 6시 30분입니다.',
          },
          {
            label: '입장 무료',
            body: '예약 없이 들어오세요. 전시장에서는 플래시를 끄고 촬영해 주세요.',
          },
        ],
        image: SHOWCASE_PHOTOS.cyanotypeGallery,
      },
      {
        component: 'eventGuide',
        title: '작가가 있는 날',
        items: [
          {
            title: '첫날의 전시 투어',
            time: '{{eventDate:weekday}} 오후 4시',
            place: '전시장 입구',
            description: '같은 잎으로 만든 세 장의 인화를 나란히 놓고 봅니다.',
          },
          {
            title: '청사진 엽서 만들기',
            time: '{{eventDate+7:weekday}} 오후 2시',
            place: '안쪽 작업실',
            description:
              '책갈피에 눌러 둔 잎이 있다면 한 장 가져오세요. 현장에서 여섯 분을 모십니다.',
          },
        ],
      },
      {
        component: 'place',
        title: '북촌 갤러리 결',
        detail: '한옥 마당을 지나 왼쪽 전시실로 들어오세요.',
      },
      {
        component: 'transportation',
        title: '안국역에서 걸어서',
        subwayLine: '3호선',
        subwayStation: '안국역',
        subwayExit: '2번 출구',
        subwayWalk: '북촌로를 따라 올라오다가 북촌로5길로 접어드세요.',
        parkingHours: '갤러리에 주차 공간이 없습니다.',
      },
      { component: 'divider', height: 42, color: '#144EAF' },
      {
        component: 'closingComment',
        message:
          '입구에 시험 인화한 조각들을 놓아두었습니다. 한 장씩 책갈피로 가져가세요.',
      },
    ],
  },
];
