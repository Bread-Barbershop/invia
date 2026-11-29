import { buildPrintUrl } from './buildPrintUrl';

describe('buildPrintUrl', () => {
  it('짧은 공유 링크에 인쇄 경로를 붙인다', () => {
    expect(buildPrintUrl('https://dev.invia.co.kr/i/qs8J')).toBe(
      'https://dev.invia.co.kr/i/qs8J/print'
    );
  });

  it('데이터 ID 공유 링크에도 인쇄 경로를 붙인다', () => {
    expect(buildPrintUrl('https://invia.co.kr/guest/abcDEF123')).toBe(
      'https://invia.co.kr/guest/abcDEF123/print'
    );
  });

  it('하객 그룹 파라미터를 그대로 유지한다', () => {
    expect(buildPrintUrl('https://invia.co.kr/i/qs8J?to=family')).toBe(
      'https://invia.co.kr/i/qs8J/print?to=family'
    );
  });

  it('끝 슬래시가 있어도 경로를 한 번만 붙인다', () => {
    expect(buildPrintUrl('https://invia.co.kr/i/qs8J/')).toBe(
      'https://invia.co.kr/i/qs8J/print'
    );
  });

  it('이미 인쇄 경로이거나 다른 경로면 링크를 만들지 않는다', () => {
    expect(buildPrintUrl('https://invia.co.kr/i/qs8J/print')).toBeNull();
    expect(buildPrintUrl('https://invia.co.kr/gallery')).toBeNull();
    expect(buildPrintUrl('/i/qs8J')).toBeNull();
    expect(buildPrintUrl('not a url')).toBeNull();
  });
});
