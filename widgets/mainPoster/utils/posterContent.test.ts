import {
  canvasHasPosterContent,
  resolveCanvasBackgroundHex,
} from './posterContent';

describe('canvasHasPosterContent', () => {
  it('캔버스에 객체가 있으면 표지가 채워진 것으로 본다', () => {
    expect(
      canvasHasPosterContent({
        objectCount: 3,
        hasBackgroundImage: false,
        backgroundColor: '#ffffff',
      })
    ).toBe(true);
  });

  it('객체는 없지만 배경 이미지가 있으면 채워진 것으로 본다', () => {
    expect(
      canvasHasPosterContent({
        objectCount: 0,
        hasBackgroundImage: true,
        backgroundColor: '#ffffff',
      })
    ).toBe(true);
  });

  it('흰색이 아닌 배경색만 있어도 채워진 것으로 본다', () => {
    expect(
      canvasHasPosterContent({
        objectCount: 0,
        hasBackgroundImage: false,
        backgroundColor: '#F4EFE7',
      })
    ).toBe(true);
  });

  it('흰 배경에 아무 객체도 없으면 빈 표지로 본다', () => {
    expect(
      canvasHasPosterContent({
        objectCount: 0,
        hasBackgroundImage: false,
        backgroundColor: '#ffffff',
      })
    ).toBe(false);
    expect(
      canvasHasPosterContent({
        objectCount: 0,
        hasBackgroundImage: false,
        backgroundColor: undefined,
      })
    ).toBe(false);
  });
});

describe('resolveCanvasBackgroundHex', () => {
  it('문자열 배경색을 소문자 hex로 정규화한다', () => {
    expect(resolveCanvasBackgroundHex('  #FFEEDD ')).toBe('#ffeedd');
  });

  it('fabric Color처럼 toHex를 가진 값도 hex로 바꾼다', () => {
    expect(resolveCanvasBackgroundHex({ toHex: () => '#AABBCC' })).toBe(
      '#aabbcc'
    );
  });

  it('배경색이 없으면 null을 돌려준다', () => {
    expect(resolveCanvasBackgroundHex(undefined)).toBeNull();
    expect(resolveCanvasBackgroundHex(null)).toBeNull();
  });
});
