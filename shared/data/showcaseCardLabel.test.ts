import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import { SHOWCASE_CATEGORY_LABELS } from '@/shared/data/showcaseInvitations';

import { buildShowcaseCardLabel, getShowcaseCardLabel } from './showcaseCardLabel';

describe('buildShowcaseCardLabel', () => {
  it('이름에 분류가 없으면 분류와 초대장을 붙인다', () => {
    expect(buildShowcaseCardLabel('클래식 모먼트', '웨딩')).toBe(
      '클래식 모먼트 웨딩 초대장'
    );
    expect(buildShowcaseCardLabel('어반 모노크롬', '웨딩')).toBe(
      '어반 모노크롬 웨딩 초대장'
    );
  });

  it('이름에 이미 분류가 있으면 분류를 두 번 붙이지 않는다', () => {
    expect(buildShowcaseCardLabel('프리즘 광학 세미나', '세미나')).toBe(
      '프리즘 광학 세미나 초대장'
    );
    expect(buildShowcaseCardLabel('브릭 시티 웨딩', '웨딩')).toBe(
      '브릭 시티 웨딩 초대장'
    );
    expect(buildShowcaseCardLabel('생일 심야극장', '생일')).toBe(
      '생일 심야극장 초대장'
    );
  });

  it('이름이 이미 초대장으로 끝나면 그대로 둔다', () => {
    expect(buildShowcaseCardLabel('가족 모임 초대장', '웨딩')).toBe(
      '가족 모임 초대장'
    );
  });
});

describe('getShowcaseCardLabel', () => {
  it('템플릿 이름과 분류를 이어 붙이되 같은 말을 반복하지 않는다', () => {
    expect(getShowcaseCardLabel('showcase-0')).toBe('클래식 모먼트 웨딩 초대장');
  });

  it('찾지 못한 쇼케이스는 일반 이름을 쓴다', () => {
    expect(getShowcaseCardLabel('showcase-없음')).toBe('초대장');
  });

  it('모든 쇼케이스 카드 이름에 분류가 두 번 나오지 않는다', () => {
    for (const template of INVITATION_TEMPLATES) {
      const label = getShowcaseCardLabel(template.id);
      const category = SHOWCASE_CATEGORY_LABELS[template.type];

      expect(label.endsWith('초대장')).toBe(true);
      expect(label).toBe(label.trim());
      expect(label).not.toContain('초대장 초대장');
      // "프리즘 광학 세미나 세미나 초대장"처럼 같은 분류가 두 번 나오면 실패한다.
      expect(label.split(category)).toHaveLength(2);
    }
  });
});
