import {
  collectPosterSignals,
  getPosterColorMood,
  POSTER_RECOMMENDATION_MAX,
  POSTER_RECOMMENDATION_MIN,
  recommendPosterTemplates,
} from './recommend';

import type { InvitationTemplate } from './types';

const template = (
  overrides: Partial<InvitationTemplate> & Pick<InvitationTemplate, 'id'>
): InvitationTemplate => ({
  type: 'wedding',
  name: `표지 ${overrides.id}`,
  eyebrow: 'INVITATION',
  description: '차분한 예식 초대',
  tags: ['웨딩'],
  largePrint: false,
  colors: { background: '#FFFFFF', accent: '#999999', text: '#111111' },
  poster: { width: 375, height: 812 },
  posterImage: `/templates/thumbnails/${overrides.id}.webp`,
  posterJsonUrl: `/templates/json/${overrides.id}.v1.json`,
  fontFamilies: ['Pretendard'],
  blockTypes: ['greeting'],
  ...overrides,
});

const block = (
  component: string,
  type: string,
  props: Record<string, unknown> = {}
) => ({ id: `${component}-${type}`, component, type, props }) as never;

describe('표지 추천 신호 모으기', () => {
  it('블록이 없으면 아직 읽을 내용이 없다고 본다', () => {
    expect(collectPosterSignals({ blocks: [] })).toBeNull();
  });

  it('가장 많은 블록의 행사 유형을 고르고 공통 블록은 구성에서 뺀다', () => {
    const signals = collectPosterSignals({
      blocks: [
        block('greeting', 'wedding'),
        block('gallery', 'wedding'),
        block('place', 'wedding'),
        block('shareUrl', 'wedding'),
        block('spacer', 'wedding'),
        block('rsvp', 'etc'),
      ],
    });

    expect(signals?.eventType).toBe('wedding');
    expect(signals?.components).toEqual(['greeting', 'gallery', 'place', 'rsvp']);
  });

  it('제목·인사말 문장에서 조사를 떼고, 흔한 말은 빼고 키워드를 뽑는다', () => {
    const signals = collectPosterSignals({
      blocks: [
        block('greeting', 'wedding', {
          title: '겨울 정원에서의 결혼',
          messageHtml: '<p>우리의 하루를 <strong>정원</strong>에서 함께합니다.</p>',
        }),
      ],
    });
    const words = signals?.keywords.map(keyword => keyword.value) ?? [];

    expect(words).toContain('겨울');
    expect(words).toContain('정원');
    expect(words).toContain('정원에서의');
    expect(words).not.toContain('우리의');
    expect(words).not.toContain('하루를');
  });

  it('분위기 프리셋의 말과 제목 색을 함께 읽는다', () => {
    const signals = collectPosterSignals({
      blocks: [block('greeting', 'wedding', { title: '봄의 약속' })],
      stylePresetId: 'midnight',
      titleColor: undefined,
    });
    const words = signals?.keywords.map(keyword => keyword.value) ?? [];

    expect(words.some(word => word.includes('미드나잇'))).toBe(true);
    expect(signals?.colorMood).toBe('neutral');
  });
});

describe('색감 결', () => {
  it('색을 따뜻함·싱그러움·차가움·무채색으로 나눈다', () => {
    expect(getPosterColorMood('#A85B52')).toBe('warm');
    expect(getPosterColorMood('#C2410C')).toBe('warm');
    expect(getPosterColorMood('#3A4A3A')).toBe('fresh');
    expect(getPosterColorMood('#24465E')).toBe('cool');
    expect(getPosterColorMood('#6D28D9')).toBe('cool');
    expect(getPosterColorMood('#141414')).toBe('neutral');
    expect(getPosterColorMood('not-a-color')).toBeNull();
  });
});

