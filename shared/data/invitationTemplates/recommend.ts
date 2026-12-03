import type { EditorBlock, InvitationType } from '@/shared/types/block';
import type { BlockType } from '@/shared/types/editor';

import { SHOWCASE_CATEGORY_LABELS } from '../showcaseInvitations';
import { STYLE_PRESETS } from '../stylePresets';

import { INVITATION_TEMPLATES } from './catalog';

import type { StylePresetId } from '../stylePresets';
import type { InvitationTemplate } from './types';

/**
 * 작성 중인 초대장 내용으로 표지를 골라 주는 '표지 매칭'.
 *
 * 표지가 60종을 넘어 처음부터 훑어보기 어렵기 때문에, 지금 초대장에 들어 있는
 * 행사 유형·페이지 구성·제목/인사말 키워드·색감 톤을 읽어 어울리는 표지만
 * 앞에 세워 준다. 순수 함수라 화면 없이도 규칙을 검증할 수 있다.
 */

/** 추천에 쓰는 표지 개수 범위. */
export const POSTER_RECOMMENDATION_MIN = 3;
export const POSTER_RECOMMENDATION_MAX = 5;

const TYPE_SCORE = 50;
const COMPONENT_SCORE = 6;
const COMPONENT_SCORE_CAP = 24;
const KEYWORD_SCORE = 5;
const KEYWORD_SCORE_CAP = 20;
const COLOR_SCORE = 8;
const COLOR_SCORE_WEAK = 2;

/**
 * 구성이 겹쳐도 의미가 없는 공통 블록. 어느 초대장에나 있어 변별력이 없다.
 */
const GENERIC_COMPONENTS = new Set<string>([
  'shareUrl',
  'spacer',
  'divider',
  'bgm',
  'visualEffects',
]);

/** 제목·인사말처럼 사람이 쓴 문장이 담기는 블록 속성. */
const TEXT_PROP_KEYS = new Set<string>([
  'title',
  'subTitle',
  'message',
  'messageHtml',
  'description',
  'caption',
  'heading',
  'headline',
  'story',
  'greeting',
  'question',
  'answer',
  'note',
  'contents',
  'body',
  'text',
]);

/**
 * 어느 초대장에나 나오는 말. 키워드로 세면 모든 표지가 비슷하게 걸린다.
 */
const STOPWORDS = new Set<string>([
  '그리고',
  '그래서',
  '하지만',
  '그러나',
  '저희',
  '우리',
  '여러분',
  '당신',
  '모두',
  '함께',
  '오늘',
  '내일',
  '그날',
  '이번',
  '하루',
  '시간',
  '장소',
  '사람',
  '마음',
  '정말',
  '너무',
  '많이',
  '다시',
  '이제',
  '때문',
  '일시',
  '식순',
  '메뉴',
  '소개',
  '여부',
  '오시',
  '축하',
  '감사',
  '인사말',
  '모시는',
  '글',
  '있습니다',
  '합니다',
  '입니다',
  '모십니다',
  '초대',
  '초대장',
  '초대합니다',
  '안내',
  '페이지',
  '사진',
  '문구',
  '편집',
  '가능',
  '소식',
  '내용',
  '예식',
]);

export type PosterColorMood = 'warm' | 'fresh' | 'cool' | 'neutral';

/**
 * 제목·인사말에서 뽑은 말.
 * `value`는 화면에 보여 줄 원래 꼴이고, `stem`은 조사를 떼어 낸 매칭용 꼴이다.
 */
export type PosterKeyword = {
  value: string;
  stem: string;
};

export type PosterRecommendationSignals = {
  /** 블록에 기록된 행사 유형. 아직 비어 있으면 null. */
  eventType: InvitationType | null;
  /** 지금 초대장에 들어 있는 블록 종류. */
  components: BlockType[];
  /** 제목·인사말·분위기 프리셋에서 뽑은 말. */
  keywords: PosterKeyword[];
  /** 제목 색(없으면 프리셋 제목 색)의 색감. */
  colorMood: PosterColorMood | null;
};

