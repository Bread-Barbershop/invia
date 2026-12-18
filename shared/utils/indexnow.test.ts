import {
  INDEXNOW_ENDPOINTS,
  INDEXNOW_KEY,
  INDEXNOW_KEY_LOCATION,
} from '@/shared/config/indexnow';

import {
  buildIndexNowPayload,
  normalizeIndexNowUrls,
  submitIndexNow,
} from './indexnow';

describe('normalizeIndexNowUrls', () => {
  it('우리 사이트의 https 주소만 남긴다', () => {
    expect(
      normalizeIndexNowUrls([
        'https://invia.co.kr/gallery',
        'https://invia.co.kr/faq',
        'http://invia.co.kr/policy',
        'https://example.com/gallery',
        '/gallery',
        'not a url',
      ])
    ).toEqual(['https://invia.co.kr/gallery', 'https://invia.co.kr/faq']);
  });

  it('중복 주소와 해시만 다른 주소는 한 번만 남긴다', () => {
    expect(
      normalizeIndexNowUrls([
        'https://invia.co.kr/gallery',
        'https://invia.co.kr/gallery',
        'https://invia.co.kr/gallery#templates',
      ])
    ).toEqual(['https://invia.co.kr/gallery']);
  });

  it('갤러리 카테고리 쿼리는 대표 주소에 보존한다', () => {
    expect(
      normalizeIndexNowUrls([
        'https://invia.co.kr/gallery?category=wedding',
        'https://invia.co.kr/gallery?category=birthday',
      ])
    ).toEqual([
      'https://invia.co.kr/gallery?category=wedding',
      'https://invia.co.kr/gallery?category=birthday',
    ]);
  });

  it('문자열이 아닌 값은 조용히 버린다', () => {
    expect(
      normalizeIndexNowUrls([
        42 as unknown as string,
        'https://invia.co.kr/gallery',
      ])
    ).toEqual(['https://invia.co.kr/gallery']);
  });
});

describe('buildIndexNowPayload', () => {
  it('host·key·keyLocation과 함께 제출 목록을 만든다', () => {
    expect(buildIndexNowPayload(['https://invia.co.kr/gallery'])).toEqual({
      host: 'invia.co.kr',
      key: INDEXNOW_KEY,
      keyLocation: INDEXNOW_KEY_LOCATION,
      urlList: ['https://invia.co.kr/gallery'],
    });
  });
});

describe('submitIndexNow', () => {
  const urls = [
    'https://invia.co.kr/gallery',
    'https://invia.co.kr/showcase/showcase-0',
  ];

  it('네이버와 공용 엔드포인트에 같은 JSON을 POST한다', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ status: 200 });

    const results = await submitIndexNow(urls, {
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(results).toHaveLength(INDEXNOW_ENDPOINTS.length);
    expect(results.every(result => result.ok)).toBe(true);

    const [endpoint, init] = fetchImpl.mock.calls[0];
    expect(endpoint).toBe(INDEXNOW_ENDPOINTS[0]);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual(buildIndexNowPayload(urls));
  });

  it('202(수신 후 키 확인 중)도 성공으로 본다', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ status: 202 });

    const results = await submitIndexNow(urls, {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      endpoints: [INDEXNOW_ENDPOINTS[0]],
    });

    expect(results[0]).toMatchObject({ ok: true, status: 202 });
  });

  it('한 엔드포인트가 실패해도 다른 엔드포인트 결과는 남긴다', async () => {
    const fetchImpl = jest
      .fn()
      .mockResolvedValueOnce({ status: 403 })
      .mockRejectedValueOnce(new Error('network down'));

    const results = await submitIndexNow(urls, {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      endpoints: [INDEXNOW_ENDPOINTS[0], INDEXNOW_ENDPOINTS[1]],
    });

    expect(results[0]).toMatchObject({ status: 403, ok: false });
    expect(results[1]).toMatchObject({ status: 0, ok: false });
  });

  it('제출할 주소가 없으면 요청을 보내지 않는다', async () => {
    const fetchImpl = jest.fn();

    const results = await submitIndexNow(['https://example.com/a'], {
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(results).toEqual([]);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