describe('표지 추천 순위', () => {
  const weddingSignals = collectPosterSignals({
    blocks: [
      block('greeting', 'wedding', {
        title: '겨울 정원에서',
        messageHtml: '<p>작은 온실에서 가족과 저녁을 나눕니다.</p>',
      }),
      block('gallery', 'wedding'),
      block('place', 'wedding'),
    ],
    titleColor: '#A85B52',
  });

  const pool = [
    template({
      id: 'a-plain',
      name: '기본 청첩장',
      description: '무난한 안내',
      blockTypes: ['greeting', 'place'],
      colors: { background: '#FFFFFF', accent: '#24465E', text: '#111' },
    }),
    template({
      id: 'b-garden',
      name: '겨울 정원',
      description: '온실에서 여는 작은 결혼식',
      blockTypes: ['greeting', 'gallery', 'place'],
      colors: { background: '#F7F1E7', accent: '#A85B52', text: '#222' },
    }),
    template({
      id: 'c-terrace',
      name: '테라스 파티',
      description: '야외에서 여는 저녁 예식',
      blockTypes: ['greeting'],
      colors: { background: '#FFFFFF', accent: '#24465E', text: '#111' },
    }),
    template({
      id: 'c-other-type',
      type: 'seminar',
      name: '겨울 컨퍼런스',
      description: '온실 세미나',
      blockTypes: ['greeting', 'gallery', 'place'],
    }),
    template({
      id: 'd-firstbirthday',
      type: 'firstBirthday',
      name: '겨울 첫돌',
      blockTypes: ['greeting', 'gallery'],
    }),
  ];

  it('행사 유형이 다르면 후보에서 빼고, 내용이 맞는 표지를 앞에 둔다', () => {
    const result = recommendPosterTemplates(weddingSignals!, {
      templates: pool,
      limit: 3,
    });

    expect(result.map(item => item.template.id)).toEqual([
      'b-garden',
      'a-plain',
      'c-terrace',
    ]);
    expect(result[0].matchedKeywords).toEqual(
      expect.arrayContaining(['겨울', '정원'])
    );
    expect(result[0].reasons[0]).toContain('키워드');
  });

  it('요청한 개수를 3~5장 사이로 맞춘다', () => {
    const many = Array.from({ length: 8 }, (_, index) =>
      template({ id: `many-${index}`, blockTypes: ['greeting', 'gallery'] })
    );

    expect(
      recommendPosterTemplates(weddingSignals!, { templates: many, limit: 1 })
    ).toHaveLength(POSTER_RECOMMENDATION_MIN);
    expect(
      recommendPosterTemplates(weddingSignals!, { templates: many, limit: 99 })
    ).toHaveLength(POSTER_RECOMMENDATION_MAX);
  });

  it('근거가 약해도 같은 유형에서 최소 3장을 채운다', () => {
    const weakSignals = collectPosterSignals({
      blocks: [block('faq', 'wedding', { title: '자주 묻는 질문' })],
    });
    const result = recommendPosterTemplates(weakSignals!, {
      templates: pool,
      limit: 4,
    });

    expect(result).toHaveLength(3);
    expect(result.every(item => item.template.type === 'wedding')).toBe(true);
    expect(result.map(item => item.reasons[0])).toContain('같은 행사 유형');
  });

  it('행사 유형을 모르면 추천하지 않는다', () => {
    const signals = collectPosterSignals({
      blocks: [block('greeting', 'etc', { title: '초대합니다' })],
    });

    expect(signals).not.toBeNull();
    expect(recommendPosterTemplates(signals!)).toEqual([]);
  });

  it('카탈로그에서도 같은 유형 안에서 3~5장을 추천한다', () => {
    const result = recommendPosterTemplates(weddingSignals!, { limit: 5 });

    expect(result.length).toBeGreaterThanOrEqual(POSTER_RECOMMENDATION_MIN);
    expect(result.length).toBeLessThanOrEqual(POSTER_RECOMMENDATION_MAX);
    expect(result.every(item => item.template.type === 'wedding')).toBe(true);
    expect(new Set(result.map(item => item.template.id)).size).toBe(
      result.length
    );
    result.forEach(item => {
      expect(item.reasons.length).toBeGreaterThan(0);
      expect(item.reasons.length).toBeLessThanOrEqual(2);
    });
  });
});