export type PosterRecommendation = {
  template: InvitationTemplate;
  score: number;
  /** 카드에 보여 줄 짧은 근거. 최대 두 개. */
  reasons: string[];
  matchedKeywords: string[];
  sharedComponents: number;
};

export type PosterSignalInput = {
  blocks: readonly EditorBlock[];
  stylePresetId?: StylePresetId | null;
  titleColor?: string | null;
};

const stripHtml = (value: string) =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

/** '우리의'·'하루를'처럼 붙은 조사를 떼어 같은 말끼리 만나게 한다. */
const KOREAN_PARTICLES = [
  '으로서',
  '으로써',
  '에서는',
  '에게서',
  '이라고',
  '에서',
  '에게',
  '으로',
  '까지',
  '부터',
  '보다',
  '처럼',
  '이나',
  '라도',
  '만큼',
  '조차',
  '마저',
  '라고',
  '의',
  '를',
  '을',
  '이',
  '가',
  '은',
  '는',
  '와',
  '과',
  '로',
  '도',
  '만',
  '랑',
  '께',
] as const;

const stripParticle = (token: string): PosterKeyword => {
  for (const particle of KOREAN_PARTICLES) {
    if (token.length - particle.length >= 2 && token.endsWith(particle)) {
      return { value: token, stem: token.slice(0, -particle.length) };
    }
  }
  return { value: token, stem: token };
};

const tokenize = (value: string): PosterKeyword[] =>
  stripHtml(value)
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .map(stripParticle)
    .filter(
      keyword =>
        !STOPWORDS.has(keyword.value) &&
        !STOPWORDS.has(keyword.stem) &&
        !/^\d+$/.test(keyword.value)
    );

/** `#rrggbb`/`#rgb`을 [r, g, b]로. 색이 아니면 null. */
const parseHexColor = (value: string): [number, number, number] | null => {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  const hex =
    match[1].length === 3
      ? match[1]
          .split('')
          .map(char => char + char)
          .join('')
      : match[1];
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
};

/**
 * 색을 네 가지 큰 결로 나눈다.
 * - warm: 빨강·주황·노랑 (따뜻한 종이, 로즈, 골드)
 * - fresh: 초록 (가든·숲)
 * - cool: 파랑·보라 (블루, 미드나잇, 플럼)
 * - neutral: 회색·검정·흰색처럼 색기 없는 톤
 */
export function getPosterColorMood(color: string): PosterColorMood | null {
  const rgb = parseHexColor(color);
  if (!rgb) return null;
  const [r, g, b] = rgb.map(channel => channel / 255) as [
    number,
    number,
    number,
  ];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  // 어두운 초록(#3A4A3A)처럼 밝기가 낮아도 색기 있으면 살린다.
  const saturation = max === 0 ? 0 : (max - min) / max;

  if (saturation < 0.18) return 'neutral';

  let hue: number;
  if (max === r) hue = ((g - b) / (max - min)) % 6;
  else if (max === g) hue = (b - r) / (max - min) + 2;
  else hue = (r - g) / (max - min) + 4;
  hue = (hue * 60 + 360) % 360;

  if (hue < 60 || hue >= 320) return 'warm';
  if (hue < 160) return 'fresh';
  return 'cool';
}

/**
 * 작성 중인 초대장에서 추천 신호를 모은다.
 * 블록이 하나도 없으면 아직 읽을 내용이 없다고 보고 null을 돌려준다.
 */
