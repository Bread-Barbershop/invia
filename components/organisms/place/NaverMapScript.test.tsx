import { render, waitFor } from '@testing-library/react';

import { NaverMapScript } from './NaverMapScript';

const findSdk = () =>
  document.querySelector('script[src*="oapi.map.naver.com"]');

describe('NaverMapScript', () => {
  afterEach(() => jest.restoreAllMocks());

  it('첫 화면 로딩이 끝난 뒤에 지도 스크립트를 받는다', async () => {
    jest.spyOn(document, 'readyState', 'get').mockReturnValue('interactive');
    render(<NaverMapScript />);
    expect(findSdk()).toBeNull();

    window.dispatchEvent(new Event('load'));
    await waitFor(() => expect(findSdk()).not.toBeNull());
  });
});
