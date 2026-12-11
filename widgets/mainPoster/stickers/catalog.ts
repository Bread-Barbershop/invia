export const STICKER_GRID_SIZE = 4;
export const STICKER_BASE_SIZE = 76;
export const STICKER_MIN_SIZE = 35;
export const STICKER_MAX_SIZE = 220;

// Every sheet is a 4x4 sprite grid, read left to right and top to bottom.
export const STICKER_SHEETS = {
  classic: '/images/poster-stickers.png',
  romance: '/images/poster-stickers-a.png',
  celebration: '/images/poster-stickers-b.png',
  watercolor: '/images/poster-stickers-c.png',
  deep: '/images/poster-stickers-d.png',
} as const;

export type StickerSheetId = keyof typeof STICKER_SHEETS;

// The original single sheet, kept for callers that still reference it.
export const STICKER_SHEET = STICKER_SHEETS.classic;

export const STICKER_CATEGORIES = [
  '전체',
  '수채화',
  '딥 포인트',
  '파스텔·소프트',
  '골드·빈티지',
  '비비드',
] as const;

type StickerCategory = (typeof STICKER_CATEGORIES)[number];
type StickerGroup = Exclude<StickerCategory, '전체'>;

type StickerSeed = {
  id: string;
  name: string;
  groups: readonly StickerGroup[];
  keywords: string;
};

function sheetStickers(
  sheet: StickerSheetId,
  seeds: readonly StickerSeed[]
): readonly (StickerSeed & {
  sheet: StickerSheetId;
  imageUrl: string;
  column: number;
  row: number;
})[] {
  return seeds.map((sticker, index) => ({
    ...sticker,
    sheet,
    imageUrl: STICKER_SHEETS[sheet],
    column: index % STICKER_GRID_SIZE,
    row: Math.floor(index / STICKER_GRID_SIZE),
  }));
}

// PR #709 스티커 16종. id와 시트 안 위치는 그대로 유지한다.
const classicStickers = sheetStickers('classic', [
  {
    id: 'cherry-bow',
    name: '체리 리본',
    groups: ['딥 포인트', '비비드'],
    keywords: '빨강 레드 버건디 실크 리본',
  },
  {
    id: 'pink-peony',
    name: '분홍 작약',
    groups: ['파스텔·소프트', '수채화'],
    keywords: '꽃 꽃잎 핑크 작약',
  },
  {
    id: 'pink-heart',
    name: '핑크 하트',
    groups: ['파스텔·소프트', '수채화'],
    keywords: '분홍 사랑 하트',
  },
  {
    id: 'gold-sparkles',
    name: '별빛 반짝이',
    groups: ['골드·빈티지'],
    keywords: '별 스파클 골드 금빛 반짝이',
  },
  {
    id: 'pink-bow',
    name: '분홍 리본',
    groups: ['파스텔·소프트'],
    keywords: '핑크 연분홍 실크 리본',
  },
  {
    id: 'lily-of-the-valley',
    name: '은방울꽃',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '흰 꽃 초록 식물 은방울',
  },
  {
    id: 'sealed-letter',
    name: '봉인 편지',
    groups: ['골드·빈티지', '파스텔·소프트'],
    keywords: '봉투 초대장 편지지 왁스 실링',
  },
  {
    id: 'wedding-rings',
    name: '웨딩 링',
    groups: ['골드·빈티지'],
    keywords: '결혼 반지 골드 금색 웨딩',
  },
  {
    id: 'teddy-bear',
    name: '테디베어',
    groups: ['파스텔·소프트'],
    keywords: '곰돌이 인형 장난감',
  },
  {
    id: 'strawberry-cake',
    name: '딸기 케이크',
    groups: ['파스텔·소프트', '비비드'],
    keywords: '생일 초 디저트 파티 케이크 딸기',
  },
  {
    id: 'party-balloons',
    name: '파티 풍선',
    groups: ['파스텔·소프트'],
    keywords: '생일 축제 리본 풍선',
  },
  {
    id: 'wrapped-gift',
    name: '선물 상자',
    groups: ['파스텔·소프트', '딥 포인트'],
    keywords: '생일 선물 포장 상자',
  },
  {
    id: 'blue-bow',
    name: '파란 리본',
    groups: ['파스텔·소프트', '수채화'],
    keywords: '블루 하늘 실크 리본',
  },
  {
    id: 'blue-hydrangea',
    name: '푸른 수국',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '파랑 블루 꽃 꽃잎 수국',
  },
  {
    id: 'blue-butterfly',
    name: '파란 나비',
    groups: ['수채화', '비비드'],
    keywords: '블루 날개 나비',
  },
  {
    id: 'sweet-cherries',
    name: '달콤한 체리',
    groups: ['비비드', '딥 포인트'],
    keywords: '빨강 과일 열매 레드 체리',
  },
]);