export function collectPosterSignals({
  blocks,
  stylePresetId,
  titleColor,
}: PosterSignalInput): PosterRecommendationSignals | null {
  if (blocks.length === 0) return null;

  const typeCounts = new Map<InvitationType, number>();
  const components: BlockType[] = [];
  const keywordByStem = new Map<string, PosterKeyword>();

  const addKeywords = (value: string) => {
    tokenize(value).forEach(keyword => {
      if (keyword.value.length < 2) return;
      const prev = keywordByStem.get(keyword.stem);
      // 같은 줄기면 더 긴 원래 꼴을 남긴다. ('나누는' > '나누')
      if (!prev || keyword.value.length > prev.value.length) {
        keywordByStem.set(keyword.stem, keyword);
      }
    });
  };

  blocks.forEach(block => {
    if (block.type && block.type !== 'etc') {
      typeCounts.set(block.type, (typeCounts.get(block.type) ?? 0) + 1);
    }
    if (!GENERIC_COMPONENTS.has(block.component)) {
      components.push(block.component);
    }
    const props = block.props as Record<string, unknown> | undefined;
    if (!props) return;
    Object.entries(props).forEach(([key, value]) => {
      if (!TEXT_PROP_KEYS.has(key) || typeof value !== 'string') return;
      addKeywords(value);
    });
  });

  let eventType: InvitationType | null = null;
  let bestCount = 0;
  typeCounts.forEach((count, type) => {
    if (count > bestCount) {
      bestCount = count;
      eventType = type;
    }
  });

  const preset = stylePresetId
    ? STYLE_PRESETS.find(item => item.id === stylePresetId)
    : undefined;
  if (preset) {
    addKeywords(`${preset.label} ${preset.description}`);
  }

  const accent = titleColor || preset?.titleData.color || null;

  return {
    eventType,
    components: Array.from(new Set(components)),
    keywords: Array.from(keywordByStem.values()).slice(0, 400),
    colorMood: accent ? getPosterColorMood(accent) : null,
  };
}

/**
 * 모든 표지에 붙는 꼬리표. 키워드로 세면 어느 표지나 걸린다.
 */
const GENERIC_TAGS = new Set<string>([
  ...Object.values(SHOWCASE_CATEGORY_LABELS),
  '큰 글씨',
  '사진·문구 편집 가능',
]);

/** 표지 카드의 이름·표지 문구·설명·검색어·태그에 담긴 말. */
const getTemplateKeywordSources = (template: InvitationTemplate) => [
  { value: template.name, weight: 3 },
  { value: template.description, weight: 2 },
  ...(template.searchKeywords ?? []).map(value => ({ value, weight: 2 })),
  ...template.tags
    .filter(tag => !GENERIC_TAGS.has(tag))
    .map(value => ({ value, weight: 2 })),
  { value: template.eyebrow, weight: 1 },
].map(source => ({ ...source, value: source.value.toLocaleLowerCase() }));

const getKeywordHit = (
  sources: { value: string; weight: number }[],
  keyword: PosterKeyword
): { weight: number; label: string } => {
  let best = { weight: 0, label: keyword.stem };
  for (const source of sources) {
    if (!source.value.includes(keyword.stem)) continue;
    // 표지 글에 실제로 적힌 꼴을 보여 준다. ('정원에서' → '정원')
    const label = source.value.includes(keyword.value)
      ? keyword.value
      : keyword.stem;
    if (
      source.weight > best.weight ||
      (source.weight === best.weight && label.length > best.label.length)
    ) {
      best = { weight: source.weight, label };
    }
  }
  return best;
};

const getMatchedReasons = ({
  matchedKeywords,
  sharedComponents,
  colorScore,
  eventType,
}: {
  matchedKeywords: string[];
  sharedComponents: number;
  colorScore: number;
  eventType: InvitationType | null;
}): string[] => {
  const reasons: string[] = [];
  if (matchedKeywords.length > 0) {
    reasons.push(
      `키워드 ‘${matchedKeywords.slice(0, 2).join('’·‘')}’`
    );
  }
  if (sharedComponents > 0) {
    reasons.push(`구성 ${sharedComponents}개 일치`);
  }
  if (colorScore >= COLOR_SCORE) {
    reasons.push('색감 톤 일치');
  }
  if (reasons.length === 0) {
    reasons.push(eventType ? '같은 행사 유형' : '무난한 표지');
  }
  return reasons.slice(0, 2);
};

