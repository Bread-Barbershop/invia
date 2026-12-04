import { SHOWCASE_INVITATIONS } from './showcaseInvitations';
import {
  getShowcaseIndexableEntries,
  getShowcaseNumber,
  isShowcaseIndexable,
  SHOWCASE_INDEX_HOLDOUTS,
  SHOWCASE_INDEX_REVIEWED_THROUGH,
  SHOWCASE_INDEXABLE_IDS,
  SHOWCASE_INDEXABLE_LIMIT,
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
    expect(SHOWCASE_INDEXABLE_IDS.length).toBeLessThanOrEqual(
      SHOWCASE_INDEXABLE_LIMIT
    );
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
  });

  it('열지 않은 템플릿은 열린 것으로 판정하지 않는다', () => {
    const closed = SHOWCASE_INVITATIONS.find(
      design => !SHOWCASE_INDEXABLE_IDS.includes(design.id)
    );

    expect(closed).toBeDefined();
    expect(isShowcaseIndexable(closed!.id)).toBe(false);
  });

  it('최근 발행한 템플릿은 색인 여부를 한 번은 정한다', () => {
    const ids = new Set(SHOWCASE_INVITATIONS.map(design => design.id));

    Object.keys(SHOWCASE_INDEX_HOLDOUTS).forEach(id => {
      expect(ids.has(id)).toBe(true);
      expect(SHOWCASE_INDEXABLE_IDS).not.toContain(id);
      expect(SHOWCASE_INDEX_HOLDOUTS[id].length).toBeGreaterThan(0);
    });

    const decided = new Set([
      ...SHOWCASE_INDEXABLE_IDS,
      ...Object.keys(SHOWCASE_INDEX_HOLDOUTS),
    ]);
    const undecided = SHOWCASE_INVITATIONS.map(design => design.id).filter(
      id =>
        getShowcaseNumber(id) > SHOWCASE_INDEX_REVIEWED_THROUGH &&
        !decided.has(id)
    );

    // 새 템플릿을 추가하면 색인 목록에 넣거나 SHOWCASE_INDEX_HOLDOUTS에 이유를 남긴다.
    expect(undecided).toEqual([]);
  });

  it('최근 추가한 대표 템플릿(백일·편지 쓰는 겨울)을 사이트맵에 넣는다', () => {
    const ids = getShowcaseIndexableEntries().map(design => design.id);

    expect(ids).toEqual(expect.arrayContaining(['showcase-63', 'showcase-65']));
  });
});