// 웨딩·로맨스·플라워 16종.
const romanceStickers = sheetStickers('romance', [
  {
    id: 'ivory-ribbon',
    name: '아이보리 리본',
    groups: ['파스텔·소프트'],
    keywords: '아이보리 크림 베이지 실크 리본',
  },
  {
    id: 'champagne-toast',
    name: '샴페인 건배',
    groups: ['골드·빈티지'],
    keywords: '샴페인 잔 건배 축하 금빛 웨딩',
  },
  {
    id: 'white-tulips',
    name: '화이트 튤립',
    groups: ['파스텔·소프트', '수채화'],
    keywords: '흰 꽃 튤립 부케 웨딩',
  },
  {
    id: 'lavender-bouquet',
    name: '라벤더 부케',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '라벤더 보라 꽃 부케 향기',
  },
  {
    id: 'pearl-necklace',
    name: '진주 목걸이',
    groups: ['골드·빈티지', '파스텔·소프트'],
    keywords: '진주 목걸이 펄 클래식 웨딩',
  },
  {
    id: 'vintage-key',
    name: '빈티지 열쇠',
    groups: ['골드·빈티지'],
    keywords: '열쇠 앤틱 골드 금빛 빈티지',
  },
  {
    id: 'eucalyptus-sprig',
    name: '유칼립투스',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '유칼립투스 초록 잎 그린 식물',
  },
  {
    id: 'peace-dove',
    name: '평화의 비둘기',
    groups: ['파스텔·소프트', '수채화'],
    keywords: '비둘기 새 흰 평화 웨딩',
  },
  {
    id: 'pocket-watch',
    name: '회중시계',
    groups: ['골드·빈티지'],
    keywords: '회중시계 시계 금빛 앤틱 빈티지',
  },
  {
    id: 'wedding-cake',
    name: '웨딩 케이크',
    groups: ['파스텔·소프트'],
    keywords: '웨딩 케이크 2단 디저트 결혼식',
  },
  {
    id: 'garden-rose',
    name: '가든 로즈',
    groups: ['딥 포인트', '비비드'],
    keywords: '장미 붉은 꽃 로즈 레드',
  },
  {
    id: 'lucky-clover',
    name: '네잎클로버',
    groups: ['수채화', '비비드'],
    keywords: '클로버 네잎 행운 초록',
  },
  {
    id: 'golden-moon',
    name: '골드 초승달',
    groups: ['골드·빈티지'],
    keywords: '초승달 달 별 골드 금빛 밤',
  },
  {
    id: 'quill-pen',
    name: '깃펜',
    groups: ['골드·빈티지'],
    keywords: '깃펜 깃털 펜 앤틱 편지',
  },
  {
    id: 'daisy-bunch',
    name: '데이지',
    groups: ['파스텔·소프트', '수채화'],
    keywords: '데이지 흰 꽃 노란 꽃잎',
  },
  {
    id: 'powder-blue-bow',
    name: '파스텔 블루 리본',
    groups: ['파스텔·소프트', '수채화'],
    keywords: '하늘색 파랑 블루 리본 파스텔',
  },
]);

