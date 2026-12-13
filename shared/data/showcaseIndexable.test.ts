import { SHOWCASE_INVITATIONS } from './showcaseInvitations';
import {
  getShowcaseIndexableEntries,
  isShowcaseIndexable,
  SHOWCASE_INDEXABLE_IDS,
} from './showcaseIndexable';

describe('검색에 여는 대표 템플릿', () => {
  it('사이트맵·메타데이터에 쓰는 목록은 실제 템플릿만 가리킨다', () => {
    const ids = new Set(SHOWCASE_INVITATIONS.map(design => design.id));

    SHOWCASE_INDEXABLE_IDS.forEach(id => {
      expect(ids.has(id)).toBe(true);
    });
  });

  it('한 번에 64장을 열지 않고 12~20장만 연다', () => {
    expect(SHOWCASE_INDEXABLE_IDS.length).toBeGreaterThanOrEqual(12);
    expect(SHOWCASE_INDEXABLE_IDS.length).toBeLessThanOrEqual(20);
    expect(new Set(SHOWCASE_INDEXABLE_IDS).size).toBe(
      SHOWCASE_INDEXABLE_IDS.length
    );
  });

  it('카테고리마다 최소 한 장씩 들어 있다', () => {
    const entries = getShowcaseIndexableEntries();
    const types = new Set(entries.map(design => design.type));

    expect([...types].sort()).toEqual(
      [
        'birthday',
        'bridalShower',
        'exhibition',
        'firstBirthday',
        'homeParty',
        'seminar',
        'wedding',
        'yearEnd',
      ].sort()
    );
    expect(SHOWCASE_INDEXABLE_IDS).toContain('showcase-41');
    ['showcase-42', 'showcase-43', 'showcase-44'].forEach(id => {
      expect(SHOWCASE_INDEXABLE_IDS).not.toContain(id);
    });
  });

  it('열지 않은 템플릿은 열린 것으로 판정하지 않는다', () => {
    const closed = SHOWCASE_INVITATIONS.find(
      design => !SHOWCASE_INDEXABLE_IDS.includes(design.id)
    );

    expect(closed).toBeDefined();
    expect(isShowcaseIndexable(closed!.id)).toBe(false);
  });
});
