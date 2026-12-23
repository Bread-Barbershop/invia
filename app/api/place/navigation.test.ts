/**
 * @jest-environment node
 */

import { buildGoogleMapRouteUrl, openGoogleMap } from './navigation';

describe('구글맵 길안내 링크', () => {
  it('좌표를 destination 파라미터로 담은 Google Maps 길찾기 URL을 만든다', () => {
    expect(buildGoogleMapRouteUrl(37.5402, 127.04)).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=37.5402%2C127.04'
    );
  });

  it('openGoogleMap은 같은 URL로 이동한다', () => {
    const locationStub = { href: 'http://localhost/' };
    (globalThis as { window?: { location: { href: string } } }).window = {
      location: locationStub,
    };

    try {
      openGoogleMap(37.5402, 127.04);
      expect(locationStub.href).toBe(
        'https://www.google.com/maps/dir/?api=1&destination=37.5402%2C127.04'
      );
    } finally {
      delete (globalThis as { window?: unknown }).window;
    }
  });
});
