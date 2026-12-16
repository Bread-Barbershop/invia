/**
 * @jest-environment node
 */

jest.mock('@/shared/utils/indexnow', () => ({
  ...jest.requireActual('@/shared/utils/indexnow'),
  submitIndexNow: jest.fn(),
}));

import { submitIndexNow } from '@/shared/utils/indexnow';
import { GALLERY_CATEGORIES } from '@/app/gallery/components/galleryCategories';

import { POST } from './route';

const SECRET = 'test-secret';

function request(body: unknown, authorization = `Bearer ${SECRET}`) {
  return new Request('https://invia.co.kr/api/indexnow', {
    method: 'POST',
    headers: { authorization, 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('/api/indexnow', () => {
  const originalSecret = process.env.INDEXNOW_SUBMIT_SECRET;

  beforeEach(() => {
    process.env.INDEXNOW_SUBMIT_SECRET = SECRET;
    jest.mocked(submitIndexNow).mockReset();
    jest.mocked(submitIndexNow).mockResolvedValue([
      { endpoint: 'https://searchadvisor.naver.com/indexnow', status: 200, ok: true },
    ]);
  });

  afterAll(() => {
    if (originalSecret === undefined) delete process.env.INDEXNOW_SUBMIT_SECRET;
    else process.env.INDEXNOW_SUBMIT_SECRET = originalSecret;
  });

  it('비밀 키가 설정되지 않으면 닫힌 채로 응답한다', async () => {
    delete process.env.INDEXNOW_SUBMIT_SECRET;

    const response = await POST(request({ urls: ['https://invia.co.kr/gallery'] }));

    expect(response.status).toBe(503);
    expect(submitIndexNow).not.toHaveBeenCalled();
  });

  it('Authorization이 다르면 제출하지 않는다', async () => {
    const response = await POST(
      request({ urls: ['https://invia.co.kr/gallery'] }, 'Bearer wrong')
    );

    expect(response.status).toBe(401);
    expect(submitIndexNow).not.toHaveBeenCalled();
  });

  it('우리 사이트 주소만 골라 제출한다', async () => {
    const response = await POST(
      request({
        urls: ['https://invia.co.kr/gallery', 'https://example.com/x', 'http://invia.co.kr/a'],
      })
    );

    expect(response.status).toBe(200);
    expect(submitIndexNow).toHaveBeenCalledWith(['https://invia.co.kr/gallery']);

    const payload = await response.json();
    expect(payload).toMatchObject({ ok: true, submitted: 1 });
  });

  it('urls를 생략하면 사이트맵 주소 전체를 보낸다', async () => {
    const response = await POST(request({}));

    expect(response.status).toBe(200);
    const [urls] = jest.mocked(submitIndexNow).mock.calls[0];
    expect(urls).toContain('https://invia.co.kr/');
    expect(urls).not.toContain('https://invia.co.kr/wedding');
    expect(urls).toContain(
      'https://invia.co.kr/gallery?category=wedding'
    );
    GALLERY_CATEGORIES.filter(category => category.value !== 'all').forEach(
      category => {
        expect(urls).toContain(
          `https://invia.co.kr/gallery?category=${category.value}`
        );
      }
    );
    expect(urls).toContain('https://invia.co.kr/showcase/showcase-0');
  });

  it('urls가 배열이 아니면 400', async () => {
    const response = await POST(request({ urls: 'https://invia.co.kr/gallery' }));

    expect(response.status).toBe(400);
    expect(submitIndexNow).not.toHaveBeenCalled();
  });

  it('보낼 주소가 하나도 남지 않으면 400', async () => {
    const response = await POST(request({ urls: ['https://example.com/x'] }));

    expect(response.status).toBe(400);
    expect(submitIndexNow).not.toHaveBeenCalled();
  });
});
