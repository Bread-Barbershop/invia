/**
 * @jest-environment node
 */
import sharp from 'sharp';

import { GET } from './route';

const callRoute = (id: string) =>
  GET(new Request(`https://invia.co.kr/showcase/${id}/poster`), {
    params: Promise.resolve({ id }),
  });

describe('/showcase/[id]/poster', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('예약된 Fabric 템플릿을 750×1624 WebP 표지로 렌더링한다', async () => {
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

  it('세로로 긴 표지는 원본 크기를 지정한 Drive 주소로 요청한다', async () => {
    const photo = await sharp({
      create: { width: 2, height: 2, channels: 3, background: '#eee' },
    }).webp().toBuffer();
    const fetchPhoto = jest.spyOn(global, 'fetch').mockImplementation(async () =>
      new Response(new Uint8Array(photo), {
        headers: { 'content-type': 'image/webp' },
      })
    );

    const response = await callRoute('showcase-81');

    expect(response.status).toBe(200);
    expect(fetchPhoto).toHaveBeenCalledWith(
      expect.stringMatching(/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+=s0$/),
      expect.objectContaining({ redirect: 'error' })
    );
  });

  it('Google 사진을 불러오지 못해도 WebP 표지를 반환한다', async () => {
    global.fetch = jest.fn(async () => {
      throw new Error('Google image server unavailable');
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
