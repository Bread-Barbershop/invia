import type { InvitationTemplate } from './types';

/**
 * 표지(템플릿)의 '분위기' 검색어.
 *
 * 갤러리·표지 선택 검색창은 "이름·분위기로 찾기"라고 안내하는데, 지금까지는
 * 이름·설명에 실제로 적힌 말만 찾아서 '모던'·'빈티지'처럼 사람이 쓰는 분위기 말로는
 * 결과가 0건이었다. 표지마다 팔레트·폰트·문구를 보고 분위기 태그를 붙이고,
 * 같은 뜻으로 쓰는 말(별칭)과 팔레트 색 이름까지 함께 찾도록 검색 인덱스에 넣는다.
 */
export const MOOD_TAG_ALIASES: Record<string, readonly string[]> = {
  모던: ['현대적', '모던한', '트렌디', '세련', '도회적', 'modern'],
  미니멀: ['미니멀한', '심플', '단순', '간결', '깔끔', '여백', 'minimal', 'simple'],
  // '클래식'은 표지 이름('클래식 모먼트')으로만 찾히도록 다른 표지에는 붙이지 않는다.
  클래식: ['클래식한', '정석', '격식', 'classic'],
  전통: ['전통적인', '한복', '한옥', '혼례', '오방색', '한지', '보자기', 'traditional'],
  빈티지: ['빈티지한', '레트로', '복고', '아날로그', '필름', '인화지', 'vintage', 'retro'],
  로맨틱: ['로맨틱한', '러블리', '설렘', '사랑', '달콤', '애정', 'romantic', 'love'],
  감성: ['감성적인', '서정', '무드', '문학', '편지', '추억', 'emotional', 'sentimental'],
  화려: ['화려한', '컬러풀', '강렬', '대담', '임팩트', '비비드', 'colorful', 'bold'],
  럭셔리: ['럭셔리한', '고급', '호화', '프리미엄', 'luxury', 'premium'],
  우아: ['우아한', '단아', '품위', '기품', 'elegant', 'graceful'],
  시크: ['시크한', '어반', '도시적', '모노크롬', 'chic', 'urban'],
  // '꽃'은 이름 검색 결과를 그대로 두어야 해서(생일 꽃 검색) 별칭에서 뺐다.
  플로럴: ['플라워', '보태니컬', 'floral'],
  내추럴: ['내추럴한', '자연', '숲', '가든', '정원', '초록', '야외', '식물', 'natural', 'garden'],
  파스텔: ['파스텔톤', '연한', '부드러운', '소프트', 'pastel'],
  다크: ['다크한', '어두운', '밤', '나이트', '미드나잇', 'dark', 'night'],
  화사: ['화사한', '밝은', '산뜻', '환한', '라이트', 'bright'],
  차분: ['차분한', '조용', '고요', '절제', '담백', '정갈', 'calm', 'quiet'],
  귀여운: ['키즈', '아기', '동화', '사랑스러운', 'cute', 'kids'],
  경쾌: ['경쾌한', '발랄', '신나는', '유쾌', '위트', 'playful', 'fun'],
  따뜻한: ['웜', '앰버', '크림', 'warm', 'cozy'],
  겨울: ['연말', '크리스마스', 'winter', 'holiday'],
  봄: ['spring'],
  여름: ['summer', '서머'],
  가을: ['autumn', 'fall'],
};

/**
 * 표지별 분위기 태그. 표지의 이름·설명·팔레트·폰트를 보고 사람이 고른 값이라
 * 같은 '웨딩'이라도 서로 다른 말로 찾힌다. (예: 어반 모노크롬 → 모던·미니멀·시크)
 */
