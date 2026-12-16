import {
  buildStationMapSearchUrl,
  buildVenueMapSearchUrl,
  getStationMapSearchKeyword,
  resolveVenueMapSearch,
  safeNavigationUrl,
} from './navigationUrl';

describe('교통 안내 외부 내비게이션 링크', () => {
  it('신뢰할 수 있는 지도 서비스 HTTPS 주소를 지원한다', () => {
    expect(safeNavigationUrl('https://map.naver.com/p/search/서울')).toContain('map.naver.com');
    expect(safeNavigationUrl('https://map.kakao.com/?q=서울')).toContain('map.kakao.com');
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

describe('하차 역·정류장 지도 검색 링크', () => {
  it('역 이름 뒤에 붙은 출구·설명을 떼고 검색어로 만든다', () => {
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

describe('하차 역 검색 키워드와 예식장 주소 검색 링크', () => {
  it('라벨에 드러낼 역 키워드를 링크 검색어와 같은 규칙으로 뽑는다', () => {
    expect(getStationMapSearchKeyword('압구정역 2번 출구')).toBe('압구정역');
    expect(getStationMapSearchKeyword('3호선 압구정역(2번 출구)')).toBe(
      '3호선 압구정역'
    );
    expect(getStationMapSearchKeyword('정문에서 도보 5분')).toBeNull();
  });

  it('예식장 주소로 네이버 지도 검색 링크를 만든다', () => {
    expect(buildVenueMapSearchUrl('서울 강남구 압구정로 123')).toBe(
      `https://map.naver.com/p/search/${encodeURIComponent('서울 강남구 압구정로 123')}`
    );
    expect(buildVenueMapSearchUrl('  서울   강남구\n압구정로 123 ')).toBe(
      `https://map.naver.com/p/search/${encodeURIComponent('서울 강남구 압구정로 123')}`
    );
  });

  it('빈 주소·URL처럼 보이는 값·너무 긴 주소는 링크를 만들지 않는다', () => {
    expect(buildVenueMapSearchUrl('')).toBeNull();
    expect(buildVenueMapSearchUrl(undefined)).toBeNull();
    expect(buildVenueMapSearchUrl('https://evil.example/')).toBeNull();
    expect(buildVenueMapSearchUrl('가'.repeat(121))).toBeNull();
  });

  it('장소 지도·내비가 뜨지 않을 때만 예식장 주소 검색 대상을 돌려준다', () => {
    const address = '서울 강남구 압구정로 123';
    // 지도 꺼짐
    expect(
      resolveVenueMapSearch({
        placeAddress: address,
        openMap: false,
        lng: 127,
        lat: 37,
      })
    ).toEqual({ address });
    // 지도 켜짐 + 좌표 없음(장소 블록에서 지도가 조용히 사라지는 경우)
    expect(
      resolveVenueMapSearch({
        placeAddress: address,
        openMap: true,
        lng: 0,
        lat: 0,
      })
    ).toEqual({ address });
    // 지도 켜짐 + 좌표 있음 → 장소 블록에서 찾을 수 있어 중복 제공하지 않는다
    expect(
      resolveVenueMapSearch({
        placeAddress: address,
        openMap: true,
        lng: 127,
        lat: 37,
      })
    ).toBeNull();
    // 주소 없음
    expect(
      resolveVenueMapSearch({
        placeAddress: '',
        openMap: false,
        lng: 0,
        lat: 0,
      })
    ).toBeNull();
    expect(resolveVenueMapSearch(undefined)).toBeNull();
  });
});
