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
    poster: {
      filename: 'bridalShower_01',
      fontFamilies: [
        'Cormorant Garamond',
        '고운 바탕',
        '나눔 스퀘어 네오',
      ],
    },
    bgmId: 'lemonade-swing',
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
      { component: 'divider', height: 70, color: '#A2764F' },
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
        title: '잔디밭에 앉을 때',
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
      { component: 'divider', height: 48, color: '#A2764F' },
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
            question: '유모차를 가져가도 될까요?',
            answer:
              '테라스 옆에 세워 두시면 돼요. 바로 앞 잔디에는 아이와 함께 앉을 수 있게 돗자리를 펼쳐 둘게요.',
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
    poster: {
      filename: 'bridalShower_02',
      fontFamilies: [
        '나눔 스퀘어 네오',
        'Bodoni Moda',
        'Hahmlet',
        'Cormorant Garamond',
      ],
    },
    bgmId: 'slow-burn-tonight',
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
      { component: 'divider', height: 48, color: '#7C5F8F' },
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
    poster: {
      filename: 'bridalShower_03',
      fontFamilies: [
        'Italianno',
        'Hahmlet',
        'Cormorant Garamond',
        'Prata',
      ],
    },
    bgmId: 'where-the-vows-bloom',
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
      { component: 'divider', height: 62, color: '#B98C88' },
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
      { component: 'divider', height: 52, color: '#B98C88' },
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
            question: '차는 몇 시까지 마셔요?',
            answer:
              '네 시까지예요. 늦게 오시는 분은 메시지 주세요. 도착하실 때 맞춰 찻물을 새로 올릴게요.',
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
    poster: {
      filename: 'bridalShower_04',
      fontFamilies: [
        'Pretendard',
        '고운 바탕',
      ],
    },
    bgmId: 'before-the-first-light',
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
      { component: 'divider', height: 50, color: '#FA7564' },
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
        message: '{{eventDate}} 아침, 온실 문을 열어 둘게요.',
      },
    ],
  },
  {
    name: '자정까지, 샴페인',
    description:
      '한남동에서 친구 열둘이 모여 서연이의 대학 시절 사진을 꺼내 보는 밤.',
    tags: ['브라이덜 샤워', '나이트 파티', '샴페인', '친구 모임', '필름앨범'],
    palette: ['#1C0E12', '#E9BB73', '#F9EADB'],
    automaticBodyColor: true,
    eyebrow: 'SEOYEON’S BRIDAL SHOWER',
    heading: '서연이한테 들키기 전에',
    date: '2027-03-13',
    time: '19:30',
    venue: '한남동 아틀리에 스위트 · 12층',
    venueAddress: '서울 용산구 이태원로54길 12',
    venueLat: 37.5345,
    venueLng: 127.0012,
    font: '고운 바탕',
    bodyFont: '고운 바탕',
    bodyFontSize: '16px',
    sectionStyle: 'plain',
    id: 'showcase-77',
    poster: {
      filename: 'bridalShower_06',
      fontFamilies: ['Italianno', 'DM Sans', '고운 바탕'],
    },
    bgmId: 'window-seat',
    type: 'bridalShower',
    message: [
      '지난주에 서연이가 물어봤어.\n“우리 열둘이 다 나온 사진이 있긴 한가?”',
      '졸업식 사진엔 내가 없고,\n부산 갔을 땐 지혜가 찍어 줬더라.',
      '그래서 방 하나 빌리고 삼각대도 챙겼어.\n서연이 결혼 전에 드디어 한 장 찍자.',
    ],
    sections: [
      { component: 'greeting', subTitle: '', paragraphLayout: 'letter' },
      { component: 'divider', height: 70, color: '#B58A55' },
      {
        component: 'picture',
        title: '오늘의 열세 번째 멤버',
        image: SHOWCASE_PHOTOS.toastCamera,
        imageRatio: '4/3',
        caption: '대학 때 같이 쓰던 필름 카메라야.\n어제 타이머도 시험해 봤어.',
      },
      {
        component: 'calendar',
        title: '다들 몇 시쯤 와?',
        template: 'calendarType2',
      },
      {
        component: 'place',
        title: '오늘 모일 곳',
        detail:
          '12층 엘리베이터에서 내려 오른쪽 끝이야. 현관에 검정 리본을 걸어 둘게.',
      },
      {
        component: 'transportation',
        title: '한남동까지',
        subwayLine: '6호선',
        subwayStation: '한강진역',
        subwayExit: '2번 출구',
        subwayWalk:
          '이태원로를 따라 걷다가 이태원로54길로 들어와. 골목에서 전화하면 내려갈게.',
      },
      {
        component: 'dressCode',
        title: '서연이만 샴페인색',
        colors: ['#201B1C', '#58454A', '#C9A567'],
        guidelines: [
          '우리는 검정으로 맞추자. 퇴근하고 오는 사람은 입고 온 셔츠에 검정 재킷만 걸쳐도 돼.',
          '금색 귀걸이 빌릴 사람은 화장대 맨 위 칸 열어 봐.',
        ],
      },
      {
        component: 'timeline',
        title: '한 통에 서른여섯 장',
        items: [
          {
            time: '19:30',
            title: '도착하는 대로 한 장씩',
            description: '문 열어 준 사람이 다음 사람을 찍어 주기.',
          },
          { time: '20:30', title: '테이블을 붙이고 저녁 먹기' },
          {
            time: '21:30',
            title: '그때 그 사진',
            description:
              '각자 골라 온 사진을 벽에 쏠 거야. 언제 어디서 찍었는지 서연이가 맞혀 보는 시간.',
          },
          { time: '22:30', title: '초콜릿 케이크 자르기' },
          {
            time: '23:30',
            title: '필름 마지막 세 장은 단체 사진',
            description: '삼각대 앞에 열둘 다 모여서 한 장은 꼭 건지자.',
          },
        ],
      },
      { component: 'divider', height: 44, color: '#B58A55' },
      {
        component: 'gallery',
        title: '창가 쪽은 이런 느낌',
        template: 'galleryType7',
        ratio: '1:1',
        showAllPhotos: true,
        images: [
          SHOWCASE_PHOTOS.toastGlasses,
          SHOWCASE_PHOTOS.toastLipstick,
          SHOWCASE_PHOTOS.champagneCake,
          SHOWCASE_PHOTOS.toastWindow,
        ],
      },
      {
        component: 'mealMenu',
        title: '서연이가 고른 저녁',
        subtitle: 'LATE DINNER',
        style: 'bistro',
        courses: [
          { name: '첫 잔', dishes: ['샴페인과 작은 블리니'] },
          {
            name: '저녁',
            dishes: ['트러플 크림 파스타', '구운 채소와 부라타'],
          },
          { name: '디저트', dishes: ['다크 초콜릿 케이크'] },
        ],
        note: '무알코올 스파클링은 병목에 흰 끈을 묶어 둘게.',
      },
      {
        component: 'notice',
        title: '오래된 사진을 찾습니다',
        heading: '휴대폰 앨범 맨 위로 쭉 올려 봐',
        preset: 'shooting',
        image: SHOWCASE_PHOTOS.champagneTable,
        message:
          '{{eventDate-3}}까지 서연이랑 찍은 사진 한 장을 나한테만 보내 줘. 날짜는 비밀로 할 거니까 사진 위에 적힌 건 내가 가릴게.',
      },
      {
        component: 'faq',
        title: '단톡방에 올라온 질문',
        items: [
          {
            question: '졸업 앨범밖에 없는데?',
            answer: '그거면 충분해. 책을 쫙 펴고 휴대폰으로 찍어 보내 줘.',
          },
          {
            question: '막차 타려면 일찍 나가야 해.',
            answer:
              '먼저 가야 하는 시간을 알려 줘. 다 모이면 단체 사진부터 당겨 찍게.',
          },
          {
            question: '사진 올려도 돼?',
            answer:
              '우리끼리 먼저 돌려 보고, 다들 마음에 든다는 사진만 올리자.',
          },
        ],
      },
      {
        component: 'closingComment',
        message:
          '인화는 열두 장으로 할게.\n다음에 만날 때 한 장씩 나눠 갖자.\n\n은지가',
      },
    ],
  },
];
