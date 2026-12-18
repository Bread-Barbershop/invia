import { buildPlaceMapSearchUrl } from './placeMapSearchUrl';

describe('행사장 주소 지도 검색 링크', () => {
  it('주소를 검색어로 인코딩하고 공백을 정리한다', () => {
    expect(buildPlaceMapSearchUrl(' 서울시   성동구 ')).toBe(
      `https://map.naver.com/p/search/${encodeURIComponent('서울시 성동구')}`
    );
  });

  it('빈 값, URL, 제어 문자, 너무 긴 주소는 링크를 만들지 않는다', () => {
    expect(buildPlaceMapSearchUrl('')).toBeNull();
    expect(buildPlaceMapSearchUrl('https://evil.example/')).toBeNull();
    expect(buildPlaceMapSearchUrl('//evil.example/')).toBeNull();
    expect(buildPlaceMapSearchUrl('서울\n시')).toBeNull();
    expect(buildPlaceMapSearchUrl('서울'.repeat(70))).toBeNull();
  });

  it('단독 surrogate가 들어와도 렌더링 오류 없이 링크를 생략한다', () => {
    expect(buildPlaceMapSearchUrl('\uD800')).toBeNull();
  });
});