// 돌잔치·생일·집들이·시즌 16종.
const celebrationStickers = sheetStickers('celebration', [
  {
    id: 'bunny-doll',
    name: '토끼 인형',
    groups: ['파스텔·소프트'],
    keywords: '토끼 인형 돌잔치 아기 베이지',
  },
  {
    id: 'baby-booties',
    name: '아기 니트 신발',
    groups: ['파스텔·소프트'],
    keywords: '아기 신발 니트 돌잔치 크림',
  },
  {
    id: 'party-hat',
    name: '고깔모자',
    groups: ['파스텔·소프트', '비비드'],
    keywords: '고깔모자 생일 파티 축하',
  },
  {
    id: 'confetti-popper',
    name: '폭죽',
    groups: ['비비드', '골드·빈티지'],
    keywords: '폭죽 컨페티 파티 축하',
  },
  {
    id: 'cherry-cupcake',
    name: '체리 컵케이크',
    groups: ['파스텔·소프트', '비비드'],
    keywords: '컵케이크 체리 생일 디저트',
  },
  {
    id: 'wine-bottle',
    name: '와인과 잔',
    groups: ['딥 포인트'],
    keywords: '와인 병 잔 레드 집들이',
  },
  {
    id: 'rose-teacup',
    name: '장미 찻잔',
    groups: ['골드·빈티지', '파스텔·소프트'],
    keywords: '찻잔 티컵 장미 꽃 금테 앤틱',
  },
  {
    id: 'potted-plant',
    name: '화분',
    groups: ['비비드'],
    keywords: '화분 식물 초록 그린 집들이',
  },
  {
    id: 'film-camera',
    name: '필름 카메라',
    groups: ['골드·빈티지'],
    keywords: '필름 카메라 사진 빈티지 레트로',
  },
  {
    id: 'golden-notes',
    name: '금빛 음표',
    groups: ['골드·빈티지'],
    keywords: '음표 음악 노래 금빛 골드',
  },
  {
    id: 'royal-crown',
    name: '왕관',
    groups: ['골드·빈티지'],
    keywords: '왕관 크라운 금빛 생일 공주',
  },
  {
    id: 'rainbow-arc',
    name: '무지개',
    groups: ['파스텔·소프트', '비비드'],
    keywords: '무지개 레인보우 색깔',
  },
  {
    id: 'snowflake',
    name: '눈송이',
    groups: ['파스텔·소프트', '수채화'],
    keywords: '눈송이 눈 겨울 크리스마스 하늘색',
  },
  {
    id: 'christmas-wreath',
    name: '크리스마스 리스',
    groups: ['비비드', '딥 포인트'],
    keywords: '리스 크리스마스 겨울 초록 리본',
  },
  {
    id: 'macaron-stack',
    name: '마카롱',
    groups: ['파스텔·소프트'],
    keywords: '마카롱 디저트 핑크 민트 파스텔',
  },
  {
    id: 'flower-basket',
    name: '꽃바구니',
    groups: ['파스텔·소프트', '수채화'],
    keywords: '꽃바구니 꽃 봄 바구니',
  },
]);

// 맑은 수채화 16종.
const watercolorStickers = sheetStickers('watercolor', [
  {
    id: 'watercolor-heart',
    name: '수채화 로즈 하트',
    groups: ['수채화', '비비드'],
    keywords: '수채화 하트 로즈 핑크 물감',
  },
  {
    id: 'sunny-sparkles',
    name: '노란 반짝이',
    groups: ['수채화', '골드·빈티지'],
    keywords: '반짝이 별 노랑 옐로우 스파클',
  },
  {
    id: 'blossom-branch',
    name: '벚꽃 가지',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '벚꽃 봄 꽃가지 핑크',
  },
  {
    id: 'watercolor-butterfly',
    name: '하늘빛 나비',
    groups: ['수채화'],
    keywords: '나비 하늘색 파랑 블루 수채',
  },
  {
    id: 'olive-branch',
    name: '올리브 가지',
    groups: ['수채화'],
    keywords: '올리브 가지 초록 그린 잎',
  },
  {
    id: 'lavender-stems',
    name: '라벤더 스템',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '라벤더 보라 꽃 스템',
  },
  {
    id: 'peach-peony',
    name: '피치 작약',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '작약 피치 복숭아 꽃 살구색',
  },
  {
    id: 'coral-bow',
    name: '코랄 리본',
    groups: ['수채화', '비비드'],
    keywords: '코랄 리본 주황 산호색',
  },
  {
    id: 'blue-moon',
    name: '하늘색 달과 별',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '달 별 하늘색 밤하늘 초승달',
  },
  {
    id: 'pastel-rainbow',
    name: '파스텔 무지개',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '무지개 레인보우 파스텔 색깔',
  },
  {
    id: 'eucalyptus-leaves',
    name: '유칼립투스 가지',
    groups: ['수채화'],
    keywords: '유칼립투스 초록 잎 그린 가지',
  },
  {
    id: 'pink-tulips',
    name: '핑크 튤립',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '튤립 핑크 분홍 꽃',
  },
  {
    id: 'golden-feather',
    name: '황금빛 깃털',
    groups: ['수채화', '골드·빈티지'],
    keywords: '깃털 황금 금빛 페더',
  },
  {
    id: 'watercolor-clover',
    name: '수채 클로버',
    groups: ['수채화', '비비드'],
    keywords: '클로버 네잎 초록 행운',
  },
  {
    id: 'paint-swatch',
    name: '수채화 붓터치',
    groups: ['수채화'],
    keywords: '붓터치 물감 번짐 핑크 스와치',
  },
  {
    id: 'lilac-cloud',
    name: '연보라 구름',
    groups: ['수채화', '파스텔·소프트'],
    keywords: '구름 연보라 라일락 하늘',
  },
]);

