/**
 * @jest-environment node
 */
import sharp from 'sharp';

import { GET } from './route';

const callRoute = (id: string) =>
  GET(new Request(`https://invia.co.kr/showcase/${id}/poster`), {
    params: Promise.resolve({ id }),
  });

async function mockPhoto() {
  const photo = await sharp({
    create: { width: 2, height: 2, channels: 3, background: '#eee' },
  }).webp().toBuffer();
  return jest.spyOn(global, 'fetch').mockImplementation(async () =>
    new Response(new Uint8Array(photo), {
      headers: { 'content-type': 'image/webp' },
    })
  );
}

describe('/showcase/[id]/poster', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('예약된 Fabric 템플릿을 750×1624 WebP 표지로 렌더링한다', async () => {
    await mockPhoto();
    const response = await callRoute('showcase-24');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/webp');
    expect(response.headers.get('cache-control')).toContain('must-revalidate');
    expect(response.headers.get('cache-control')).toContain('s-maxage=');

    const image = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    expect(image.format).toBe('webp');
    expect(image.width).toBe(750);
    expect(image.height).toBe(1624);
  });

  it('표지 사진은 리디렉션 없이 지정한 R2 주소로 요청한다', async () => {
    const fetchPhoto = await mockPhoto();

    const response = await callRoute('showcase-81');

    expect(response.status).toBe(200);
    expect(fetchPhoto).toHaveBeenCalledWith(
      expect.stringMatching(/^https:\/\/cdn\.invia\.co\.kr\/images\/[0-9a-f]{24}\.webp$/),
      expect.objectContaining({ redirect: 'error' })
    );
  });

  it('R2 사진을 불러오지 못해도 WebP 표지를 반환한다', async () => {
    global.fetch = jest.fn(async () => {
      throw new Error('R2 image server unavailable');
    }) as unknown as typeof fetch;

    const response = await callRoute('showcase-25');

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toMatch(/s-maxage=(?:[1-9]|[1-5]\d|60)$/);
    const image = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    expect(image.format).toBe('webp');
    expect(image.width).toBe(750);
    expect(image.height).toBe(1624);
  });

  it('등록되지 않은 쇼케이스 템플릿은 404를 반환한다', async () => {
    const response = await callRoute('showcase-unknown');

    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toBeNull();
  });
});
