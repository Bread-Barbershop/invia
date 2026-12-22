import { INVITATION_TEMPLATES, getInvitationTemplates } from './catalog';
import { filterInvitationTemplates } from './search';

describe('표지·템플릿 검색', () => {
  it('파티 에디션에서 돌잔치, 생일, 브라이덜샤워를 두 편씩 찾는다', () => {
    const results = filterInvitationTemplates(
      INVITATION_TEMPLATES,
      '파티 에디션'
    );
    expect(results.map(item => item.id)).toEqual([
      'showcase-89',
      'showcase-90',
      'showcase-91',
      'showcase-92',
      'showcase-93',
      'showcase-94',
    ]);
  });

  it('세로선으로 실제 구분선 블록을 쓴 초대장을 분류별로 찾는다', () => {
    const results = filterInvitationTemplates(INVITATION_TEMPLATES, '세로선');
    expect(results.map(item => item.id)).toEqual(
      expect.arrayContaining(['showcase-32', 'showcase-77', 'showcase-89'])
    );
    const weddings = filterInvitationTemplates(
      INVITATION_TEMPLATES,
      '청첩장 세로선'
    );
    expect(weddings.map(item => item.id).sort()).toEqual([
      'showcase-81',
      'showcase-85',
      'showcase-86',
      'showcase-87',
      'showcase-88',
    ]);
  });

  it('필름앨범으로 스냅 사진을 담은 네 장을 찾는다', () => {
    const results = filterInvitationTemplates(INVITATION_TEMPLATES, '필름앨범');
    expect(results.map(item => item.id).sort()).toEqual([
      'showcase-77',
      'showcase-78',
      'showcase-86',
      'showcase-88',
    ]);
  });

  it('프린트 컬렉션의 네 가지 초대장을 한 번에 찾는다', () => {
    const results = filterInvitationTemplates(
      INVITATION_TEMPLATES,
      '프린트 컬렉션'
    );
    expect(results.map(item => item.id)).toEqual([
      'showcase-81',
      'showcase-82',
      'showcase-83',
      'showcase-84',
    ]);
  });

  it('검색어가 비어 있으면 카탈로그 전체를 그대로 돌려준다', () => {
    expect(filterInvitationTemplates(INVITATION_TEMPLATES, '')).toBe(
      INVITATION_TEMPLATES
    );
    expect(filterInvitationTemplates(INVITATION_TEMPLATES, '   ')).toBe(
      INVITATION_TEMPLATES
    );
  });

  it('카테고리 안에서 이름 일부로 찾는다', () => {
    const results = filterInvitationTemplates(
      getInvitationTemplates('wedding'),
      '클래식'
    );

    expect(results.map(template => template.name)).toEqual(['클래식 모먼트']);
  });

  it('분류 이름으로 찾으면 그 분류의 표지만 남는다', () => {
    const results = filterInvitationTemplates(INVITATION_TEMPLATES, '돌잔치');

    expect(results.length).toBeGreaterThan(0);
    expect(results.every(template => template.type === 'firstBirthday')).toBe(
      true
    );
  });

  it('대소문자를 구분하지 않고 표지 영문 문구도 찾는다', () => {
    const results = filterInvitationTemplates(INVITATION_TEMPLATES, 'forever');

    expect(results.length).toBeGreaterThan(0);
    expect(results.some(template => template.name === '클래식 모먼트')).toBe(
      true
    );
  });

  it('공백으로 나눈 여러 단어를 모두 만족하는 표지만 남긴다', () => {
    const results = filterInvitationTemplates(INVITATION_TEMPLATES, '생일 꽃');

    expect(results.length).toBeGreaterThan(0);
    expect(results.every(template => template.type === 'birthday')).toBe(true);
    expect(results.every(template => template.name.includes('꽃'))).toBe(true);
  });

  it('은퇴한 큰 글씨 디자인과 태그는 검색 결과에 나오지 않는다', () => {
    for (const query of [
      '큰글씨',
      '칠순 감사연',
      '팔순 가족 잔치',
      '정갈한 혼례 초대',
    ]) {
      expect(filterInvitationTemplates(INVITATION_TEMPLATES, query)).toEqual(
        []
      );
    }
  });

  it('분류 이름 대신 쓰는 말로도 그 분류의 표지를 찾는다', () => {
    const 결과 = filterInvitationTemplates(INVITATION_TEMPLATES, '청첩장');
    const 웨딩 = INVITATION_TEMPLATES.filter(t => t.type === 'wedding');

    expect(웨딩.length).toBeGreaterThan(0);
    expect(결과.map(t => t.id).sort()).toEqual(웨딩.map(t => t.id).sort());
  });

  it('카드에 보이는 장소 이름으로도 찾는다', () => {
    const 결과 = filterInvitationTemplates(INVITATION_TEMPLATES, '야외');
    expect(결과.some(t => t.id === 'showcase-3')).toBe(true);

    const 그랜드볼룸 = filterInvitationTemplates(
      INVITATION_TEMPLATES,
      '그랜드볼룸'
    );
    expect(그랜드볼룸.map(t => t.id)).toContain('showcase-0');
    expect(그랜드볼룸.every(t => t.type === 'wedding')).toBe(true);
  });

  it('집들이 검색 시 이사한 집의 홈파티 템플릿 두 개만 찾는다', () => {
    const results = filterInvitationTemplates(
      getInvitationTemplates('homeParty'),
      '집들이'
    );

    expect(results.map(template => template.id)).toEqual([
      'showcase-52',
      'showcase-54',
    ]);
  });

  it.each(['동문회', '동창회'])('%s 검색으로 동창회 템플릿을 찾는다', query => {
    const results = filterInvitationTemplates(INVITATION_TEMPLATES, query);

    expect(results.map(template => template.id)).toEqual(['showcase-59']);
  });

  it('송년회로 찾으면 송년회로 연 표지를 찾는다', () => {
    const results = filterInvitationTemplates(INVITATION_TEMPLATES, '송년회');

    expect(results.map(template => template.id)).toEqual([
      'showcase-60',
      'showcase-61',
    ]);
  });

  it('맞는 표지가 없으면 빈 배열을 돌려준다', () => {
    expect(
      filterInvitationTemplates(INVITATION_TEMPLATES, '없는검색어xyz')
    ).toEqual([]);
  });
});
