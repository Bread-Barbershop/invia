import { resolveIndexAfterItemsChange } from './carouselSelection';

describe('초대장 삭제·추가 후 캐러셀 위치', () => {
  it('보던 카드가 남아 있으면 그 카드로 돌아간다', () => {
    expect(
      resolveIndexAfterItemsChange({
        previousIndex: 2,
        previousSelectedId: 'c',
        ids: ['a', 'b', 'c'],
      })
    ).toBe(2);
  });

  it('앞쪽 카드가 지워져 순번이 밀려도 보던 카드를 따라간다', () => {
    expect(
      resolveIndexAfterItemsChange({
        previousIndex: 2,
        previousSelectedId: 'c',
        ids: ['b', 'c', 'd'],
      })
    ).toBe(1);
  });

  it('보던 카드가 지워지면 같은 순번(뒤에 있던 카드)으로 옮긴다', () => {
    expect(
      resolveIndexAfterItemsChange({
        previousIndex: 2,
        previousSelectedId: 'c',
        ids: ['a', 'b', 'd', 'e'],
      })
    ).toBe(2);
  });

  it('마지막 카드를 지우면 목록 끝으로 튀지 않고 남은 마지막 카드로 붙는다', () => {
    expect(
      resolveIndexAfterItemsChange({
        previousIndex: 3,
        previousSelectedId: 'd',
        ids: ['a', 'b', 'c'],
      })
    ).toBe(2);
  });

  it('남은 카드가 없으면 0을 준다', () => {
    expect(
      resolveIndexAfterItemsChange({
        previousIndex: 1,
        previousSelectedId: 'b',
        ids: [],
      })
    ).toBe(0);
  });
});
