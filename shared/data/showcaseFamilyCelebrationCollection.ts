import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

export const familyCelebrationCollection: ShowcaseInvitation[] = [
  {
    id: 'showcase-41',
    poster: {
      filename: 'birthday_10',
      fontFamilies: [
        '고운 바탕',
        'SUIT',
      ],
    },
    bgmId: 'warm-hands-long-table',
    type: 'birthday',
    name: '생신 꽃편지',
    description: '꽃을 곁들인 편지로 어머니의 생신 모임에 가족을 초대해요.',
    palette: ['#FFF8F1', '#773845', '#352B29'],
    font: '고운 바탕',
    sectionStyle: 'paper',
    eyebrow: '가족이 보내는 편지',
    heading: '어머니께 드리는 꽃편지',
    message: [
      '어머니는 생신날이면 꼭 저희가 좋아하는 반찬부터 물으세요.',
      '올해는 저희가 먼저 물어봤습니다. 어머니가 고르신 음식으로 한 상 차리고 아이들이 쓴 편지도 읽어 드리려고 해요.',
    ],
    date: '2027-05-08',
    time: '12:00',
    venue: '수담 한정식 · 강남',
    venueAddress: '서울 강남구 봉은사로 418',
    venueLat: 37.5106038,
    venueLng: 127.045939,
    venueTel: '02-558-4900',
    sections: [
      { component: 'greeting', paragraphLayout: 'letter' },
      {
        component: 'picture',
        title: '생신상을 차렸어요',
        image: SHOWCASE_PHOTOS.flowerLetter,
        caption: '어머니께서 좋아하시는 꽃을 놓았습니다.',
      },
      {
        component: 'gallery',
        title: '꽃과 편지 두 장',
        template: 'galleryType2',
        ratio: '4:3',
        images: [SHOWCASE_PHOTOS.flowerLetter, SHOWCASE_PHOTOS.flowerAlbum],
      },
      { component: 'divider', height: 56, color: '#773845' },
      {
        component: 'calendar',
        title: '함께하는 날',
        template: 'calendarType7',
      },
      {
        component: 'mealMenu',
        title: '어머니의 생신상',
        subtitle: '온 식구가 나누는 점심',
        style: 'garden',
        courses: [
          { name: '생신상', dishes: ['들깨미역국', '소갈비찜', '잡채'] },
          { name: '다과상', dishes: ['쑥설기', '따뜻한 대추차'] },
        ],
      },
      {
        component: 'timeline',
        title: '꽃편지를 읽는 시간',
        items: [
          { time: '12:00', title: '어머니와 함께 점심 식사' },
          { time: '13:00', title: '손주들의 편지 낭독' },
          { time: '13:20', title: '꽃다발을 들고 가족사진' },
        ],
      },
      {
        component: 'place',
        title: '식사 장소',
        detail:
          '예약한 단체실로 안내해 드릴게요. 들어오시면 이름을 말씀해 주세요.',
      },
      {
        component: 'transportation',
        title: '강남까지 오는 길',
        subwayLine: '9호선',
        subwayStation: '삼성중앙역',
        subwayExit: '7번 출구',
        subwayWalk: '삼성중앙역 7번 출구에서 봉은사로를 따라 도보 13분입니다.',
        busRoutes: '봉은사로 정류장에서 내리면 건물이 바로 보여요.',
        parkingHours:
          '건물 뒤편 주차장을 이용하시고 식사하시는 동안 차량 번호를 말씀해 주세요.',
      },
      {
        component: 'account',
        title: '마음 전하실 곳',
        message:
          '오지 못하시는 분들의 마음도 어머니께 그대로 전해 드리겠습니다.',
        groups: [
          {
            name: '생신을 준비하는 자녀',
            accounts: [
              { name: '김수연', bank: '국민은행', account: '110-000-000000' },
            ],
          },
        ],
      },
      {
        component: 'notice',
        preset: 'party',
        title: '꽃편지에 한 줄',
        heading: '어머니와의 추억을 적어 주세요',
        message:
          '자리마다 작은 꽃카드를 놓아둘게요. 어머니와 함께 웃었던 날을 적어 주시면 손주들이 모아 읽어 드릴게요.',
        image: SHOWCASE_PHOTOS.flowerAlbum,
      },
      { component: 'closingComment', message: '사랑을 담아, 자녀와 손주 올림' },
    ],
  },
];
