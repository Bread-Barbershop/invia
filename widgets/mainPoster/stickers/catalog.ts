export const STICKER_SHEET = '/images/poster-stickers.png';
export const STICKER_GRID_SIZE = 4;
export const STICKER_BASE_SIZE = 76;
export const STICKER_MIN_SIZE = 35;
export const STICKER_MAX_SIZE = 220;

export const STICKER_CATEGORIES = [
  '전체',
  '리본',
  '꽃·자연',
  '웨딩',
  '축하',
] as const;

type StickerCategory = (typeof STICKER_CATEGORIES)[number];

type StickerDefinition = {
  id: string;
  name: string;
  groups: readonly Exclude<StickerCategory, '전체'>[];
  keywords: string;
};

const stickerDefinitions: readonly StickerDefinition[] = [
  {
    id: 'cherry-bow',
    name: '체리 리본',
    groups: ['리본'],
    keywords: '빨강 레드 버건디 실크',
  },
  {
    id: 'pink-peony',
    name: '분홍 작약',
    groups: ['꽃·자연', '웨딩'],
    keywords: '꽃 꽃잎 핑크',
  },
  {
    id: 'pink-heart',
    name: '핑크 하트',
    groups: ['웨딩', '축하'],
    keywords: '분홍 사랑',
  },
  {
    id: 'gold-sparkles',
    name: '별빛 반짝이',
    groups: ['웨딩', '축하'],
    keywords: '별 스파클 골드 금빛',
  },
  {
    id: 'pink-bow',
    name: '분홍 리본',
    groups: ['리본'],
    keywords: '핑크 연분홍 실크',
  },
  {
    id: 'lily-of-the-valley',
    name: '은방울꽃',
    groups: ['꽃·자연', '웨딩'],
    keywords: '흰 꽃 초록 식물',
  },
  {
    id: 'sealed-letter',
    name: '봉인 편지',
    groups: ['웨딩'],
    keywords: '봉투 초대장 편지지 왁스 실링',
  },
  {
    id: 'wedding-rings',
    name: '웨딩 링',
    groups: ['웨딩'],
    keywords: '결혼 반지 골드 금색',
  },
  {
    id: 'teddy-bear',
    name: '테디베어',
    groups: ['축하'],
    keywords: '곰돌이 인형 장난감',
  },
  {
    id: 'strawberry-cake',
    name: '딸기 케이크',
    groups: ['축하'],
    keywords: '생일 초 디저트 파티',
  },
  {
    id: 'party-balloons',
    name: '파티 풍선',
    groups: ['축하'],
    keywords: '생일 축제 리본',
  },
  {
    id: 'wrapped-gift',
    name: '선물 상자',
    groups: ['축하'],
    keywords: '생일 선물 포장',
  },
  {
    id: 'blue-bow',
    name: '파란 리본',
    groups: ['리본'],
    keywords: '블루 하늘 실크',
  },
  {
    id: 'blue-hydrangea',
    name: '푸른 수국',
    groups: ['꽃·자연'],
    keywords: '파랑 블루 꽃 꽃잎',
  },
  {
    id: 'blue-butterfly',
    name: '파란 나비',
    groups: ['꽃·자연'],
    keywords: '블루 날개',
  },
  {
    id: 'sweet-cherries',
    name: '달콤한 체리',
    groups: ['꽃·자연'],
    keywords: '빨강 과일 열매 레드',
  },
];

// The sprite sheet is arranged left to right and top to bottom in this order.
export const STICKERS = stickerDefinitions.map((sticker, index) => ({
  ...sticker,
  column: index % STICKER_GRID_SIZE,
  row: Math.floor(index / STICKER_GRID_SIZE),
}));
