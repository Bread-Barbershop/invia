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
    tags: ['세로선', '세로 구분선', '한강', '손글씨', '야외 예식', '스냅'],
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
            question: '비가 오면 어디로 가나요?',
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
        component: 'gallery',
        title: '우리가 걷던 길',
        template: 'galleryType1',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.veilPath,
          SHOWCASE_PHOTOS.veilCalla,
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
    tags: ['세로선', '세로 구분선', '스튜디오', '손글씨', '화이트', '블루'],
    palette: ['#FFFFFF', '#486EA4', '#303A49'],
    font: '고운 바탕',
    bodyFont: 'SUIT',
    bodyFontSize: '16px',
    sectionStyle: 'plain',
    bgmId: 'honey-in-blue',
    eyebrow: "WE'RE GETTING MARRIED",
    heading: 'Jiho & Bom',
    date: '2027-04-24',
    time: '13:00',
    venue: '그랜드 하얏트 서울 · 그랜드볼룸',
    venueAddress: '서울 용산구 소월로 322',
    venueLat: 37.5394318,
    venueLng: 126.997519,
    message: [
      '“두 분, 이번엔 살짝만 웃어 볼게요.”',
      '사진을 백 장도 넘게 찍었는데\n살짝 웃은 사진은 한 장도 없었습니다.',
      '서로 얼굴만 보면 자꾸 웃음이 나서요.',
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
      {
        component: 'gallery',
        title: '둘이 고른 세 장',
        template: 'galleryType6',
        ratio: '1:1',
        images: [
          SHOWCASE_PHOTOS.poppyPortrait,
          SHOWCASE_PHOTOS.poppyRings,
          SHOWCASE_PHOTOS.poppyKiss,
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
      {
        component: 'closingComment',
        message: '그날 저희와도 꼭 한 장 찍어요.\n지호와 봄 올림',
      },
    ],
  },
];
