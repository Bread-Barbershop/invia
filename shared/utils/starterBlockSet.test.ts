import {
  getStarterBlockSet,
  getStarterBlockSets,
  STARTER_BLOCK_SETS,
} from '@/shared/data/starterBlockSets';
import { blockRegistry } from '@/shared/data/registry/registry';

import { planStarterBlockSetInsertion } from './starterBlockSet';

describe('스타터 블록 세트 데이터', () => {
  it('세트마다 4개 이상 6개 이하의 블록을 순서대로 담는다', () => {
    STARTER_BLOCK_SETS.forEach(set => {
      expect(set.components.length).toBeGreaterThanOrEqual(4);
      expect(set.components.length).toBeLessThanOrEqual(6);
    });
  });

  it('존재하는 블록만 세트에 담는다', () => {
    STARTER_BLOCK_SETS.forEach(set => {
      set.components.forEach(component => {
        expect(blockRegistry[component]).toBeDefined();
      });
    });
  });

  it('세트 id는 서로 겹치지 않는다', () => {
    const ids = STARTER_BLOCK_SETS.map(set => set.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('getStarterBlockSets', () => {
  it('지금 편집 중인 유형의 세트를 맨 앞에 둔다', () => {
    const sets = getStarterBlockSets('seminar');

    expect(sets[0].type).toBe('seminar');
    expect(sets).toHaveLength(STARTER_BLOCK_SETS.length);
  });

  it('유형을 모르면 정의된 순서 그대로 돌려준다', () => {
    expect(getStarterBlockSets(null).map(set => set.id)).toEqual(
      STARTER_BLOCK_SETS.map(set => set.id)
    );
  });
});

describe('getStarterBlockSet', () => {
  it('id로 세트를 찾고, 없으면 undefined를 돌려준다', () => {
    expect(getStarterBlockSet('wedding-basic')?.type).toBe('wedding');
    expect(getStarterBlockSet('없는-세트')).toBeUndefined();
  });
});

describe('planStarterBlockSetInsertion', () => {
  const weddingSet = getStarterBlockSet('wedding-basic')!;

  it('빈 캔버스에는 세트의 블록을 순서대로 모두 넣는다', () => {
    const plan = planStarterBlockSetInsertion(weddingSet, []);

    expect(plan.components).toEqual([...weddingSet.components]);
    expect(plan.skipped).toEqual([]);
  });

  it('이미 있는 블록은 건너뛰고 나머지만 넣는다', () => {
    const plan = planStarterBlockSetInsertion(weddingSet, [
      { component: 'greeting' },
      { component: 'calendar' },
    ]);

    expect(plan.components).not.toContain('greeting');
    expect(plan.components).not.toContain('calendar');
    expect(plan.skipped).toEqual(['greeting', 'calendar']);
    expect(plan.components).toEqual([
      'coupleIntroduction',
      'place',
      'gallery',
      'closingComment',
    ]);
  });

  it('같은 세트를 두 번 넣어도 두 번째에는 아무 블록도 넣지 않는다', () => {
    const first = planStarterBlockSetInsertion(weddingSet, []);
    const canvasAfterFirst = first.components.map(component => ({ component }));
    const second = planStarterBlockSetInsertion(weddingSet, canvasAfterFirst);

    expect(second.components).toEqual([]);
    expect(second.skipped).toEqual([...weddingSet.components]);
  });

  it('지금 쓸 수 없는 블록은 어느 쪽에도 넣지 않는다', () => {
    const plan = planStarterBlockSetInsertion(
      { components: ['greeting', 'guestbook', 'rsvp'] },
      []
    );

    expect(plan.components).toEqual(['greeting', 'rsvp']);
    expect(plan.skipped).toEqual([]);
  });
});
