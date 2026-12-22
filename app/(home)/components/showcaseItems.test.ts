import {
  getShowcaseInvitation,
  SHOWCASE_CATEGORY_LABELS,
} from '@/shared/data/showcaseInvitations';

import { showcaseItems } from './showcaseItems';

describe('홈 쇼케이스 카드 이름표 (NEW-09)', () => {
  it('모든 카드 이름표에 분류가 한 번만 나온다', () => {
    for (const item of showcaseItems) {
      const invitation = getShowcaseInvitation(item.id);
      expect(invitation).toBeDefined();

      const categoryLabel = SHOWCASE_CATEGORY_LABELS[invitation!.type] ?? '';

      expect(item.alt).toBe(item.alt.trim());
      expect(item.alt.endsWith('초대장')).toBe(true);
      expect(item.alt).not.toContain('초대장 초대장');

      if (categoryLabel) {
        // "프리즘 광학 세미나 세미나 초대장"처럼 같은 분류가 두 번 나오면 실패한다.
        expect(item.alt.split(categoryLabel)).toHaveLength(2);
      }
    }
  });

  it('이름에 이미 분류가 들어 있는 카드는 분류를 덧붙이지 않는다', () => {
    const prism = showcaseItems.find(item => item.id === 'showcase-38');
    expect(prism?.alt).toBe('프리즘 광학 세미나 초대장');

    const city = showcaseItems.find(item => item.id === 'showcase-24');
    expect(city?.alt).toBe('브릭 시티 웨딩 초대장');
  });

  it('모든 홈 카드가 동적으로 행사 일정이 적용된 포스터를 불러온다', () => {
    expect(showcaseItems).toHaveLength(79);
    expect(
      showcaseItems.every(item => item.image === `/showcase/${item.id}/poster`)
    ).toBe(true);
  });
});
