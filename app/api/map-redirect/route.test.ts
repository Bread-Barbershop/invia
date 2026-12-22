/**
 * @jest-environment node
 */

import { GET } from './route';

function createRequest(url: string | null) {
  return new Request(
    `https://invia.co.kr/api/map-redirect${
      url === null ? '' : `?url=${encodeURIComponent(url)}`
    }`
  );
}

describe('map-redirect 리다이렉트 검증', () => {
  it('카카오맵 위치 링크는 그대로 리다이렉트한다', async () => {
    const targetUrl = `https://map.kakao.com/link/map/${encodeURIComponent(
      '서울숲'
    )},37.54,127.04`;

    const response = await GET(createRequest(targetUrl));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(new URL(targetUrl).toString());
  });

  it('url 파라미터가 없으면 400을 반환한다', async () => {
    const response = await GET(createRequest(null));

    expect(response.status).toBe(400);
    expect(await response.text()).toBe('Missing URL');
    expect(response.headers.get('location')).toBeNull();
  });

  it.each([
    ['다른 호스트', 'https://evil.example/link/map/서울숲,37.54,127.04'],
    ['호스트 위장', 'https://map.kakao.com.evil.example/link/map/x'],
    ['userinfo 포함', 'https://user:pass@map.kakao.com/link/map/x'],
    ['userinfo 위장', 'https://map.kakao.com@evil.example/link/map/x'],
    ['http 링크', 'http://map.kakao.com/link/map/x'],
    ['스킴 없는 경로', '//evil.example/link'],
    ['자바스크립트 스킴', 'javascript:alert(1)'],
    ['2048자 초과', `https://map.kakao.com/link/map/${'a'.repeat(2048)}`],
  ])('%s URL은 리다이렉트하지 않고 400을 반환한다', async (_label, target) => {
    const response = await GET(createRequest(target));

    expect(response.status).toBe(400);
    expect(await response.text()).toBe('Invalid URL');
    expect(response.headers.get('location')).toBeNull();
  });
});