export const TEMPLATE_MOOD_TAGS: Record<string, readonly string[]> = {
  // 웨딩 — 신문 지면처럼 오래 두는 크림·브라운
  'showcase-0': ['클래식', '빈티지', '감성', '따뜻한', '차분'],
  // 흑백 사진과 담백한 여백
  'showcase-1': ['모던', '미니멀', '시크', '차분'],
  // 맑은 하늘, 가볍고 투명한
  'showcase-2': ['화사', '감성', '미니멀', '로맨틱'],
  // 햇살과 초록의 가든 세리머니
  'showcase-3': ['내추럴', '화사', '따뜻한', '감성', '봄'],
  // 크림 종이 위의 편지
  'showcase-4': ['로맨틱', '감성', '빈티지', '따뜻한'],
  // 선명한 날짜와 여백의 에디토리얼
  'showcase-5': ['모던', '미니멀', '시크', '화사'],
  // 절제된 흑백 세리프
  'showcase-6': ['미니멀', '차분', '우아', '시크'],
  // 여름 영화 같은 초록 언덕
  'showcase-7': ['여름', '내추럴', '감성', '빈티지'],
  // 도시의 깊은 색과 앰버 포인트
  'showcase-8': ['시크', '모던', '따뜻한', '럭셔리'],
  // 산책처럼 편안한 여행
  'showcase-9': ['내추럴', '차분', '모던', '감성'],
  // 자유로운 레드 레터링
  'showcase-10': ['경쾌', '화려', '모던', '로맨틱'],
  // 짙은 숲의 고요함
  'showcase-11': ['내추럴', '차분', '감성', '우아', '가을'],
  // 산 능선과 맑은 공기
  'showcase-23': ['내추럴', '차분', '우아', '감성'],
  // 붉은 벽돌 골목의 도시 에디토리얼
  'showcase-24': ['빈티지', '따뜻한', '시크', '모던'],
  // 유리 온실의 겨울 스몰 웨딩
  'showcase-58': ['겨울', '우아', '차분', '내추럴'],
  // 서울숲 정원의 야외 예식
  'showcase-79': ['내추럴', '로맨틱', '빈티지', '차분'],
  'showcase-81': ['여름', '내추럴', '빈티지', '로맨틱'],
  'showcase-85': ['가을', '내추럴', '로맨틱', '따뜻한'],
  'showcase-86': ['봄', '미니멀', '화사', '경쾌'],
  'showcase-87': ['전통', '봄', '따뜻한', '우아'],
  'showcase-88': ['다크', '시크', '로맨틱', '빈티지'],
  'showcase-89': ['귀여운', '화사', '경쾌'],
  'showcase-90': ['다크', '빈티지', '로맨틱'],
  'showcase-91': ['파스텔', '화사', '우아'],
  'showcase-92': ['전통', '귀여운', '따뜻한'],
  'showcase-93': ['빈티지', '화려', '경쾌'],
  'showcase-94': ['플로럴', '내추럴', '로맨틱', '가을'],

  // 세미나 — 큰 질문과 선명한 인사이트
  'showcase-12': ['모던', '화려', '시크'],
  'showcase-13': ['모던', '차분', '화사'],
  'showcase-14': ['화려', '따뜻한', '경쾌', '모던'],
  'showcase-15': ['화려', '경쾌', '모던', '시크'],
  'showcase-16': ['따뜻한', '차분', '모던', '우아'],
  // 흙빛 공예 워크숍
  'showcase-37': ['내추럴', '빈티지', '따뜻한', '차분'],
  'showcase-38': ['모던', '미니멀', '시크', '차분'],
  // 도시 관찰자의 현장 수첩
  'showcase-39': ['내추럴', '차분', '빈티지', '모던'],
  // 커핑 카드
  'showcase-40': ['따뜻한', '빈티지', '감성', '차분'],
  // 긴 테이블에 마주 앉은 겨울 모임
  'showcase-59': ['겨울', '차분', '따뜻한', '감성'],
  // 작은 전시, 오프닝의 차 한 잔
  'showcase-51': ['감성', '차분', '따뜻한', '미니멀'],
  'showcase-55': ['모던', '시크', '미니멀'],
  // 한옥 갤러리의 도예 개인전
  'showcase-56': ['차분', '전통', '빈티지', '우아'],
  // 한남동 살롱, 어두운 배경
  'showcase-57': ['다크', '시크', '럭셔리', '감성'],
  'showcase-84': ['모던', '플로럴', '화려', '시크'],

  // 생일 — 잔을 부딪히는 스물일곱
  'showcase-17': ['럭셔리', '따뜻한', '모던', '경쾌'],
  // 꾸밈없는 사진 한 장
  'showcase-18': ['감성', '따뜻한', '미니멀', '빈티지'],
  // 딸기 우유빛 핑크 케이크
  'showcase-19': ['파스텔', '귀여운', '로맨틱', '화사'],
  'showcase-20': ['경쾌', '화사', '로맨틱', '화려'],
  // 코발트 레코드 재킷
  'showcase-32': ['모던', '시크', '빈티지', '화려'],
  // 레몬빛 점심 식탁
  'showcase-33': ['화사', '따뜻한', '내추럴', '경쾌', '봄'],
  // 버건디 벨벳 심야극장
  'showcase-34': ['다크', '럭셔리', '빈티지', '시크'],
  // 꽃 한 다발과 갓 구운 빵
  'showcase-35': ['플로럴', '감성', '따뜻한', '로맨틱', '봄'],
  // 솔숲 랜턴 캠핑
  'showcase-36': ['내추럴', '귀여운', '감성', '다크'],
  // 촛불과 와인의 송년 저녁
  'showcase-49': ['겨울', '따뜻한', '감성', '럭셔리'],
  // 북촌 한식당의 예순 번째 생일상
  'showcase-80': ['전통', '겨울', '따뜻한', '차분'],
  'showcase-82': ['귀여운', '빈티지', '경쾌', '파스텔'],
  // 꽃을 곁들인 편지
  'showcase-41': ['로맨틱', '감성', '전통', '따뜻한'],

  // 돌잔치 — 오려 붙인 추억
  'showcase-21': ['귀여운', '빈티지', '따뜻한', '감성'],
  'showcase-22': ['귀여운', '화사', '파스텔'],
  // 비단 조각보의 오방색
  'showcase-25': ['전통', '화려', '우아', '따뜻한'],
  // 사과 상자 라벨의 과수원 소풍
  'showcase-26': ['귀여운', '내추럴', '빈티지', '따뜻한'],
  'showcase-27': ['귀여운', '모던', '화사'],
  // 쪽빛 밤하늘의 자장가
  'showcase-28': ['파스텔', '감성', '차분', '로맨틱'],
  // 흑백 은염 인화지
  'showcase-29': ['빈티지', '감성', '미니멀', '차분'],
  'showcase-30': ['귀여운', '내추럴', '경쾌', '빈티지'],
  // 우표 테두리 항공우편
  'showcase-31': ['빈티지', '감성', '귀여운', '따뜻한'],
  // 한옥 마루의 겨울 첫돌
  'showcase-48': ['전통', '겨울', '따뜻한', '차분'],
  // 연희동 마당의 첫돌
  'showcase-78': ['내추럴', '따뜻한', '귀여운', '봄'],

  // 브라이덜샤워 — 정원 테이블의 아침
  'showcase-45': ['우아', '로맨틱', '내추럴', '따뜻한', '봄'],
  // 호텔 스위트의 밤
  'showcase-46': ['럭셔리', '시크', '경쾌', '파스텔'],
  // 흰 리본과 홍차
  'showcase-47': ['우아', '파스텔', '로맨틱', '차분'],
  // 유리 온실 브런치
  'showcase-50': ['내추럴', '화사', '따뜻한', '미니멀'],
  // 한남동 스위트룸의 샴페인 나이트
  'showcase-77': ['시크', '다크', '럭셔리', '우아'],

  // 홈파티 — 서두르지 않는 주말 점심
  'showcase-52': ['내추럴', '따뜻한', '차분', '미니멀'],
  // 조명 낮춘 방의 LP
  'showcase-53': ['감성', '따뜻한', '빈티지', '다크'],
  'showcase-54': ['미니멀', '모던', '차분', '따뜻한'],
  'showcase-83': ['따뜻한', '빈티지', '경쾌', '화려'],
};

