import {
  GLYPH_FALLBACK_FAMILIES,
  getFontFallbackStack,
} from './fontRegistry';

describe('초대장 폰트 대체 목록', () => {
  it('웹폰트에 없는 이모지·기호를 OS 폰트로 넘긴다', () => {
    const stack = getFontFallbackStack('LINESeedKR');

    expect(stack.startsWith('"LINESeedKR", "Pretendard"')).toBe(true);
    GLYPH_FALLBACK_FAMILIES.forEach(family => {
      expect(stack).toContain(`"${family}"`);
    });
    expect(stack.endsWith('sans-serif')).toBe(true);
  });

  it('폰트를 고르지 않아도 같은 대체 목록을 쓴다', () => {
    expect(getFontFallbackStack(null)).toBe(getFontFallbackStack('Pretendard'));
  });

  it('예전 토큰(font-maruburi)도 실제 폰트 이름으로 바꿔 쓴다', () => {
    expect(getFontFallbackStack('var(--font-maruburi)')).toContain(
      '"MaruBuri"'
    );
  });
});