// 짙은 포인트 16종.
const deepStickers = sheetStickers('deep', [
  {
    id: 'burgundy-heart',
    name: '딥 버건디 하트',
    groups: ['딥 포인트'],
    keywords: '버건디 하트 와인색 짙은 빨강',
  },
  {
    id: 'antique-sparkles',
    name: '앤틱 골드 반짝이',
    groups: ['골드·빈티지', '딥 포인트'],
    keywords: '반짝이 별 골드 금빛 앤틱 스파클',
  },
  {
    id: 'navy-star',
    name: '딥 네이비 별',
    groups: ['딥 포인트'],
    keywords: '별 네이비 남색 짙은 파랑',
  },
  {
    id: 'wine-hearts',
    name: '와인 쌍하트',
    groups: ['딥 포인트'],
    keywords: '하트 두개 와인색 사랑',
  },
  {
    id: 'velvet-bow',
    name: '벨벳 버건디 리본',
    groups: ['딥 포인트'],
    keywords: '벨벳 리본 버건디 와인색',
  },
  {
    id: 'wax-seal-heart',
    name: '왁스실 하트',
    groups: ['딥 포인트'],
    keywords: '왁스 실링 봉인 하트 버건디',
  },
  {
    id: 'emerald-heart',
    name: '에메랄드 하트',
    groups: ['딥 포인트'],
    keywords: '하트 에메랄드 초록 짙은 그린',
  },
  {
    id: 'midnight-moon',
    name: '딥 골드 달과 별',
    groups: ['골드·빈티지', '딥 포인트'],
    keywords: '달 별 골드 금빛 초승달 밤',
  },
  {
    id: 'camellia',
    name: '동백꽃',
    groups: ['딥 포인트', '비비드'],
    keywords: '동백 꽃 붉은 겨울',
  },
  {
    id: 'cobalt-butterfly',
    name: '코발트 나비',
    groups: ['비비드', '딥 포인트'],
    keywords: '나비 코발트 파랑 블루 진한',
  },
  {
    id: 'laurel-branch',
    name: '다크 그린 월계수',
    groups: ['딥 포인트'],
    keywords: '월계수 잎 초록 다크 그린 가지',
  },
  {
    id: 'purple-pansy',
    name: '딥 퍼플 팬지',
    groups: ['딥 포인트'],
    keywords: '팬지 보라 퍼플 꽃',
  },
  {
    id: 'ink-sparkles',
    name: '블랙 잉크 반짝이',
    groups: ['딥 포인트'],
    keywords: '반짝이 별 블랙 검정 잉크 스파클',
  },
  {
    id: 'ruby-cherries',
    name: '루비 체리',
    groups: ['딥 포인트', '비비드'],
    keywords: '체리 루비 빨강 과일 열매',
  },
  {
    id: 'cocoa-bear',
    name: '다크 브라운 곰돌이',
    groups: ['딥 포인트'],
    keywords: '곰돌이 인형 갈색 브라운 다크',
  },
  {
    id: 'wine-confetti',
    name: '버건디&골드 컨페티',
    groups: ['딥 포인트', '골드·빈티지'],
    keywords: '컨페티 파티 축하 버건디 골드',
  },
]);

export const STICKERS = [
  ...classicStickers,
  ...romanceStickers,
  ...celebrationStickers,
  ...watercolorStickers,
  ...deepStickers,
];