/** 설명문에 적힌 말로 분위기를 짐작한다. 표지가 새로 늘어 태그가 없을 때 쓴다. */
const TEXT_MOOD_HINTS: { pattern: RegExp; tags: readonly string[] }[] = [
  { pattern: /모던|현대|에디토리얼/, tags: ['모던'] },
  { pattern: /미니멀|여백|단순|깔끔/, tags: ['미니멀'] },
  { pattern: /빈티지|복고|레트로|필름|신문|인화지|우표/, tags: ['빈티지'] },
  { pattern: /로맨틱|사랑|설렘|달콤|편지/, tags: ['로맨틱'] },
  { pattern: /감성|서정|추억|무드|문학/, tags: ['감성'] },
  { pattern: /화려|강렬|대담|임팩트|컬러/, tags: ['화려'] },
  { pattern: /럭셔리|고급|호텔|샴페인|벨벳/, tags: ['럭셔리'] },
  { pattern: /우아|단아|품위|기품/, tags: ['우아'] },
  { pattern: /숲|정원|가든|자연|초록|야외|언덕/, tags: ['내추럴'] },
  { pattern: /겨울|연말|송년|크리스마스|눈/, tags: ['겨울'] },
  { pattern: /여름|바다|해변|휴가/, tags: ['여름'] },
  { pattern: /봄|벚꽃|꽃시장/, tags: ['봄'] },
  { pattern: /가을|단풍|낙엽/, tags: ['가을'] },
  { pattern: /아기|첫돌|키즈|동화|장난감/, tags: ['귀여운'] },
  { pattern: /파티|축하|신나는|청음|레코드/, tags: ['경쾌'] },
  { pattern: /차분|조용|고요|절제|담백|정갈/, tags: ['차분'] },
  { pattern: /따뜻|햇살|촛불|크림/, tags: ['따뜻한'] },
];

