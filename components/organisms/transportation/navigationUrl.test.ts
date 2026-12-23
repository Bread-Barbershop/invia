import {
  buildStationMapSearchUrl,
  getStationMapSearchKeyword,
  safeNavigationUrl,
} from './navigationUrl';

describe('교통 안내 외부 내비게이션 링크', () => {
  it('신뢰할 수 있는 지도 서비스 HTTPS 주소를 지원한다', () => {
    expect(safeNavigationUrl('https://map.naver.com/p/search/서울')).toContain(
      'map.naver.com'
    );
    expect(safeNavigationUrl('https://map.kakao.com/?q=서울')).toContain(
      'map.kakao.com'
    );
  });
  it('악성 스킴과 피싱 도메인은 차단한다', () => {
    expect(safeNavigationUrl('javascript:alert(1)')).toBeNull();
    expect(safeNavigationUrl('http://map.naver.com/p')).toBeNull();
    expect(safeNavigationUrl('https://map.naver.com.evil.example/')).toBeNull();
    expect(safeNavigationUrl('https://attacker@map.naver.com/path')).toBeNull();
  });
  it('빈 주소는 링크를 렌더링하지 않도록 null을 반환한다', () => {
    expect(safeNavigationUrl('')).toBeNull();
    expect(safeNavigationUrl(undefined)).toBeNull();
  });
});

describe('구글 지도·단축 링크 허용 규칙', () => {
  it.each([
    ['map.naver.com', 'https://map.naver.com/p/search/서울'],
    ['naver.me', 'https://naver.me/abc123'],
    ['map.kakao.com', 'https://map.kakao.com/link/search/서울'],
    ['kko.to', 'https://kko.to/abc123'],
    ['tmap.co.kr', 'https://tmap.co.kr/abc'],
    ['www.tmap.co.kr', 'https://www.tmap.co.kr/abc'],
    ['maps.google.com', 'https://maps.google.com/?q=37.5,127.0'],
    ['maps.google.com', 'https://maps.google.com/maps?q=Seoul'],
    ['maps.app.goo.gl 단축 링크', 'https://maps.app.goo.gl/AbCdEf123'],
    [
      'maps.app.goo.gl 공유 파라미터',
      'https://maps.app.goo.gl/AbCdEf123?g_st=ic',
    ],
    ['www.google.com/maps', 'https://www.google.com/maps/place/Seoul'],
    [
      'www.google.com/maps 검색',
      'https://www.google.com/maps/search/?api=1&query=37.5665,126.9780',
    ],
    [
      'www.google.com/maps 길찾기',
      'https://www.google.com/maps/dir/?api=1&destination=37.5,127.0',
    ],
    ['www.google.com/maps 경계', 'https://www.google.com/maps'],
    ['google.com/maps', 'https://google.com/maps/place/Seoul'],
    ['www.google.co.kr/maps', 'https://www.google.co.kr/maps/place/Seoul'],
    ['maps.google.co.kr/maps', 'https://maps.google.co.kr/maps?q=Seoul'],
    ['goo.gl/maps', 'https://goo.gl/maps/abcdef'],
    ['g.co/kgs', 'https://g.co/kgs/abcdef'],
  ])('%s 링크를 허용한다: %s', (_label, input) => {
    expect(safeNavigationUrl(input)).toBe(new URL(input).toString());
  });

  it.each([
    ['지도 외 검색 페이지', 'https://www.google.com/search?q=seoul'],
    ['지도 외 여행 페이지', 'https://www.google.com/travel/hotels'],
    ['호스트 루트', 'https://www.google.com/'],
    ['google.com 검색 페이지', 'https://google.com/search?q=seoul'],
    ['국가 도메인 검색 페이지', 'https://www.google.co.kr/search?q=seoul'],
    [
      'maps.google.co.kr 경로 경계 밖',
      'https://maps.google.co.kr/place/Seoul',
    ],
    ['maps.app.goo.gl 토큰 없음', 'https://maps.app.goo.gl/'],
    ['maps.app.goo.gl 경로 없음', 'https://maps.app.goo.gl'],
    ['maps.app.goo.gl 빈 세그먼트', 'https://maps.app.goo.gl//AbCdEf123'],
    ['goo.gl 비지도 경로', 'https://goo.gl/abcdef'],
    ['goo.gl 경로 경계 밖', 'https://goo.gl/mapsX/abcdef'],
    ['g.co 비단축 경로', 'https://g.co/abcdef'],
    ['g.co 경로 경계 밖', 'https://g.co/kgsX/abcdef'],
    ['https 아님', 'http://maps.app.goo.gl/AbCdEf123'],
    ['userinfo 포함', 'https://user:pass@www.google.com/maps/place/Seoul'],
    ['호스트 위장', 'https://www.google.com.evil.com/maps'],
    ['userinfo 위장', 'https://www.google.com@evil.com/maps'],
    ['단축 호스트 위장', 'https://maps.app.goo.gl.evil.com/AbCdEf123'],
    ['끝 점 호스트', 'https://www.google.com./maps/place/Seoul'],
    ['상위 경로 이동', 'https://www.google.com/maps/../search'],
    ['인코딩된 경로 구분자', 'https://www.google.com/maps%2Fsearch'],
    ['대문자 경로', 'https://www.google.com/MAPS/place/Seoul'],
  ])('%s 링크는 차단한다: %s', (_label, input) => {
    expect(safeNavigationUrl(input)).toBeNull();
  });

  it('2048자를 넘는 구글 지도 링크는 차단한다', () => {
    const longUrl = `https://www.google.com/maps/place/${'a'.repeat(2048)}`;
    expect(longUrl.length).toBeGreaterThan(2048);
    expect(safeNavigationUrl(longUrl)).toBeNull();
  });
});

describe('하차 역·정류장 지도 검색 링크', () => {
  it('역 이름 뒤에 붙은 출구·설명을 떼고 검색어로 만든다', () => {
    expect(getStationMapSearchKeyword('압구정역 2번 출구')).toBe('압구정역');
    expect(getStationMapSearchKeyword('3호선 압구정역(2번 출구)')).toBe(
      '3호선 압구정역'
    );
    expect(buildStationMapSearchUrl('압구정역')).toBe(
      `https://map.naver.com/p/search/${encodeURIComponent('압구정역')}`
    );
    expect(buildStationMapSearchUrl('압구정역 2번 출구')).toBe(
      `https://map.naver.com/p/search/${encodeURIComponent('압구정역')}`
    );
    expect(buildStationMapSearchUrl('3호선 압구정역(2번 출구)')).toBe(
      `https://map.naver.com/p/search/${encodeURIComponent('3호선 압구정역')}`
    );
    expect(buildStationMapSearchUrl('강남터미널')).toBe(
      `https://map.naver.com/p/search/${encodeURIComponent('강남터미널')}`
    );
  });

  it('지도 검색어로 쓸 수 없는 문장은 링크를 만들지 않는다', () => {
    expect(buildStationMapSearchUrl('')).toBeNull();
    expect(buildStationMapSearchUrl('정문에서 도보 5분')).toBeNull();
    expect(buildStationMapSearchUrl(undefined)).toBeNull();
    expect(buildStationMapSearchUrl('https://evil.example/')).toBeNull();
    expect(buildStationMapSearchUrl('역'.repeat(90))).toBeNull();
  });
});
