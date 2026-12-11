import { SHOWCASE_PHOTOS } from './showcaseImages';

import type { ShowcaseInvitation } from './showcaseInvitations';

export const bridalShowerCollection: ShowcaseInvitation[] = [
  {
    name: '샴페인 가든 브런치',
    description: '햇살 드는 정원 테이블에서 여는, 예비 신부의 다정한 아침.',
    palette: ['#FBF6EE', '#A2764F', '#4A3B32'],
    eyebrow: 'A CHAMPAGNE BRUNCH',
    heading: '은서의 아침에 초대합니다',
    date: '2027-05-16',
    time: '11:00',
    venue: '인비아 가든 · 샴페인 테라스',
    font: '고운 바탕',
    sectionStyle: 'paper',
    id: 'showcase-45',
    type: 'bridalShower',
    message: [
      '결혼을 앞둔 은서에게 가장 어울리는 건 서두르지 않는 아침이라고 생각했어요. 정원에 긴 테이블을 놓고 샴페인을 시원하게 해 두었습니다.',
      '드레스도, 정해진 순서도 없이 편하게 오세요. 함께 앉아 이야기 나누는 것만으로 충분합니다.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'calendar',
        title: '브런치 날짜',
        template: 'calendarType1',
      },
      {
        component: 'gallery',
        title: '정원의 아침',
        template: 'galleryType5',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.b1GardenTable,
          SHOWCASE_PHOTOS.b1GardenToast,
          SHOWCASE_PHOTOS.b1GardenDetail,
          SHOWCASE_PHOTOS.b1GardenBench,
        ],
      },
      {
        component: 'picture',
        title: '은서, 오늘의 주인공',
        image: SHOWCASE_PHOTOS.b1GardenBride,
        caption:
          '새 옷을 고르던 날보다 오늘 표정이 더 좋아 보여서, 셔터를 누르고 한참 웃었어요.',
      },
      {
        component: 'timeline',
        title: '아침이 흐르는 순서',
        items: [
          { time: '11:00', title: '도착과 첫 잔', description: '정원 입구에서 샴페인을 한 잔씩 들고 시작해요.' },
          { time: '11:30', title: '긴 테이블에 자리 잡기', description: '이름표는 없어요. 앉고 싶은 사람 옆에 앉으면 됩니다.' },
          { time: '12:00', title: '브런치와 질문 카드', description: '서로에게 꼭 물어보고 싶었던 질문을 하나씩 뽑아요.' },
          { time: '13:00', title: '디저트와 사진', description: '햇살이 좋은 자리에서 단체 사진을 남겨요.' },
        ],
      },
      {
        component: 'mealMenu',
        title: '브런치 메뉴',
        subtitle: 'Garden Brunch',
        style: 'bistro',
        courses: [
          {
            name: '첫 잔',
            dishes: ['샴페인 한 잔', '자몽과 로즈마리 에이드'],
          },
          {
            name: '플레이트',
            dishes: ['구운 사워도우와 아보카도', '리코타와 무화과 샐러드'],
          },
          {
            name: '디저트',
            dishes: ['레몬 마들렌', '딸기 크림 타르트'],
          },
        ],
      },
      {
        component: 'dressCode',
        title: '정원에 어울리는 차림',
        colors: ['#F3EDE2', '#B9C6B0', '#A2764F'],
        guidelines: [
          '햇살이 오래 머무는 자리예요. 모자나 얇은 스카프가 있으면 좋아요.',
          '잔디에 잠깐 서도 괜찮은 낮은 굽 신발을 추천해요.',
        ],
      },
      {
        component: 'interview',
        title: '은서에게 미리 물어봤어요',
        question: '결혼 준비에서 가장 좋았던 순간은 언제였나요?',
        answer:
          '식탁보를 고르던 날이요. 두 사람이 좋아하는 색이 이렇게 다르다는 걸 알게 됐는데, 그게 이상하게 웃겼어요.',
        image: SHOWCASE_PHOTOS.b1GardenBench,
      },
      {
        component: 'place',
        title: '샴페인 테라스로 오시는 길',
        detail: '정원 입구에서 이름을 말씀해 주시면 테라스 자리로 안내해 드려요.',
      },
      {
        component: 'transportation',
        title: '대중교통으로 오실 때',
        subwayStation: '압구정로데오역',
        subwayExit: '4번 출구',
        subwayWalk:
          '4번 출구에서 골목을 따라 6분쯤 오시면 정원 입구가 보여요. 주차는 건물 뒤편에 네 대까지 가능합니다.',
      },
      {
        component: 'faq',
        title: '오시기 전에',
        items: [
          {
            question: '선물은 꼭 챙겨야 하나요?',
            answer:
              '마음만으로 충분해요. 다만 은서가 좋아하는 책이 있다면 한 권씩 모아 선반을 채워 주고 싶습니다.',
          },
          {
            question: '아이와 함께 가도 괜찮을까요?',
            answer:
              '물론이에요. 테라스 옆 잔디에 돗자리를 펴 둘게요. 유모차를 둘 자리도 있습니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '한 사람의 새 출발을 이렇게 많이 웃으면서 축하할 수 있다는 게 참 좋습니다. 은서의 사람들 드림',
      },
    ],
  },
  {
    name: '시티 호텔 파자마 파티',
    description: '도시의 불빛 아래, 호텔 스위트에서 보내는 여자들만의 밤.',
    palette: ['#F5F0F7', '#7C5F8F', '#332B3B'],
    eyebrow: "GIRLS' NIGHT IN",
    heading: '호텔 21층, 우리만의 밤',
    date: '2027-02-27',
    time: '19:00',
    venue: '인비아 시티 호텔 · 21층 스위트',
    font: '나눔 스퀘어 네오',
    sectionStyle: 'rounded',
    id: 'showcase-46',
    type: 'bridalShower',
    message: [
      '결혼을 앞둔 친구에게 하룻밤을 통째로 내어 주기로 했어요. 조명은 낮추고, 파자마로 갈아입고, 오늘만큼은 아무 데도 가지 않습니다.',
      '늦게 도착해도 괜찮아요. 문은 자정까지 열어 둘게요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'gallery',
        title: '지난 밤의 기록',
        template: 'galleryType3',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.b2HotelBed,
          SHOWCASE_PHOTOS.b2HotelWindow,
          SHOWCASE_PHOTOS.b2HotelSnack,
          SHOWCASE_PHOTOS.b2HotelDetail,
        ],
      },
      {
        component: 'picture',
        title: '파자마 차림의 신부',
        image: SHOWCASE_PHOTOS.b2HotelBride,
        caption: '리본핀 하나만 달았는데도 오늘은 유난히 예뻐서, 다들 한참을 바라봤어요.',
      },
      {
        component: 'calendar',
        title: '우리의 밤',
        template: 'calendarType2',
      },
      {
        component: 'timeline',
        title: '밤이 흐르는 순서',
        items: [
          { time: '19:00', title: '룸 입장과 파자마 교환', description: '준비해 둔 파자마로 갈아입고 모여요.' },
          { time: '20:00', title: '룸서비스 디너', description: '바닥에 앉아서 나눠 먹어요. 테이블은 치웠어요.' },
          { time: '22:00', title: '폴라로이드와 질문 카드', description: '한 사람당 한 장씩, 지금 표정을 남겨요.' },
          { time: '00:00', title: '마지막 건배', description: '불을 끄기 전에 짧게 한 잔.' },
        ],
      },
      {
        component: 'dressCode',
        title: '파자마 드레스 코드',
        colors: ['#E8D8DC', '#7C5F8F', '#2E2833'],
        guidelines: [
          '실크 파자마나 편한 홈웨어면 충분해요. 갈아입을 옷을 꼭 챙겨 오세요.',
          '호텔 실내화와 얇은 가운은 준비해 두었어요. 양말은 각자 챙기면 더 따뜻해요.',
        ],
      },
      {
        component: 'mealMenu',
        title: '룸서비스 디너',
        subtitle: 'Room Service',
        style: 'tasting',
        courses: [
          {
            name: '함께 나눠 먹는 접시',
            dishes: ['치즈와 크래커', '올리브와 견과', '포도 한 송이'],
          },
          {
            name: '따뜻한 것',
            dishes: ['트러플 크림 파스타', '감자 수프'],
          },
          {
            name: '디저트',
            dishes: ['초콜릿 브라우니', '솜사탕 마시멜로'],
          },
        ],
      },
      {
        component: 'notice',
        title: '늦게 도착하는 친구에게',
        heading: '문은 자정까지 열어 둘게요',
        message:
          '프런트에 이름을 말하고 21층으로 올라오세요. 조용히 들어와도 괜찮으니, 도착하면 우리 자리 옆에 앉아요.',
        preset: 'time',
      },
      {
        component: 'place',
        title: '스위트로 오시는 길',
        detail: '21층 엘리베이터에서 내려 오른쪽 복도 끝, 2107호입니다.',
      },
      {
        component: 'faq',
        title: '밤을 함께하기 전에',
        items: [
          {
            question: '하룻밤 묵어도 되나요?',
            answer:
              '침대 두 개와 소파 베드가 있어요. 묵고 싶은 사람은 편하게 남아서 아침까지 같이 있어요.',
          },
          {
            question: '선물은 어떤 게 좋을까요?',
            answer:
              '편지 한 장이면 충분해요. 결혼식 날 읽을 수 있게 모아 두려고 합니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '내일부터는 각자의 집으로 돌아가지만, 오늘 밤만큼은 같이 웃는 걸로 충분해요. 민아 · 지윤 드림',
      },
    ],
  },
  {
    name: '화이트 리본 티파티',
    description: '흰 리본과 홍차 향으로 채운, 조용하고 다정한 오후.',
    palette: ['#FDFAF7', '#B98C88', '#4E4038'],
    eyebrow: 'TEA AND RIBBONS',
    heading: '리본을 묶으며, 행복을 빌어요',
    date: '2026-12-13',
    time: '14:00',
    venue: '인비아 하우스 · 화이트 룸',
    font: 'Hahmlet',
    sectionStyle: 'outlined',
    id: 'showcase-47',
    type: 'bridalShower',
    message: [
      '은서의 결혼을 앞두고 흰 리본을 한 겹씩 묶어 봅니다. 잘 묶이지 않아도 괜찮아요. 매듭마다 마음을 담으면 되니까요.',
      '따뜻한 홍차와 작은 케이크를 준비해 두었습니다. 오후 두 시, 창가 자리에서 만나요.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '리본과 편지',
        image: SHOWCASE_PHOTOS.b3TeaRibbon,
        caption: '리본을 풀어 두고 한참 고민했어요. 어떤 색이 은서에게 가장 잘 어울릴까.',
      },
      {
        component: 'gallery',
        title: '티타임의 기록',
        template: 'galleryType2',
        ratio: '1:1',
        images: [
          SHOWCASE_PHOTOS.b3TeaTable,
          SHOWCASE_PHOTOS.b3TeaFriends,
          SHOWCASE_PHOTOS.b3TeaPour,
          SHOWCASE_PHOTOS.b3TeaBride,
        ],
      },
      {
        component: 'calendar',
        title: '티타임 날짜',
        template: 'calendarType3',
      },
      {
        component: 'timeline',
        title: '오후가 흐르는 순서',
        items: [
          { time: '14:00', title: '도착과 웰컴 티', description: '따뜻한 얼 그레이 한 잔으로 시작해요.' },
          { time: '14:20', title: '리본 묶기', description: '한 사람당 하나씩, 은서의 부케에 달 리본을 만들어요.' },
          { time: '15:00', title: '애프터눈 티', description: '세 단 케이크 스탠드를 천천히 비워요.' },
          { time: '16:00', title: '편지 낭독', description: '미리 써 온 편지를 한 장씩 읽어요. 손수건을 챙기세요.' },
        ],
      },
      {
        component: 'dressCode',
        title: '화이트 드레스 코드',
        colors: ['#FFFFFF', '#F3E7DF', '#B98C88'],
        guidelines: [
          '흰색이나 아이보리 계열이면 가장 잘 어울려요. 편한 원피스면 충분합니다.',
          '리본은 저희가 준비해요. 머리에 하나씩 달고 사진을 남겨요.',
        ],
      },
      {
        component: 'mealMenu',
        title: '애프터눈 티 세트',
        subtitle: 'Afternoon Tea',
        style: 'garden',
        courses: [
          {
            name: '스콘',
            dishes: ['플레인 스콘과 클로티드 크림', '딸기 잼'],
          },
          {
            name: '샌드위치',
            dishes: ['오이와 크림치즈', '훈제 연어와 딜'],
          },
          {
            name: '디저트',
            dishes: ['로즈 마들렌', '피스타치오 마카롱'],
          },
        ],
      },
      {
        component: 'faq',
        title: '티타임에 오시기 전',
        items: [
          {
            question: '편지를 미리 써 가야 하나요?',
            answer:
              '써 오시면 더 좋지만, 현장에서 카드에 짧게 적어도 괜찮아요. 펜은 준비해 두었습니다.',
          },
          {
            question: '늦게 도착하면 어떻게 하나요?',
            answer:
              '티타임은 네 시까지 이어져요. 늦으시면 메시지를 하나 남겨 주세요. 자리는 그대로 두겠습니다.',
          },
        ],
      },
      {
        component: 'place',
        title: '화이트 룸으로 오시는 길',
        detail: '정문에서 오른쪽으로 돌면 창가에 흰 문이 있어요. 문패는 리본으로 달아 두었습니다.',
      },
      {
        component: 'closingComment',
        message:
          '리본은 풀리기 위해 있는 게 아니라, 다시 묶기 위해 있는 거라고 생각합니다. 은서의 사람들 드림',
      },
    ],
  },
  {
    name: '포레 온실 브런치 샤워',
    description: '유리 지붕 아래 긴 테이블에서, 커피와 빵으로 여는 소규모 브라이덜 샤워.',
    palette: ['#F8F3EA', '#FA7564', '#000000'],
    eyebrow: 'A BRIDAL SHOWER FOR SUA',
    heading: '수아의 브라이덜 샤워',
    date: '2027-01-16',
    time: '11:00',
    venue: '포레 온실',
    venueAddress: '서울특별시 마포구 와우산로35길 53',
    venueLat: 37.5564494,
    venueLng: 126.9279047,
    font: '고운 바탕',
    bodyFont: 'LINESeedKR',
    sectionStyle: 'plain',
    id: 'showcase-50',
    type: 'bridalShower',
    message: [
      '수아가 결혼을 앞두고 있어요.',
      '우리는 그 앞에 놓인 아침 하나를 같이 먹어 보려 합니다.',
      '포레 온실의 유리 지붕 아래, 커피와 빵이 놓인 긴 테이블에 앉아 수아가 하고 싶은 이야기를 천천히 들어 주는 시간이에요.',
      '화려한 것보다 조용한 쪽이 잘 어울리는 사람이라, 크게 부르지 않고 아는 얼굴들만 모셨습니다.',
    ],
    sections: [
      {
        component: 'greeting',
        subTitle: 'INVITATION',
        paragraphLayout: 'letter',
      },
      {
        component: 'countdown',
        title: '수아의 아침까지',
        eventDateTime: '2027-01-16T11:00',
        onDayMessage: '오늘이 그날이에요. 천천히 오세요.',
        afterMessage: '함께해 줘서 고마웠어요.',
      },
      {
        component: 'calendar',
        title: '오시는 날',
        subTitle: 'WHEN',
        template: 'calendarType1',
      },
      {
        component: 'timeline',
        title: '그날의 흐름',
        items: [
          {
            time: '11:00',
            title: '도착, 그리고 커피',
            description: '익숙한 얼굴들 사이에 앉아요. 커피는 미리 준비해 둘게요.',
          },
          {
            time: '11:40',
            title: '긴 테이블에 둘러앉아',
            description: '빵과 커피를 나눠요. 리코타 팬케이크는 따뜻할 때가 좋아요.',
          },
          {
            time: '12:30',
            title: '수아에게 한마디',
            description: '꽃 한 송이와 함께 편지를 읽어요. 미리 적어 두면 좋아요.',
          },
          {
            time: '13:20',
            title: '사진, 그리고 인사',
            description: '유리 지붕 아래에서 몇 장 남기고 조용히 헤어져요.',
          },
        ],
      },
      {
        component: 'mealMenu',
        title: '브런치 테이블',
        subtitle: 'Brunch Table',
        style: 'ribbon',
        note: '커피는 계속 따라 드릴게요. 알레르기가 있으면 미리 알려 주세요.',
        courses: [
          {
            name: '첫 접시',
            dishes: [{ name: '크로크무슈', description: '그린 샐러드와 함께' }],
          },
          {
            name: '따뜻한 접시',
            dishes: [
              { name: '리코타 팬케이크', description: '메이플 시럽, 계절 과일' },
            ],
          },
          {
            name: '마지막',
            dishes: [
              { name: '얼그레이 티와 마들렌', description: '레몬 향을 곁들여' },
            ],
          },
        ],
      },
      {
        component: 'dressCode',
        title: '편하게 오세요',
        colors: ['#F1DED9', '#E5E7EB', '#E1EBDD'],
        guidelines: [
          '편한 신발이 좋아요. 온실 바닥이 조금 차가워요.',
          '사진은 편하게 찍어 주세요. 남겨 두고 싶은 아침이에요.',
        ],
      },
      {
        component: 'gallery',
        title: '테이블 위의 것들',
        subTitle: 'ON THE TABLE',
        template: 'galleryType1',
        ratio: '3:4',
        images: [
          'https://lh3.googleusercontent.com/d/1uSp4716ghS0jvR8ukLYUMmP_rmkCKpgx',
          'https://lh3.googleusercontent.com/d/1K7fxnrR6jsKCChXhMWu6m3Giz5mpDSWT',
          'https://lh3.googleusercontent.com/d/1hai-RloYAIAjMcmEnUNFr5bozXsWPt1P',
        ],
      },
      {
        component: 'place',
        title: '오시는 길',
        subTitle: 'LOCATION',
        detail: '· 1층, 온실 입구',
        address: '서울특별시 마포구 와우산로35길 53',
        lat: 37.5564494,
        lng: 126.9279047,
        openNavi: true,
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '꽃은 꼭 가져가야 하나요?',
            answer: '한 송이면 충분해요. 수아가 좋아하는 색이면 더 좋고요.',
          },
          {
            question: '드레스 코드가 있나요?',
            answer: '따로 없어요. 사진에 남을 테니 편하게 입고 오세요.',
          },
          {
            question: '선물도 준비해야 할까요?',
            answer: '마음만이면 충분해요. 대신 수아에게 전할 한마디를 생각해 주세요.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '1월 16일 아침, 온실 문을 열어 둘게요.',
      },
    ],
  },
  {
    name: '온돌방의 저녁',
    description:
      '결혼을 앞둔 친구를 위해 서촌 한옥의 온돌방을 하루 빌렸습니다. 편지 한 장과 겨울 전골, 일곱 사람.',
    tags: ['브라이덜 샤워', '한옥', '겨울', '친구 모임'],
    palette: ['#17100F', '#B4664F', '#F7EEE0'],
    eyebrow: 'A WINTER BRIDAL SHOWER',
    heading: '온돌방의 저녁',
    date: '2026-12-20',
    time: '16:00',
    venue: '통인동 한옥 · 온돌방',
    venueAddress: '서울 종로구 자하문로7길 18',
    venueLat: 37.5815,
    venueLng: 126.9693,
    font: '고운 바탕',
    bodyFont: '나눔 스퀘어 네오',
    sectionStyle: 'paper',
    id: 'showcase-76',
    type: 'bridalShower',
    message: [
      '12월 20일 일요일 네 시, 서촌 골목 안 한옥의 온돌방을 하루 빌렸습니다. 다음 달 결혼식을 앞둔 가은을 위해 여섯이 모이는 자리예요.',
      '결혼 준비 이야기는 하고 싶은 만큼만 하면 됩니다. 대신 각자 편지 한 장을 써 와서, 방바닥에 둘러앉아 한 사람씩 읽어 주세요. 손수건은 챙겨 오셔도 좋습니다.',
      '저녁은 겨울 전골과 나물 몇 가지로 차립니다. 술은 따뜻한 수정과로 대신하고, 마실 것을 가져오셔도 괜찮아요.',
      '신발은 벗고 들어갑니다. 바닥이 따뜻하니 두꺼운 양말만 챙겨 오세요. 문은 네 시부터 열어 둡니다.',
    ],
    sections: [
      {
        component: 'greeting',
        paragraphLayout: 'letter',
      },
      {
        component: 'picture',
        title: '문을 열면',
        image: SHOWCASE_PHOTOS.onsdolRoom,
        caption:
          '대청마루를 지나 오른쪽 문. 저녁이면 방바닥에 요를 펴 두고, 창호지로 불빛만 남겨 둡니다.',
      },
      {
        component: 'calendar',
        title: '일시',
        template: 'calendarType4',
      },
      {
        component: 'countdown',
        title: '방이 데워지는 동안',
        onDayMessage: '오늘 저녁, 방을 데워 두었습니다.',
        afterMessage: '함께 앉아 주셔서 고맙습니다.',
      },
      {
        component: 'timeline',
        title: '저녁의 순서',
        items: [
          {
            time: '16:00',
            title: '도착과 수정과',
            description:
              '대청마루에서 잠깐 앉아 따뜻한 수정과 한 잔을 드세요. 신발은 문 앞에 가지런히 두시면 됩니다.',
          },
          {
            time: '16:30',
            title: '편지 낭독',
            description:
              '방바닥에 둘러앉아 한 사람씩 편지를 읽습니다. 순서는 그 자리에서 정해요.',
          },
          {
            time: '17:40',
            title: '전골과 나물',
            description:
              '국물이 끓기 시작하면 자리를 조금 옮겨 앉습니다. 그릇은 각자 하나씩 씁니다.',
          },
          {
            time: '19:00',
            title: '마당에서 사진',
            description:
              '잠깐 바깥으로 나가 한 장씩 찍고, 돌아와서 가은에게 소원 한 줄을 적어 줍니다.',
          },
          {
            time: '20:00',
            title: '약과와 유자차',
            description:
              '방을 정리하며 마지막 잔을 나눕니다. 여덟 시 반이면 문을 닫습니다.',
          },
        ],
      },
      {
        component: 'gallery',
        title: '우리가 모이던 날들',
        template: 'galleryType5',
        ratio: '4:3',
        images: [
          SHOWCASE_PHOTOS.onsdolFriends,
          SHOWCASE_PHOTOS.onsdolTable,
          SHOWCASE_PHOTOS.onsdolPot,
          SHOWCASE_PHOTOS.onsdolCourt,
        ],
      },
      {
        component: 'mealMenu',
        title: '저녁상',
        subtitle: 'Winter Table',
        style: 'bistro',
        courses: [
          {
            name: '먼저',
            dishes: [
              {
                name: '곶감과 호두',
                description: '방에 들어와 앉으면서 한 알씩 집어 드세요.',
              },
            ],
          },
          {
            name: '저녁',
            dishes: [
              {
                name: '버섯 전골',
                description: '표고와 느타리, 두부. 국물은 다시마로만 냅니다.',
              },
              {
                name: '겨울 나물 세 가지',
                description: '시래기, 무말랭이, 도라지',
              },
            ],
          },
          {
            name: '마무리',
            dishes: [
              {
                name: '약과와 수정과',
                description: '수정과는 따뜻하게 데워서 드립니다.',
              },
            ],
          },
        ],
        note: '술은 따뜻한 수정과로 대신합니다. 다른 것을 가져오셔도 괜찮아요.',
      },
      {
        component: 'dressCode',
        title: '온돌방 차림',
        colors: ['#F7EEE0', '#7A4A3C', '#2B211D'],
        guidelines: [
          '바닥에 앉으니 바지가 편합니다. 긴 치맛자락은 방석 위로 올려 앉으세요.',
          '온돌은 따뜻하지만 문을 열면 금세 식습니다. 두꺼운 양말을 하나 챙겨 오세요.',
        ],
      },
      {
        component: 'place',
        title: '오시는 곳',
        detail: '· 골목 안쪽 두 번째 대문, 문패 옆 종을 눌러 주세요',
      },
      {
        component: 'transportation',
        title: '오시는 길',
        subwayLine: '3호선',
        subwayStation: '경복궁역',
        subwayExit: '2번 출구',
        subwayWalk:
          '자하문로를 따라 서촌 골목으로 12분. 저녁에는 길이 어두우니 천천히 오세요.',
        busRoutes: '통인시장 정류장 · 1020, 7212',
        parkingHours: '골목 안에는 세울 곳이 없습니다.',
        alternativeParking: '자하문로 공영주차장 (도보 4분, 유료)',
      },
      {
        component: 'notice',
        title: '알아두실 점',
        heading: '일곱 사람, 한 방',
        message: [
          {
            label: '자리',
            body: '자리는 일곱 개입니다. 방이 넓지 않아 한 사람씩 앉고, 요는 겹쳐 펴 두었습니다.',
          },
          {
            label: '사진',
            body: '편지를 읽는 동안에는 찍지 않으셔도 좋습니다. 마당에 나가서는 얼마든지 찍어 주세요.',
          },
          {
            label: '시간',
            body: '여덟 시 반에 방을 정리합니다. 늦으실 것 같으면 미리 알려 주세요.',
          },
        ],
        preset: 'shooting',
        image: SHOWCASE_PHOTOS.onsdolPot,
      },
      {
        component: 'checklist',
        title: '오시기 전에',
        description: '하루만 빌리는 방이라 미리 여쭙습니다.',
        items: [
          {
            label: '참석 여부',
            note: '12월 17일까지 알려 주시면 자리를 잡아 두겠습니다.',
          },
          {
            label: '편지 한 장',
            note: '가은에게 전하고 싶은 말을 미리 써 오세요. 봉투와 펜은 준비해 둡니다.',
          },
          {
            label: '주차',
            note: '골목에는 세울 곳이 없습니다. 아래 오시는 길을 봐 주세요.',
          },
        ],
      },
      {
        component: 'faq',
        title: '자주 묻는 질문',
        items: [
          {
            question: '혼자 가도 어색하지 않을까요?',
            answer:
              '혼자 오시는 분이 셋입니다. 편지 순서도 그 자리에서 정하니, 앉는 자리부터 편하게 고르세요.',
          },
          {
            question: '편지는 꼭 써 와야 하나요?',
            answer:
              '꼭은 아닙니다. 다만 말로 하기 어려운 이야기가 편지에 담기더라고요. 짧아도 괜찮습니다.',
          },
          {
            question: '무엇을 가져가면 좋을까요?',
            answer:
              '편지 한 장과 두꺼운 양말이면 충분합니다. 방에서 신을 수 있는 실내화는 저희가 준비합니다.',
          },
        ],
      },
      {
        component: 'closingComment',
        message: '문 열어 두겠습니다. 조금 늦으셔도 괜찮습니다.',
      },
    ],
  },
];