/**
 * 신호와 표지 목록으로 추천 순위를 만든다.
 *
 * - 행사 유형이 정해져 있으면 그 유형의 표지만 후보로 둔다.
 *   (본문 구성이 유형마다 달라 다른 유형 표지는 어울리지 않는다)
 * - 구성이 많이 겹치고, 제목·인사말 키워드가 표지 문구와 맞고,
 *   색감 결이 같을수록 앞에 선다.
 * - 근거가 약해도 최소 3장은 채워, 처음 보는 사용자도 비교할 수 있게 한다.
 */
export function recommendPosterTemplates(
  signals: PosterRecommendationSignals,
  {
    templates = INVITATION_TEMPLATES,
    limit = 4,
  }: { templates?: InvitationTemplate[]; limit?: number } = {}
): PosterRecommendation[] {
  const safeLimit = Math.min(
    POSTER_RECOMMENDATION_MAX,
    Math.max(POSTER_RECOMMENDATION_MIN, Math.round(limit))
  );
  // 행사 유형을 모르면 어떤 표지가 어울리는지 말할 근거가 없다.
  if (!signals.eventType) return [];

  const candidates = templates.filter(
    template => template.type === signals.eventType
  );
  if (candidates.length === 0) return [];

  const componentSet = new Set<string>(signals.components);

  const scored = candidates.map((template, index) => {
    const keywordSources = getTemplateKeywordSources(template);
    const matchedKeywords = signals.keywords
      .map(keyword => getKeywordHit(keywordSources, keyword))
      .filter(hit => hit.weight > 0)
      .sort(
        (a, b) =>
          b.weight - a.weight ||
          b.label.length - a.label.length ||
          a.label.localeCompare(b.label)
      )
      .map(hit => hit.label)
      .slice(0, 3);
    const sharedComponents = template.blockTypes.filter(component =>
      componentSet.has(component)
    ).length;

    const templateMood = getPosterColorMood(template.colors.accent);
    let colorScore = 0;
    if (signals.colorMood && templateMood) {
      if (signals.colorMood === templateMood) colorScore = COLOR_SCORE;
      else if (
        signals.colorMood !== 'neutral' &&
        templateMood !== 'neutral'
      ) {
        colorScore = COLOR_SCORE_WEAK;
      }
    }

    const score =
      TYPE_SCORE +
      Math.min(COMPONENT_SCORE_CAP, sharedComponents * COMPONENT_SCORE) +
      Math.min(KEYWORD_SCORE_CAP, matchedKeywords.length * KEYWORD_SCORE) +
      colorScore;

    return {
      template,
      score,
      matchedKeywords,
      sharedComponents,
      colorScore,
      index,
    };
  });

  const ranked = scored
    .filter(item => item.score > TYPE_SCORE)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, safeLimit);

  // 근거가 약한 표지뿐이면 같은 유형에서 순서대로 채워 최소 3장을 보여 준다.
  if (ranked.length < Math.min(POSTER_RECOMMENDATION_MIN, candidates.length)) {
    const chosen = new Set(ranked.map(item => item.template.id));
    for (const item of scored) {
      if (ranked.length >= Math.min(POSTER_RECOMMENDATION_MIN, candidates.length))
        break;
      if (chosen.has(item.template.id)) continue;
      chosen.add(item.template.id);
      ranked.push(item);
    }
  }

  return ranked.map(item => ({
    template: item.template,
    score: item.score,
    sharedComponents: item.sharedComponents,
    matchedKeywords: item.matchedKeywords,
    reasons: getMatchedReasons({
      matchedKeywords: item.matchedKeywords,
      sharedComponents: item.sharedComponents,
      colorScore: item.colorScore,
      eventType: signals.eventType,
    }),
  }));
}