type Hsl = { h: number; s: number; l: number };

function hexToHsl(hex: string): Hsl | null {
  const value = hex.trim().replace(/^#/, '');
  const expanded =
    value.length === 3
      ? value
          .split('')
          .map(char => char + char)
          .join('')
      : value;

  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) return null;

  const r = parseInt(expanded.slice(0, 2), 16) / 255;
  const g = parseInt(expanded.slice(2, 4), 16) / 255;
  const b = parseInt(expanded.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  const delta = max - min;

  if (delta === 0) return { h: 0, s: 0, l: lightness };

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue: number;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;

  return { h: (hue * 60 + 360) % 360, s: saturation, l: lightness };
}

/** 배경색: 대부분 크림·화이트 계열이라 '화이트/베이지/블랙' 정도만 이름을 붙인다. */
function describeBackground(hex: string): string[] {
  const hsl = hexToHsl(hex);
  if (!hsl) return [];

  const { h, s, l } = hsl;
  if (s <= 0.12) {
    if (l >= 0.92) return ['화이트'];
    if (l <= 0.18) return ['블랙'];
    return ['그레이'];
  }
  if (l >= 0.92) return h >= 20 && h < 65 ? ['화이트', '크림'] : ['화이트'];
  if (h >= 20 && h < 65 && s <= 0.55 && l >= 0.78) return ['베이지', '크림'];
  if (l <= 0.2) return ['블랙'];

  return [];
}

/** 포인트색: 표지의 인상을 정하는 색이라 사람이 쓰는 색 이름으로 바꾼다. */
function describeAccent(hex: string): string[] {
  const hsl = hexToHsl(hex);
  if (!hsl) return [];

  const { h, s, l } = hsl;
  if (s <= 0.12) return l <= 0.3 ? ['블랙'] : ['그레이'];
  if (l >= 0.85) return ['파스텔'];
  if (h >= 20 && h < 45 && l <= 0.6) return s < 0.65 ? ['브라운'] : ['오렌지'];
  if (h >= 345 || h < 15) return l >= 0.62 ? ['핑크'] : ['레드'];
  if (h >= 330) return ['핑크'];
  if (h < 45) return ['오렌지'];
  if (h < 70) return l >= 0.8 ? ['레몬'] : ['옐로'];
  if (h < 165) return ['그린'];
  if (h < 255) return ['블루'];
  if (h < 290) return ['퍼플'];
  return ['핑크'];
}

function getPaletteMoodTags(colors: InvitationTemplate['colors']): string[] {
  return Array.from(
    new Set([
      ...describeBackground(colors.background),
      ...describeAccent(colors.accent),
    ])
  );
}

/** 태그가 없는 새 표지도 팔레트와 설명으로 분위기를 짐작해 검색에서 빠지지 않게 한다. */
function deriveMoodTags(
  template: Pick<
    InvitationTemplate,
    'name' | 'description' | 'colors' | 'fontFamilies'
  >
): string[] {
  const text = `${template.name} ${template.description}`;
  const tags = new Set<string>();

  TEXT_MOOD_HINTS.forEach(({ pattern, tags: hinted }) => {
    if (pattern.test(text)) hinted.forEach(tag => tags.add(tag));
  });

  const accent = hexToHsl(template.colors.accent);
  if (accent) {
    if (accent.l <= 0.3) {
      tags.add('다크');
      tags.add('시크');
    } else if (accent.s <= 0.15) {
      tags.add('미니멀');
      tags.add('차분');
    }
  }
  if (template.fontFamilies.some(font => /serif|명조|바탕|부리/i.test(font))) {
    tags.add('우아');
  }

  return Array.from(tags);
}

/**
 * 표지 하나의 분위기 검색어(태그 + 태그의 별칭 + 팔레트 색 이름).
 * 태그는 표지별 표에 적힌 값을 쓰고, 표에 없는 새 표지는 짐작한 값을 쓴다.
 */
export function getTemplateMoodTags(
  template: Pick<
    InvitationTemplate,
    'id' | 'name' | 'description' | 'colors' | 'fontFamilies'
  >
): string[] {
  const tags = TEMPLATE_MOOD_TAGS[template.id] ?? deriveMoodTags(template);

  return Array.from(
    new Set([
      ...tags.flatMap(tag => [tag, ...(MOOD_TAG_ALIASES[tag] ?? [])]),
      ...getPaletteMoodTags(template.colors),
    ])
  );
}
