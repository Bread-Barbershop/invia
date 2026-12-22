import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

export const weddingLetterCollection: ShowcaseInvitation[] = [
  {
    id: 'showcase-85',
    type: 'wedding',
    poster: {
      filename: 'wedding_20',
      fontFamilies: ['Mrs Saint Delafield', '고운 바탕', 'DM Sans'],
    },
    name: '노을까지 한 정거장',
    description:
      '한강의 저녁빛과 바람에 날린 베일, 그 위에 손글씨로 쓴 청첩장.',
    tags: [
      '세로선',
      '세로 구분선',
      '한강',
      '손글씨',
      '야외 예식',
      '스냅',
      '인터뷰',
    ],
    palette: ['#FFFCF8', '#956234', '#483D36'],
    font: '고운 바탕',
    bodyFont: '고운 바탕',
    bodyFontSize: '16px',
    sectionStyle: 'plain',
    bgmId: 'in-the-arms-of-a-violin',
    eyebrow: 'OUR WEDDING DAY',
    heading: 'Doha & Yujin',
    date: '2027-09-11',
    time: '17:00',
    venue: '세빛섬 · 가빛섬 야외 정원',
    venueAddress: '서울 서초구 올림픽대로 2085-14',
    venueLat: 37.511847,
    venueLng: 126.995187,
    message: [
      '“한 정거장만 더 걸을까?”',
      '집에 가기 아쉬운 저녁마다\n둘이 번갈아 하던 말입니다.',
      '이제는 몇 정거장을 더 걷든\n돌아갈 집이 같습니다.',
    ],
    sections: [
      { component: 'greeting', subTitle: '', paragraphLayout: 'letter' },
      {
        component: 'divider',
        height: 96,
        thickness: 1,
        color: '#CDBAA3',
        topSpacing: 8,
        bottomSpacing: 24,
      },
      {
        component: 'picture',
        title: '저희 결혼합니다',
        caption:
          '늘 걷던 강가에서 식을 올립니다.\n해가 기울 무렵에 오셔서\n저희와 함께 저녁을 드세요.',
        image: SHOWCASE_PHOTOS.veilEmbrace,
        imageRatio: '4/3',
      },
      {
        component: 'myFamilyWedding',
        groomFamilySuffix: '의 아들  도하',
        brideFamilySuffix: '의 딸  유진',
        groomFamily: [
          { relation: '아버지', name: '윤정호' },
          { relation: '어머니', name: '김미경' },
        ],
        brideFamily: [
          { relation: '아버지', name: '서재원' },
          { relation: '어머니', name: '장선희' },
        ],
      },
      { component: 'divider', height: 52, color: '#CDBAA3' },
      { component: 'calendar', title: '예식 일시', template: 'calendarType1' },
      { component: 'place', title: '오시는 길' },
      {
        component: 'timeline',
        title: '강가에서 보내는 저녁',
        items: [
          { time: '16:30', title: '정원에서 두 사람이 먼저 인사드립니다' },
          { time: '17:00', title: '서로에게 쓴 편지와 혼인 서약' },
          { time: '17:40', title: '강을 배경으로 다 같이 사진 한 장' },
          { time: '18:00', title: '가족, 친구들과 저녁 식사' },
        ],
      },
      {
        component: 'faq',
        title: '정원에 오시기 전에',
        items: [
          {
            question: '비 오는 날에도 가빛섬으로 가면 되나요?',
            answer:
              '같은 건물 안에서 식을 올립니다. 가빛섬 입구로 오시면 저희 가족이 기다리고 있을 거예요.',
          },
          {
            question: '식사도 야외에서 하나요?',
            answer:
              '예식과 사진 촬영까지 정원에서 하고 저녁은 실내에서 먹습니다. 강바람이 불 때 걸칠 옷을 하나 챙겨 오세요.',
          },
        ],
      },
      {
        component: 'interview',
        title: '한 정거장 더',
        questions: [
          {
            question: '누가 먼저 걷자고 했나요?',
            answer:
              '유진이요. 마침 제 버스가 왔는데\n그냥 보내 버렸어요.\n그날 세 정거장을 더 걸었습니다.\n\n도하',
            image: SHOWCASE_PHOTOS.veilBus,
          },
          {
            question: '산책할 때 꼭 들르는 곳은요?',
            answer:
              '다리 밑 두 번째 벤치요.\n첫 데이트 날 거기서 수다 떨다가\n커피에 든 얼음이 다 녹았거든요.\n\n유진',
            image: SHOWCASE_PHOTOS.veilCoffee,
          },
        ],
      },
      {
        component: 'gallery',
        title: '우리가 걷던 길',
        template: 'galleryType1',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.veilPath,
          SHOWCASE_PHOTOS.veilCalla,
          SHOWCASE_PHOTOS.veilLaugh,
          SHOWCASE_PHOTOS.veilRings,
          SHOWCASE_PHOTOS.veilRiver,
        ],
      },
      {
        component: 'divider',
        height: 48,
        thickness: 1,
        color: '#CDBAA3',
        topSpacing: 0,
        bottomSpacing: 0,
      },
      {
        component: 'closingComment',
        message: '돌아가는 길엔 저희가 배웅할게요.\n도하와 유진 드림',
      },
    ],
  },
  {
    id: 'showcase-86',
    type: 'wedding',
    poster: {
      filename: 'wedding_21',
      fontFamilies: ['Allura', '고운 바탕', 'DM Sans'],
    },
    name: '꽃 한 송이씩',
    description:
      '주황과 분홍, 두 송이 양귀비를 든 커플 사진에 파란 손글씨를 얹었어요.',
    tags: ['세로선', '세로 구분선', '스튜디오', '손글씨', '필름앨범', '화이트', '블루'],
    palette: ['#FFFFFF', '#486EA4', '#303A49'],
    font: '고운 바탕',
    bodyFont: 'SUIT',
    bodyFontSize: '16px',
    sectionStyle: 'plain',
    bgmId: 'tangerine-club',
    eyebrow: "WE'RE GETTING MARRIED",
    heading: 'Jiho & Bom',
    date: '2027-04-24',
    time: '13:00',
    venue: '그랜드 하얏트 서울 · 그랜드볼룸',
    venueAddress: '서울 용산구 소월로 322',
    venueLat: 37.5394318,
    venueLng: 126.997519,
    message: [
      '촬영이 끝난 줄 알고\n둘이 창가에 앉아 쉬고 있었어요.',
      '주황은 지호가, 분홍은 봄이가 고른 꽃.\n시들까 봐 물컵에 꽂아 두고요.',
      '며칠 뒤 받은 사진 맨 끝에\n그때 우리 뒷모습이 있었습니다.',
    ],
    sections: [
      { component: 'greeting', subTitle: '', paragraphLayout: 'letter' },
      {
        component: 'divider',
        height: 96,
        thickness: 1,
        color: '#B9C9DF',
        topSpacing: 8,
        bottomSpacing: 24,
      },
      {
        component: 'picture',
        title: '결혼식에 초대합니다',
        caption:
          '지호와 봄이 부부가 됩니다.\n저희 둘을 오래 지켜봐 주신 분들과\n실컷 웃고 사진도 많이 찍고 싶어요.',
        image: SHOWCASE_PHOTOS.poppyWink,
        imageRatio: '4/3',
      },
      {
        component: 'myFamilyWedding',
        groomFamilySuffix: '의 아들  지호',
        brideFamilySuffix: '의 딸  봄',
        groomFamily: [
          { relation: '아버지', name: '강영수' },
          { relation: '어머니', name: '오정희' },
        ],
        brideFamily: [
          { relation: '아버지', name: '이재문' },
          { relation: '어머니', name: '박수현' },
        ],
      },
      { component: 'calendar', title: '예식 안내', template: 'calendarType2' },
      { component: 'divider', height: 56, color: '#B9C9DF' },
      {
        component: 'coupleIntroduction',
        title: '서로 골라 준 사진',
        groom: '강지호',
        bride: '이봄',
        portraits: {
          groom: SHOWCASE_PHOTOS.poppyGroom,
          bride: SHOWCASE_PHOTOS.poppyBride,
        },
        story:
          '각자 좋아하는 사진을 한 장씩 골랐는데\n나란히 놓으니 또 마주 보고 있네요.',
      },
      {
        component: 'gallery',
        title: '네 컷 더',
        template: 'galleryType7',
        showAllPhotos: true,
        ratio: '1:1',
        images: [
          SHOWCASE_PHOTOS.poppyPortrait,
          SHOWCASE_PHOTOS.poppyRings,
          SHOWCASE_PHOTOS.poppyKiss,
          SHOWCASE_PHOTOS.poppyGlass,
        ],
      },
      { component: 'place', title: '오시는 길' },
      {
        component: 'notice',
        title: '한 장은 저희에게',
        heading: '로비에 즉석카메라를 준비했어요',
        message:
          '함께 오신 분과 두 장을 찍어 주세요.\n한 장은 가져가시고, 다른 한 장은\n옆에 놓인 앨범에 붙여 주세요.',
        preset: 'shooting',
        image: SHOWCASE_PHOTOS.poppyCamera,
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        groups: [
          {
            name: '신랑 측',
            accounts: [{ name: '강지호', bank: '신한은행', account: '' }],
          },
          {
            name: '신부 측',
            accounts: [{ name: '이봄', bank: '국민은행', account: '' }],
          },
        ],
      },
      { component: 'divider', height: 40, color: '#8CA4C7' },
      {
        component: 'picture',
        title: '맨 마지막에 온 사진',
        image: SHOWCASE_PHOTOS.poppyBreak,
        imageRatio: '1/1',
      },
      {
        component: 'closingComment',
        message: '그날도 저희 옆에 잠깐 앉았다 가세요.\n지호와 봄 올림',
      },
    ],
  },
  {
    id: 'showcase-87',
    type: 'wedding',
    poster: {
      filename: 'wedding_22',
      fontFamilies: ['고운 바탕'],
    },
    name: '마루 끝에 나란히',
    description:
      '혼례 두 글자를 새긴 붉은 낙관과 세로로 쓴 두 사람의 이름. 한옥 마당에서 올리는 작은 결혼식.',
    tags: ['세로선', '세로 구분선', '한옥', '한복', '세로쓰기', '소규모 예식'],
    palette: ['#FAF7EF', '#943526', '#3D342D'],
    font: '고운 바탕',
    bodyFont: '고운 바탕',
    bodyFontSize: '16px',
    sectionStyle: 'plain',
    bgmId: 'quiet-step-to-forever',
    eyebrow: '혼례',
    heading: '두 집이 처음 만난 날',
    date: '2027-05-15',
    time: '13:00',
    venue: '서촌 인비아 한옥',
    venueAddress: '서울특별시 종로구 옥인길 24',
    venueLat: 37.5808777,
    venueLng: 126.9673542,
    message: [
      '아버지는 대화가 끊길까 봐\n수첩에 할 말을 적어 오셨습니다.',
      '집에 돌아오는 길에 슬쩍 여쭤보니\n수첩은 꺼내 보지도 못하셨답니다.',
      '두 분 다 마당에 나무 심는 일을\n그리 좋아하시는 줄 몰랐어요.',
    ],
    sections: [
      { component: 'greeting', subTitle: '', paragraphLayout: 'letter' },
      {
        component: 'divider',
        height: 88,
        color: '#BA6955',
        topSpacing: 6,
        bottomSpacing: 16,
      },
      {
        component: 'picture',
        title: '혼례에 모십니다',
        caption:
          '이현과 소은이 부부가 됩니다.\n마당에 둘러앉아 차 한 잔 나누며\n두 집의 첫날을 함께해 주세요.',
        image: SHOWCASE_PHOTOS.hanokPorch,
        imageRatio: '4/3',
      },
      {
        component: 'myFamilyWedding',
        groomFamilySuffix: '의 아들  이현',
        brideFamilySuffix: '의 딸  소은',
        groomFamily: [
          { relation: '아버지', name: '강석진' },
          { relation: '어머니', name: '한명숙' },
        ],
        brideFamily: [
          { relation: '아버지', name: '윤상호' },
          { relation: '어머니', name: '이지영' },
        ],
      },
      { component: 'divider', height: 48, color: '#BA6955' },
      { component: 'calendar', title: '혼례 일시', template: 'calendarType1' },
      { component: 'place', title: '서촌으로 오시는 길' },
      {
        component: 'faq',
        title: '마당에 오시기 전에',
        items: [
          {
            question: '한복을 입고 가야 하나요?',
            answer:
              '평소 입으시는 옷차림도 좋습니다. 마당에 작은 돌이 깔려 있으니 걷기 편한 신발을 권해 드려요.',
          },
          {
            question: '마루에 앉아 식사하나요?',
            answer:
              '식사는 사랑채에서 합니다. 모두 의자에 앉으실 수 있도록 준비해 두었습니다.',
          },
          {
            question: '골목까지 차가 들어가나요?',
            answer:
              '한옥 앞 골목이 좁습니다. 거동이 불편한 분과 함께 오시면 큰길에서 저희에게 연락 주세요. 모시러 가겠습니다.',
          },
        ],
      },
      {
        component: 'notice',
        title: '식에 앞서',
        heading: '열두 시 반부터 차를 내어 드립니다',
        message:
          '마루에 작은 찻상을 차려 놓을게요.\n일찍 오신 분들께는 저희 둘이 직접\n따뜻한 차를 따라 드리고 싶습니다.',
        image: SHOWCASE_PHOTOS.hanokTea,
        preset: 'time',
      },
      {
        component: 'mealMenu',
        title: '사랑채에 차린 점심',
        subtitle: '혼례 잔칫상',
        style: 'minimal',
        courses: [
          { name: '첫상', dishes: ['잣죽', '미나리 새우전'] },
          { name: '본상', dishes: ['갈비찜', '표고버섯 솥밥', '잔치국수'] },
          { name: '후식', dishes: ['오미자차', '개성약과'] },
        ],
        note: '견과류와 새우가 들어갑니다. 드시기 어려운 재료가 있다면 미리 알려 주세요.',
      },
      {
        component: 'gallery',
        title: '한복을 지어 입고',
        template: 'galleryType7',
        showAllPhotos: true,
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.hanokGate,
          SHOWCASE_PHOTOS.hanokSmile,
          SHOWCASE_PHOTOS.hanokPair,
          SHOWCASE_PHOTOS.hanokGift,
        ],
      },
      {
        component: 'divider',
        height: 40,
        color: '#BA6955',
        topSpacing: 0,
        bottomSpacing: 0,
      },
      {
        component: 'closingComment',
        message:
          '돌아가실 때 대문 옆에서\n두 아버지가 함께 고른 매화 묘목을\n한 그루씩 받아 가세요.\n\n이현과 소은 올림',
      },
    ],
  },
  {
    id: 'showcase-88',
    type: 'wedding',
    poster: {
      filename: 'wedding_23',
      fontFamilies: ['DM Sans', 'Cormorant Garamond', 'Italianno', '고운 바탕'],
    },
    name: '우리의 첫 춤',
    description:
      '서울의 밤, 플래시가 터지는 순간을 담은 흑백 필름과 크림색 레터링. 저녁 예식부터 댄스파티까지.',
    tags: [
      '세로선',
      '세로 구분선',
      '필름앨범',
      '흑백',
      '블랙',
      '나이트 웨딩',
      '애프터파티',
      '재즈',
    ],
    palette: ['#141414', '#F6E4BD', '#E2E6ED'],
    automaticBodyColor: true,
    font: '고운 바탕',
    bodyFont: 'SUIT',
    bodyFontSize: '16px',
    sectionStyle: 'plain',
    bgmId: 'half-a-step',
    eyebrow: 'OUR FIRST DANCE',
    heading: '재하와 여름',
    date: '2027-10-09',
    time: '18:30',
    venue: '페어몬트 앰배서더 서울 · 그랜드 볼룸',
    venueAddress: '서울 영등포구 여의대로 108',
    venueLat: 37.5251539,
    venueLng: 126.929072,
    message: [
      '요즘 저희 집 소파는\n매일 저녁 벽 쪽으로 밀려납니다.',
      '결혼식에서 딱 한 곡,\n둘이 춤을 추기로 했거든요.',
      '열 번에 아홉 번은 발을 밟습니다.\n그래도 제법 끝까지 추게 됐어요.',
    ],
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'divider',
        height: 80,
        color: '#B8A683',
        topSpacing: 0,
        bottomSpacing: 16,
      },
      {
        component: 'picture',
        title: '저희 결혼합니다',
        caption:
          '저녁 식사 후 첫 곡은 저희가 출게요.\n두 번째 곡이 시작되면\n꼭 저희 손을 잡으러 와 주세요.',
        image: SHOWCASE_PHOTOS.danceSpin,
        imageRatio: '4/3',
      },
      {
        component: 'myFamilyWedding',
        groomFamilySuffix: '의 아들  재하',
        brideFamilySuffix: '의 딸  여름',
        groomFamily: [
          { relation: '아버지', name: '신동욱' },
          { relation: '어머니', name: '조성희' },
        ],
        brideFamily: [
          { relation: '아버지', name: '박태준' },
          { relation: '어머니', name: '문영미' },
        ],
      },
      {
        component: 'calendar',
        title: '저녁 여섯 시 반',
        template: 'calendarType2',
      },
      { component: 'place', title: '오시는 길' },
      {
        component: 'gallery',
        title: '발끝을 조심해',
        template: 'galleryType1',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.danceSteps,
          SHOWCASE_PHOTOS.danceClose,
          SHOWCASE_PHOTOS.danceCoupes,
          SHOWCASE_PHOTOS.danceHall,
        ],
      },
      { component: 'divider', height: 64, color: '#B8A683' },
      {
        component: 'afterParty',
        title: '두 번째 곡부터는',
        venue: '그랜드 볼룸 무대 앞',
        dateTime: '저녁 8시 반부터 10시까지',
        description:
          '식사를 마치면 무대 앞 테이블을 조금 옮깁니다. 춤을 추셔도 좋고, 앉아서 음악을 들으며 이야기를 나누셔도 좋아요.',
      },
      {
        component: 'notice',
        title: '첫 곡이 끝나면',
        heading: '다음 차례는 양가 부모님입니다',
        message:
          '두 분씩 손을 잡고 나오시기로 했어요.\n아버지들이 고른 곡은 당일까지 비밀이라\n저희도 무슨 춤을 춰야 할지 모릅니다.',
        preset: 'party',
        image: SHOWCASE_PHOTOS.danceVinyl,
      },
      {
        component: 'dressCode',
        title: '춤추기 편한 차림',
        colors: ['#272729', '#A39F98', '#DDD5C9', '#DBCDA5'],
        guidelines: [
          '두 번째 곡이 시작되면 신랑도 운동화로 갈아 신습니다.',
          '구두가 불편하시면 운동화 한 켤레 챙겨 오세요.',
        ],
      },
      {
        component: 'divider',
        height: 36,
        color: '#B8A683',
        topSpacing: 0,
        bottomSpacing: 0,
      },
      {
        component: 'closingComment',
        message: '마지막 곡은 다 같이 불러요.\n재하와 여름 드림',
      },
    ],
  },
];
