import {
  STICKERS,
  STICKER_CATEGORIES,
  STICKER_GRID_SIZE,
  STICKER_SHEETS,
} from './catalog';

const GROUPS = STICKER_CATEGORIES.filter(category => category !== '전체');

describe('포스터 스티커 카탈로그', () => {
  it('5개 스프라이트 시트에 걸쳐 80종을 중복 없이 정의한다', () => {
    expect(STICKERS).toHaveLength(80);
    expect(new Set(STICKERS.map(sticker => sticker.id)).size).toBe(80);
    expect(new Set(STICKERS.map(sticker => sticker.name)).size).toBe(80);
    for (const sticker of STICKERS) {
      expect(sticker.imageUrl).toBe(STICKER_SHEETS[sticker.sheet]);
      expect(sticker.column).toBeGreaterThanOrEqual(0);
      expect(sticker.column).toBeLessThan(STICKER_GRID_SIZE);
      expect(sticker.row).toBeGreaterThanOrEqual(0);
      expect(sticker.row).toBeLessThan(STICKER_GRID_SIZE);
    }
  });

  it('모든 스티커를 5개 카테고리 중 하나 이상에 매핑한다', () => {
    for (const sticker of STICKERS) {
      expect(sticker.groups.length).toBeGreaterThan(0);
      for (const group of sticker.groups) expect(GROUPS).toContain(group);
    }
    const counts = Object.fromEntries(
      GROUPS.map(group => [
        group,
        STICKERS.filter(sticker => sticker.groups.includes(group)).length,
      ])
    );
    expect(counts).toEqual({
      수채화: 31,
      '딥 포인트': 22,
      '파스텔·소프트': 36,
      '골드·빈티지': 19,
      비비드: 18,
    });
  });

  it('PR #709의 기존 16종 id와 시트 좌표를 그대로 유지한다', () => {
    expect(STICKERS.slice(0, 16).map(sticker => sticker.id)).toEqual([
      'cherry-bow',
      'pink-peony',
      'pink-heart',
      'gold-sparkles',
      'pink-bow',
      'lily-of-the-valley',
      'sealed-letter',
      'wedding-rings',
      'teddy-bear',
      'strawberry-cake',
      'party-balloons',
      'wrapped-gift',
      'blue-bow',
      'blue-hydrangea',
      'blue-butterfly',
      'sweet-cherries',
    ]);
    expect(
      STICKERS.slice(0, 16).map(sticker => ({
        sheet: sticker.sheet,
        column: sticker.column,
        row: sticker.row,
      }))
    ).toEqual(
      Array.from({ length: 16 }, (_, index) => ({
        sheet: 'classic',
        column: index % STICKER_GRID_SIZE,
        row: Math.floor(index / STICKER_GRID_SIZE),
      }))
    );
  });

  it('시트별로 16종씩 담는다', () => {
    for (const sheet of Object.keys(STICKER_SHEETS)) {
      expect(
        STICKERS.filter(sticker => sticker.sheet === sheet)
      ).toHaveLength(16);
    }
  });
});
