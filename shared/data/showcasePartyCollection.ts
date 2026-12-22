import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

export const partyCollection: ShowcaseInvitation[] = [
  {
    id: 'showcase-89',
    type: 'firstBirthday',
    poster: {
      filename: 'firstBirthday_13',
      fontFamilies: [
        'DM Sans',
        'Dela Gothic One',
        'ONE Mobile POP',
        'Pretendard',
      ],
    },
    name: '박수 짝짝, 첫돌',
    description:
      '곰돌이 모자를 쓴 아이의 웃음에 파란 물결 테두리를 두른 첫돌 초대장.',
    tags: [
      '파티 에디션',
      '첫돌',
      '돌잡이',
      '아기 사진',
      '곰돌이',
      '노랑',
      'ONE!',
    ],
    palette: ['#FFF9E9', '#153EA5', '#233552'],
    font: 'ONE Mobile POP',
    bodyFont: 'Pretendard',
    bodyFontSize: '16px',
    sectionStyle: 'rounded',
    bgmId: 'soap-bubbles',
    eyebrow: 'MY FIRST BIRTHDAY',
    heading: '요즘 집에선 박수 소리가 나요',
    date: '2027-05-15',
    time: '12:00',
    venue: 'AC 호텔 서울 강남 · 2층 연회장',
    venueAddress: '서울 강남구 테헤란로25길 10',
    venueLat: 37.501237,
    venueLng: 127.0354203,
    message: [
      '숟가락으로 밥을 한 입 먹고 짝짝.\n양말을 혼자 벗고 또 짝짝.',
      '저희가 하도 박수를 쳐 줬더니\n이젠 윤호가 먼저 손뼉을 칩니다.',
      '첫 생일엔 윤호가 제일 좋아하는 소리를\n다 같이 들려주실래요?',
    ],
    sections: [
      { component: 'greeting', subTitle: '', paragraphLayout: 'letter' },
      { component: 'divider', height: 52, thickness: 2, color: '#204BB4' },
      {
        component: 'myChild',
        title: '오늘의 박수 대장',
        name: '이윤호',
        birthday: '2026.05.15',
        message:
          '낯선 얼굴을 만나면 일단 빤히 봐요.\n인사 대신 짝짝, 두 번만 해 보세요.',
        image: SHOWCASE_PHOTOS.clapHello,
      },
      {
        component: 'calendar',
        title: '윤호가 한 살 되는 날',
        template: 'calendarType4',
      },
      {
        component: 'place',
        title: '잔칫집을 찾아오실 때',
        detail: '2층에서 노란 풍선을 찾으시면 돼요.',
      },
      {
        component: 'transportation',
        title: '호텔까지 오는 길',
        subwayLine: '2호선',
        subwayStation: '역삼역',
        subwayWalk:
          '테헤란로에서 테헤란로25길로 들어오세요. 유모차로 오시면 로비에서 엘리베이터를 타고 2층으로 올라오세요.',
      },
      {
        component: 'timeline',
        title: '낮잠 들기 전에 부지런히',
        items: [
          { time: '12:00', title: '윤호와 눈 맞추며 인사해요' },
          { time: '12:15', title: '촛불 하나, 생일 노래 한 번' },
          {
            time: '12:20',
            title: '윤호의 돌잡이',
            description: '첫 번째로 잡은 물건을 맞힌 분께 작은 선물을 드려요.',
          },
          { time: '12:30', title: '다 같이 사진 찍고 점심 식사' },
        ],
      },
      {
        component: 'gallery',
        title: '윤호를 웃기는 세 가지',
        subTitle: '빨간 자동차, 파란 풍선, 곰돌이',
        template: 'galleryType6',
        ratio: '1:1',
        showAllPhotos: true,
        images: [
          SHOWCASE_PHOTOS.clapFeet,
          SHOWCASE_PHOTOS.clapBalloon,
          SHOWCASE_PHOTOS.clapBear,
        ],
      },
      {
        component: 'mealMenu',
        title: '어른도 아이도 한자리에서',
        subtitle: '첫돌 점심상',
        style: 'minimal',
        courses: [
          {
            name: '어른 상',
            dishes: ['들깨죽', '소갈비찜과 버섯밥', '바지락 미역국'],
          },
          { name: '아이 상', dishes: ['달걀찜', '소고기 주먹밥', '제철 과일'] },
        ],
        note: '아기 의자나 어린이 식사가 필요하시면 {{eventDate-5}}까지 알려 주세요.',
      },
      {
        component: 'myFamily',
        title: '함께 초대합니다',
        members: [
          { relation: '아빠', name: '이재욱' },
          { relation: '엄마', name: '한지민' },
        ],
        message:
          '저희도 부모가 된 지 꼭 한 해예요.\n그동안 끼니며 안부며 챙겨 주셔서 고맙습니다.',
      },
      { component: 'divider', height: 44, thickness: 2, color: '#E0A82A' },
      {
        component: 'closingComment',
        message: '돌아가실 땐 윤호가 요즘 막 배운\n빠이빠이도 보여 드릴게요.',
      },
    ],
  },
  {
    id: 'showcase-90',
    type: 'birthday',
    poster: {
      filename: 'birthday_17',
      fontFamilies: ['DM Sans', 'Bodoni Moda', 'Italianno', '고운 바탕'],
    },
    name: '케이크부터 먹자',
    description: '빨간 식탁보와 하트 케이크, 플래시로 찍은 생일 식탁.',
    tags: [
      '파티 에디션',
      '생일 파티',
      '저녁',
      '다이닝',
      '하트 케이크',
      '체리',
      'Cake First',
    ],
    palette: ['#FFF4E8', '#901717', '#4B2421'],
    font: '고운 바탕',
    bodyFont: '고운 바탕',
    bodyFontSize: '16px',
    sectionStyle: 'plain',
    bgmId: 'window-seat',
    eyebrow: 'CAKE FIRST!',
    heading: '올해는 순서를 좀 바꿨어',
    date: '2027-06-11',
    time: '19:30',
    venue: '언오디너리',
    venueAddress: '서울 중구 수표로 48-17',
    venueLat: 37.5654675,
    venueLng: 126.9908707,
    message: [
      '저녁 코스를 고르는데 사장님이\n디저트는 언제 내면 되냐고 물으시더라.\n나도 모르게 “제일 먼저요” 해 버렸어.',
      '그러니까 앉자마자 포크부터 들어.\n오늘 저녁은 생크림으로 시작할래.',
      '소희가',
    ],
    sections: [
      {
        component: 'divider',
        height: 68,
        color: '#A3332E',
        topSpacing: 0,
        bottomSpacing: 12,
      },
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '한 사람에 체리 하나씩',
        image: SHOWCASE_PHOTOS.supperSlice,
        imageRatio: '1/1',
        caption:
          '어릴 때 먹던 그 생크림 케이크야.\n빨갛고 꼭지 긴 체리까지 똑같지?',
      },
      {
        component: 'calendar',
        title: '저녁 일곱 시 반',
        template: 'calendarType2',
      },
      {
        component: 'place',
        title: '을지로 골목 안쪽',
        detail: '김소희로 예약해 뒀어. 먼저 오면 안쪽 긴 테이블에 앉아 있어.',
      },
      {
        component: 'transportation',
        title: '퇴근하고 오는 길',
        subwayLine: '2호선·3호선',
        subwayStation: '을지로3가역',
        subwayExit: '11번 출구',
        subwayWalk:
          '걸어서 5분쯤 걸려. 골목 입구에서 헷갈리면 전화해. 마중 나갈게.',
      },
      {
        component: 'mealMenu',
        title: '오늘의 메뉴판',
        subtitle: 'SOHEE’S BIRTHDAY SUPPER',
        style: 'bistro',
        courses: [
          { name: '첫 접시', dishes: ['체리 생크림 케이크', '체리 소다'] },
          {
            name: '나눠 먹을 것',
            dishes: ['토마토 스파게티', '레몬 버터 치킨', '올리브와 치아바타'],
          },
          {
            name: '마지막 잔',
            dishes: ['진한 에스프레소', '얼음 가득한 홍차'],
          },
        ],
        note: '못 먹는 재료는 {{eventDate-3}}까지 알려 줘.',
      },
      {
        component: 'dressCode',
        title: '오래된 사진 속 빨강',
        colors: ['#8A1722', '#D43029', '#FFC8BC'],
        guidelines: [
          '어릴 때 생일 사진마다 빨간 스웨터를 입고 있더라. 올해도 비슷한 걸 찾았어.',
          '너희도 옷장에 빨간 옷이 있으면 꺼내 입고 와. 같이 한 장 남기자.',
        ],
      },
      {
        component: 'gallery',
        title: '우리 저녁의 예상 순서',
        template: 'galleryType1',
        ratio: '1:1',
        images: [
          SHOWCASE_PHOTOS.supperSoda,
          SHOWCASE_PHOTOS.supperPasta,
          SHOWCASE_PHOTOS.supperCherries,
        ],
      },
      {
        component: 'eventGuide',
        title: '서른 살의 우리에게',
        items: [
          {
            title: '접시 밑에 엽서가 있어',
            description:
              '내년 이맘때쯤 우린 뭐 하고 있을까? 네 예상 하나만 적어 줘.',
          },
          {
            title: '봉투는 내가 봉할게',
            description:
              '내 서른 번째 생일에 다시 모여서 열어 보자. 제일 가깝게 맞힌 사람한테는 내가 저녁 살게.',
          },
        ],
      },
      { component: 'divider', height: 60, color: '#A3332E' },
      {
        component: 'closingComment',
        message: '참, 봉투 겉에 이름 쓰는 거 잊지 마.\n나 아직도 너희 둘 글씨가 헷갈려.',
      },
    ],
  },
  {
    id: 'showcase-91',
    type: 'bridalShower',
    poster: {
      filename: 'bridalShower_07',
      fontFamilies: ['DM Sans', 'Allura', 'Cormorant Garamond', '고운 바탕'],
    },
    name: '파랑 하나씩, 썸씽 블루',
    description:
      '하늘색 수국을 안은 세 친구의 필름 사진과 서프라이즈 브런치 초대장.',
    tags: [
      '파티 에디션',
      '썸띵블루',
      'Something Blue',
      '수국',
      '우정 스냅',
      '드레스코드',
      '브런치',
    ],
    palette: ['#F4F8FF', '#285197', '#263D61'],
    font: '고운 바탕',
    bodyFont: '고운 바탕',
    bodyFontSize: '16px',
    sectionStyle: 'outlined',
    bgmId: 'softly-we-begin',
    eyebrow: 'SOMETHING BLUE',
    heading: '유나한테는 비밀이야',
    date: '2027-06-19',
    time: '11:30',
    venue: '한남동 아틀리에 스위트 · 12층',
    venueAddress: '서울 용산구 이태원로54길 12',
    venueLat: 37.5345,
    venueLng: 127.0012,
    message: [
      '유나는 이날 우리 셋이\n평소처럼 브런치를 먹는 줄 알아.',
      '두 번이나 날짜를 바꿨으니까\n설마 눈치채진 못했겠지?',
      '이번엔 우리가 조금 먼저 만나서\n유나를 위한 자리를 꾸미자.',
    ],
    sections: [
      { component: 'divider', height: 60, color: '#7596C6', topSpacing: 0 },
      { component: 'greeting', paragraphLayout: 'letter', subTitle: '' },
      {
        component: 'countdown',
        title: '유나 몰래 모이는 시간까지',
        onDayMessage: '오늘은 우리 둘이 먼저 만나는 날!',
        afterMessage: '유나랑 셋이 찍은 사진, 단톡방에 올려 줘.',
      },
      {
        component: 'calendar',
        title: '우리는 열한 시 반에',
        template: 'calendarType3',
      },
      {
        component: 'place',
        title: '햇살 드는 창가 자리',
        detail: '로비에 오면 나한테 전화해 줘. 같이 올라가자.',
      },
      {
        component: 'dressCode',
        title: '파란 것 하나씩',
        colors: ['#C0D6F1', '#8CAAD5', '#486FA8', '#203F78'],
        guidelines: [
          '유나는 흰 원피스를 입고 올 거야. 우린 옷장에 있는 파란색 중에 제일 좋아하는 걸로 입자.',
          '청바지에 하늘색 머리끈만 해도 좋아.',
        ],
      },
      {
        component: 'timeline',
        title: '유나 오기까지 딱 30분',
        items: [
          {
            time: '11:30',
            title: '둘이 만나 짐부터 풀기',
            description: '내가 수국이랑 리본, 넌 필름 카메라 담당.',
          },
          {
            time: '11:45',
            title: '창가에 세 자리 차리기',
            description: '편지 봉투는 유나 접시 밑에 숨겨 두자.',
          },
          {
            time: '12:00',
            title: '유나 도착!',
            description: '문 열리자마자 그 표정, 꼭 찍어 줘.',
          },
          { time: '12:30', title: '브런치 먹고 편지 읽기' },
        ],
      },
      {
        component: 'interview',
        title: '유나가 슬쩍 흘린 말',
        questions: [
          {
            question: '부케는 어떤 게 좋아?',
            answer:
              '“어릴 때 할머니 집 대문 옆에 피던 그 수국 있잖아. 딱 그 색이면 좋겠어.”\n\n그래서 파란 수국으로 한 다발 주문했어.',
            image: SHOWCASE_PHOTOS.blueLetter,
          },
          {
            question: '사진 찍을 때 해 보고 싶은 건?',
            answer:
              '“머리에 리본 달린 짧은 베일 써 보고 싶어. 한 번쯤은!”\n\n그 베일도 내 가방에 있어.',
            image: SHOWCASE_PHOTOS.blueBow,
          },
        ],
      },
      {
        component: 'picture',
        title: '유나가 좋아하는 조합',
        image: SHOWCASE_PHOTOS.blueLemon,
        imageRatio: '4/3',
        caption:
          '시럽은 반만 넣은 레모네이드.\n블루베리는 씻어서 한 그릇 가득.',
      },
      {
        component: 'faq',
        title: '혹시라도 마주치면',
        items: [
          {
            question: '로비에서 유나를 만나면?',
            answer:
              '자리 잡으러 조금 일찍 왔다고 해 줘. 내가 준비를 다 하면 파란 하트를 보낼게.',
          },
          {
            question: '도착이 늦어지면?',
            answer:
              '나한테만 톡 줘. 유나가 들어오고 나서 두 번째로 깜짝 등장해도 재밌겠다.',
          },
        ],
      },
      { component: 'divider', height: 72, color: '#7596C6' },
      {
        component: 'picture',
        title: '마지막 한 장은 이렇게',
        image: SHOWCASE_PHOTOS.blueWindow,
        imageRatio: '1/1',
        caption: '우리 졸업식 때처럼, 가운데는 유나.',
      },
      {
        component: 'closingComment',
        message: '참, 이 초대장 보내는 방도 꼭 확인해.\n우리 둘만 있는 방!',
      },
    ],
  },
  {
    id: 'showcase-92',
    type: 'firstBirthday',
    poster: {
      filename: 'firstBirthday_14',
      fontFamilies: ['고운 바탕', 'BM 연성'],
    },
    name: '어흥, 한 살!',
    description:
      '까치와 아기 호랑이를 그린 민화에 붉은 도장을 찍은 한옥 돌잔치.',
    tags: [
      '파티 에디션',
      '까치호랑이',
      '민화',
      '돌잡이',
      '첫돌',
      '색동',
      '한복',
      '일러스트',
    ],
    palette: ['#FFF6E3', '#1A5141', '#412F26'],
    font: 'BM 연성',
    bodyFont: '고운 바탕',
    bodyFontSize: '16px',
    sectionStyle: 'plain',
    bgmId: 'before-the-first-light',
    eyebrow: '서우의 첫돌',
    heading: '서우가 대답하는 법',
    date: '2027-05-15',
    time: '13:00',
    venue: '예담헌 한옥스튜디오',
    venueAddress: '서울 종로구 북촌로11길 118',
    venueLat: 37.5839381,
    venueLng: 126.9848064,
    message: [
      '호랑이 그림이 나오는 장마다\n아빠가 “어흥” 하고 읽어 줬습니다.',
      '어느 날부터는 책을 펴기도 전에\n서우가 먼저 “어!” 하고 소리칩니다.',
      '우리 집 아기 호랑이가 한 살이 됩니다.\n서우의 첫 생일에 함께해 주세요.',
    ],
    sections: [
      { component: 'greeting', subTitle: '', paragraphLayout: 'letter' },
      {
        component: 'myChild',
        title: '색동저고리를 입었어요',
        name: '김서우',
        birthday: '2026.05.15',
        image: SHOWCASE_PHOTOS.tigerChild,
        message:
          '요즘 제일 좋아하는 놀이는 숨바꼭질.\n두 눈만 가리면 꼭꼭 숨은 줄 압니다.',
      },
      {
        component: 'myFamily',
        title: '손님을 맞는 이들',
        members: [
          { relation: '아빠', name: '김우진' },
          { relation: '엄마', name: '정하경' },
        ],
        message: '서우의 손을 잡고 대문 앞에서 기다리겠습니다.',
      },
      { component: 'divider', height: 80, color: '#BD472B' },
      {
        component: 'calendar',
        title: '첫돌 잔칫날',
        template: 'calendarType1',
      },
      {
        component: 'place',
        title: '돌상을 차리는 곳',
        detail:
          '대문에 붉은 실타래를 매달아 두겠습니다. 마당을 지나 왼편 사랑채로 오세요.',
      },
      {
        component: 'transportation',
        title: '북촌 골목을 따라',
        subwayLine: '3호선',
        subwayStation: '안국역',
        subwayExit: '2번 출구',
        subwayWalk:
          '북촌로를 따라 재동초등학교를 지나 북촌로11길로 들어오세요. 역에서 걸어 16분 정도입니다.',
        parkingHours: '골목이 좁으니 가급적 대중교통을 이용해 주세요.',
      },
      {
        component: 'picture',
        title: '서우는 무엇을 잡을까요?',
        image: SHOWCASE_PHOTOS.tigerThread,
        imageRatio: '1/1',
        caption:
          '할머니는 오래오래 살라고 실타래에,\n아빠는 이야기를 잘 쓰라고 붓에\n벌써 한 표씩 주셨습니다.',
      },
      {
        component: 'eventGuide',
        title: '사랑채에서 벌이는 잔치',
        items: [
          {
            time: '13:00',
            title: '돌상 앞에서 기념사진',
            description: '차례로 서우 곁에 앉아 사진 한 장씩 남겨 주세요.',
          },
          {
            time: '13:20',
            title: '돌잡이와 덕담',
            description:
              '실타래, 붓, 엽전, 쌀 중 하나를 골라 작은 나무패를 놓아 주세요.',
          },
          {
            time: '13:40',
            title: '마루에서 나누는 다과',
            description: '백설기와 수수팥떡, 따뜻한 대추차를 준비합니다.',
          },
        ],
      },
      {
        component: 'notice',
        title: '한옥에 오실 때',
        heading: '마루에서는 신을 벗어요',
        preset: 'clothes',
        image: SHOWCASE_PHOTOS.tigerShoes,
        message:
          '신고 벗기 편한 신발로 오세요. 유모차는 대문 안쪽에 두실 수 있도록 자리를 비워 두겠습니다.',
      },
      { component: 'divider', height: 52, color: '#BD472B' },
      {
        component: 'picture',
        title: '툇마루에 앉아서',
        image: SHOWCASE_PHOTOS.tigerPorch,
        imageRatio: '4/3',
        caption: '마당에서 까치가 울면\n서우는 한참을 이렇게 앉아 있습니다.',
      },
      {
        component: 'closingComment',
        message:
          '서우가 이날을 물어보면\n누구 무릎에 가장 오래 앉아 있었는지\n그 이야기부터 들려주겠습니다.',
      },
    ],
  },
  {
    id: 'showcase-93',
    type: 'birthday',
    poster: {
      filename: 'birthday_18',
      fontFamilies: ['Anton', 'Permanent Marker', 'Pretendard', 'DM Sans'],
    },
    name: '오늘은 생일 리그',
    description:
      '주황색 잉크가 튀는 볼링 포스터와 열 칸짜리 점수표를 닮은 생일 티켓.',
    tags: [
      '파티 에디션',
      '볼링장',
      '스포츠',
      '리소그래프',
      '티켓',
      '보라색',
      'Birthday Bowl',
    ],
    palette: ['#EDE0FF', '#361E69', '#2B2042'],
    font: 'G마켓 산스',
    bodyFont: 'Pretendard',
    bodyFontSize: '16px',
    sectionStyle: 'ticket',
    bgmId: 'tangerine-club',
    eyebrow: 'BIRTHDAY BOWL',
    heading: '내 생일에 한 판 어때?',
    date: '2027-07-24',
    time: '17:00',
    venue: '볼하우스 한남점',
    venueAddress: '서울 용산구 독서당로 46',
    venueLat: 37.5323537,
    venueLng: 127.00742188,
    message: [
      '작년에 내가 38점 친 사진,\n아직도 우리 단톡방 배경이더라.',
      '올해는 그 사진을 꼭 바꿔 보려고 해.\n여덟 명, 두 팀, 딱 두 게임만!',
      '생일이니까 첫 공은 내가 굴릴게.\n정우 드림',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'calendar',
        title: '첫 공을 굴리는 날',
        template: 'calendarType5',
      },
      {
        component: 'countdown',
        title: '선수 입장까지',
        onDayMessage: '오늘은 양말 신고 오는 날!',
        afterMessage: '점수판 사진은 단톡방에 올려 줘.',
      },
      {
        component: 'gallery',
        title: '신발 고르고, 공 고르고',
        template: 'galleryType7',
        ratio: '1:1',
        images: [SHOWCASE_PHOTOS.bowlShoes, SHOWCASE_PHOTOS.bowlBalls],
        showAllPhotos: true,
      },
      {
        component: 'place',
        title: '한남동에서 모이자',
        detail: '오후 다섯 시, 볼링장 신발 대여대 앞에서 만나.',
      },
      {
        component: 'transportation',
        title: '전철로 오는 친구들',
        subwayLine: '경의중앙선',
        subwayStation: '한남역',
        subwayWalk:
          '한남오거리 쪽으로 걸어서 약 5분이야. 같이 걸어올 사람은 4시 50분에 역 앞에서 보자.',
      },
      {
        component: 'eventGuide',
        title: '오늘의 대진표',
        intro: '제비를 뽑아서 오렌지 팀과 포도 팀으로 나눌게.',
        items: [
          {
            time: '17:15',
            title: '1경기  ·  네 명씩 팀 대결',
            description:
              '네 사람 점수를 더해서 승부를 가려. 이긴 팀이 피자 토핑부터 고르기.',
          },
          {
            time: '18:00',
            title: '2경기  ·  첫판 점수 넘기기',
            description:
              '첫 게임보다 점수가 가장 많이 오른 사람한테는 내가 양말 한 켤레 쏜다.',
          },
          {
            time: '18:45',
            title: '시상식과 기념 촬영',
            description:
              '제일 잘 나온 점수판 앞에서 단체 사진. 이번엔 꼭 바꾸자.',
          },
        ],
      },
      {
        component: 'checklist',
        title: '오면서 챙길 것',
        items: [
          { label: '양말 한 켤레', note: '대여화로 갈아 신을 거야.' },
          {
            label: '움직이기 편한 옷',
            note: '공 굴릴 때 팔이 쭉 올라가는지 확인!',
          },
          {
            label: '전광판에 띄울 별명',
            note: '세 글자 안으로 정해 와. 나는 김프로.',
          },
        ],
      },
      { component: 'divider', height: 46, thickness: 2, color: '#EF5927' },
      {
        component: 'picture',
        title: '일곱 시부터는 피자 파티',
        image: SHOWCASE_PHOTOS.bowlPizza,
        imageRatio: '4/3',
        caption:
          '볼링은 건너뛰고 피자만 먹으러 와도 돼.\n일곱 시에 볼링장 입구에서 다시 모이자.',
      },
      {
        component: 'notice',
        title: '인원 확인',
        heading: '공 굴릴 사람은 손!',
        preset: 'party',
        image: SHOWCASE_PHOTOS.bowlLane,
        message:
          '{{eventDate-4}}까지 단톡방에 볼링부터 올지, 피자부터 올지 한 줄만 남겨 줘. 인원에 맞춰 레인을 잡을게.',
      },
      {
        component: 'closingComment',
        message: '내가 또 38점을 쳐도\n사진은 꼭 바꿔 주기다.',
      },
    ],
  },
  {
    id: 'showcase-94',
    type: 'bridalShower',
    poster: {
      filename: 'bridalShower_08',
      fontFamilies: ['DM Sans', 'Bodoni Moda', 'Italianno', '고운 바탕'],
    },
    name: '부케를 묶는 오후',
    description:
      '초콜릿빛 탁자에 풀어 놓은 코스모스와 실크 리본. 친구들이 직접 부케를 만드는 브라이덜샤워.',
    tags: [
      '파티 에디션',
      '부케 바',
      '플라워 클래스',
      '공방',
      '핸드타이드',
      '코스모스',
      '리본',
      'Bouquet Bar',
    ],
    palette: ['#FCF1EC', '#713733', '#462821'],
    font: '고운 바탕',
    bodyFont: '고운 바탕',
    bodyFontSize: '16px',
    sectionStyle: 'paper',
    bgmId: 'half-a-step',
    eyebrow: 'BOUQUET BAR',
    heading: '이번엔 우리가 묶어 줄게',
    date: '2027-09-04',
    time: '15:00',
    venue: '포레 온실',
    venueAddress: '서울특별시 마포구 와우산로35길 53',
    venueLat: 37.5564494,
    venueLng: 126.9279047,
    message: [
      '우리 졸업식 날 기억나?\n새벽에 혼자 꽃시장에 다녀와선\n다른 색으로 한 다발씩 안겨 줬잖아.',
      '그때 내 꽃다발에 묶여 있던 분홍 리본,\n아직도 내 책갈피야.',
      '네 결혼을 축하하는 날엔\n우리 손으로 부케를 만들어 주고 싶었어.',
    ],
    sections: [
      { component: 'greeting', subTitle: '', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '첫 송이는 코스모스',
        image: SHOWCASE_PHOTOS.bouquetPetals,
        imageRatio: '1/1',
        caption: '그날 네가 내게 골라 준 분홍색부터.',
      },
      { component: 'divider', height: 68, color: '#A65652' },
      {
        component: 'calendar',
        title: '오후 세 시, 창가 쪽으로',
        template: 'calendarType1',
      },
      {
        component: 'place',
        title: '우리끼리 빌린 온실',
        detail: '긴 나무 테이블에 각자 이름을 적은 카드를 놓아둘게.',
      },
      {
        component: 'eventGuide',
        title: '부케 한 다발이 되기까지',
        items: [
          {
            time: '15:00',
            title: '한 송이씩 골라 한데 모으기',
            description:
              '서진이한테 주고 싶은 꽃을 골라 봐. 왜 골랐는지 돌아가며 얘기해 주자.',
          },
          {
            time: '15:30',
            title: '줄기를 돌려 가며 한 다발로',
            description:
              '공방 선생님이 줄기 잡는 법부터 알려 주실 거야. 신부의 부케부터 같이 묶자.',
          },
          {
            time: '16:10',
            title: '남은 꽃으로 작은 다발 만들기',
            description:
              '한 사람에 하나씩 집에 가져갈 몫이야. 마지막 매듭은 옆 사람이 지어 주기.',
          },
          { time: '16:40', title: '창가에서 사진 찍고 차 마시기' },
        ],
      },
      {
        component: 'dressCode',
        title: '테이블 위의 세 가지 색',
        colors: ['#F1C4C6', '#F2D7B8', '#542A2D'],
        guidelines: [
          '말린 장미, 살구, 진한 밤색 중 하나를 골라 입고 와 줘.',
          '서진이는 늘 입던 그 흰 셔츠면 딱 좋겠다.',
        ],
      },
      {
        component: 'checklist',
        title: '집에서 챙겨 올 것',
        description: '가위와 앞치마, 포장지는 공방에 있어.',
        items: [
          {
            label: '바닥이 넓은 가방',
            note: '꽃병이 기울지 않도록 바닥이 단단한 걸로.',
          },
          {
            label: '서진이와 찍은 사진 한 장',
            note: '뒷면에 한 줄 적어 작은 앨범으로 엮을 거야.',
          },
        ],
      },
      {
        component: 'interview',
        title: '준비하다가 생각난 이야기',
        questions: [
          {
            question: '책갈피로 쓰던 리본은?',
            answer:
              '다림질해서 가져갈 거야. 오늘 네 부케에 그 리본을 다시 묶어 주려고.',
            image: SHOWCASE_PHOTOS.bouquetRibbon,
          },
          {
            question: '테이블에 놓인 빈 카드는?',
            answer:
              '한쪽에 꽃 한 송이를 눌러 붙여 뒀어. 반대쪽에는 우리 다음에 만날 날짜를 적자.',
            image: SHOWCASE_PHOTOS.bouquetCard,
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '차와 함께 내는 것들',
        subtitle: 'AFTERNOON TEA',
        style: 'ribbon',
        courses: [
          {
            name: '작은 접시',
            dishes: ['무화과 타르트', '오이 크림치즈 샌드위치'],
          },
          { name: '찻잔', dishes: ['얼그레이', '복숭아 냉침차'] },
        ],
      },
      { component: 'divider', height: 54, color: '#A65652' },
      {
        component: 'picture',
        title: '가져갈 몫까지 나란히',
        image: SHOWCASE_PHOTOS.bouquetTrio,
        imageRatio: '4/3',
        caption: '집에 가면 물부터 갈아 주기.',
      },
      {
        component: 'closingComment',
        message:
          '서진아, 결혼 축하해.\n우리 셋 다음 약속도 꼭 잡고 헤어지자.\n\n다은이와 슬기가',
      },
    ],
  },
];
