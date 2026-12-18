import { readingFontSize } from './readingFontSize';

describe('큰 글씨 본문', () => {
  it('이미 크게 작성된 본문을 줄이지 않는다', () => {
    expect(readingFontSize('14px', 20)).toBe('20px');
    expect(readingFontSize('24px', 20)).toBe('29px');
  });
});
