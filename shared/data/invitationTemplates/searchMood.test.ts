import { INVITATION_TEMPLATES, getInvitationTemplates } from './catalog';
import { getTemplateMoodTags } from './moodTags';
import { filterInvitationTemplates } from './search';

const names = (query: string, type = 'all') =>
  filterInvitationTemplates(getInvitationTemplates(type), query).map(
    template => template.name
  );

describe('분위기로 찾기', () => {
  // 검색창이 "이름·분위기로 찾기"라고 안내하므로, 사람이 쓰는 분위기 말로 결과가 나와야 한다.
  it.each([
    '모던',
    '미니멀',
    '빈티지',
    '로맨틱',
    '감성',
    '화려',
    '럭셔리',
    '우아',
    '시크',
    '내추럴',
    '플로럴',
    '파스텔',
    '다크',
    '화사',
    '차분',
    '귀여운',
    '경쾌',
    '따뜻한',
    '전통',
    '겨울',
    '봄',
  ])('‘%s’로 검색하면 표지가 나온다', keyword => {
    const results = filterInvitationTemplates(INVITATION_TEMPLATES, keyword);

    // 그 분위기 태그가 붙은 표지는 빠짐없이 결과에 들어와야 한다.
    const tagged = INVITATION_TEMPLATES.filter(template =>
      getTemplateMoodTags(template).includes(keyword)
    ).map(template => template.id);

    expect(tagged.length).toBeGreaterThan(0);
    expect(results.map(template => template.id)).toEqual(
      expect.arrayContaining(tagged)
    );
  });

  it('이름에 없는 분위기 말로도 그 분위기의 표지를 찾는다', () => {
    const 모던 = names('모던');

    expect(모던).toContain('어반 모노크롬');
    expect(모던).toContain('오거스트 에디토리얼');
    expect(모던).not.toContain('핑크 케이크 클럽');
  });

  it('형용사형으로 써도 같은 표지를 찾는다', () => {
    expect(names('화려한')).toEqual(names('화려'));
    expect(names('감성적인')).toEqual(names('감성'));
    expect(names('우아한')).toEqual(names('우아'));
    expect(names('차분한')).toEqual(names('차분'));
  });

  it('같은 뜻의 다른 말로도 같은 표지를 찾는다', () => {
    expect(names('레트로')).toEqual(names('빈티지'));
    expect(names('심플')).toEqual(names('미니멀'));
    expect(names('가든')).toEqual(names('내추럴'));
    expect(names('modern')).toEqual(names('모던'));
  });

  it('분류와 분위기를 함께 쓰면 그 분류 안에서만 찾는다', () => {
    const 생일 = filterInvitationTemplates(
      getInvitationTemplates('birthday'),
      '귀여운'
    );

    expect(생일.length).toBeGreaterThan(0);
    expect(생일.every(template => template.type === 'birthday')).toBe(true);
    expect(생일.map(template => template.name)).toContain('핑크 케이크 클럽');
  });

  it('팔레트 색 이름으로도 찾는다', () => {
    expect(names('핑크')).toContain('핑크 케이크 클럽');
    expect(names('블루')).toContain('블루 스카이');
    expect(names('그린')).toContain('선라이트 가든');
  });

  it('태그 표에 없는 새 표지도 설명과 팔레트로 분위기를 짐작한다', () => {
    const 태그 = getTemplateMoodTags({
      id: 'showcase-999',
      name: '송년의 밤',
      description: '촛불과 크리스마스 장식으로 꾸민 연말 모임',
      colors: {
        background: '#241C18',
        accent: '#C08552',
        text: '#F2E4D2',
      },
      fontFamilies: ['Hahmlet'],
    });

    expect(태그).toEqual(expect.arrayContaining(['겨울', '따뜻한']));
    expect(태그).not.toContain('클래식');
  });

  // 기존 검색 규칙은 그대로 지킨다.
  it('기존 이름 검색 결과를 바꾸지 않는다', () => {
    const 꽃 = filterInvitationTemplates(INVITATION_TEMPLATES, '꽃');
    expect(꽃.length).toBeGreaterThan(0);
    expect(꽃.every(template => template.name.includes('꽃'))).toBe(true);

    expect(names('클래식')).toEqual(['클래식 모먼트']);

    const 집들이 = names('집들이', 'homeParty');
    expect(집들이).toEqual(['토요일의 긴 점심', '새 집의 첫 저녁']);

    const 큰글씨 = filterInvitationTemplates(INVITATION_TEMPLATES, '큰글씨');
    expect(큰글씨.map(template => template.id).sort()).toEqual(
      INVITATION_TEMPLATES.filter(template => template.largePrint)
        .map(template => template.id)
        .sort()
    );

    expect(filterInvitationTemplates(INVITATION_TEMPLATES, '없는검색어xyz')).toEqual(
      []
    );
  });
});
