/**
 * @jest-environment node
 */
import sharp from 'sharp';

jest.mock('../poster/renderShowcasePoster', () => {
  const actual = jest.requireActual('../poster/renderShowcasePoster');
  return {
    ...actual,
    renderShowcasePoster: jest.fn(actual.renderShowcasePoster),
  };
});

import * as posterRenderer from '../poster/renderShowcasePoster';
import { SHOWCASE_OG_IMAGE_SIZE } from '../showcaseMetadata';

import { GET } from './route';

const actualRenderShowcasePoster = jest.requireActual(
  '../poster/renderShowcasePoster'
).renderShowcasePoster as typeof posterRenderer.renderShowcasePoster;
const renderShowcasePosterMock = posterRenderer.renderShowcasePoster as jest.Mock;

const callRoute = (id: string) =>
  GET(new Request(`https://invia.co.kr/showcase/${id}/cover`), {
    params: Promise.resolve({ id }),
  });

describe('/showcase/[id]/cover', () => {
  beforeEach(() => {
    renderShowcasePosterMock.mockImplementation(actualRenderShowcasePoster);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    renderShowcasePosterMock.mockReset();
  });

  it('포스터를 1200×630 JPEG 공유 카드로 렌더링한다', async () => {
    const photo = await sharp({
      create: { width: 2, height: 2, channels: 3, background: '#eee' },
    }).webp().toBuffer();
    jest.spyOn(global, 'fetch').mockImplementation(async () =>
      new Response(new Uint8Array(photo), {
        headers: { 'content-type': 'image/webp' },
      })
    );
    const response = await callRoute('showcase-24');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
    expect(response.headers.get('cache-control')).toContain('must-revalidate');
    expect(response.headers.get('cache-control')).toContain('s-maxage=');

    const image = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    expect(image.format).toBe('jpeg');
    expect(image.width).toBe(SHOWCASE_OG_IMAGE_SIZE.width);
    expect(image.height).toBe(SHOWCASE_OG_IMAGE_SIZE.height);
  });

  it('렌더링에 실패하면 기본 공유 카드로 이동한다', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    renderShowcasePosterMock.mockRejectedValue(new Error('Canvas unavailable'));

    const response = await callRoute('showcase-24');

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'https://invia.co.kr/opengraph-image.png'
    );
    expect(response.headers.get('cache-control')).toBe('private, no-store');
  });

  it('등록되지 않은 쇼케이스는 404를 반환한다', async () => {
    const response = await callRoute('showcase-unknown');

    expect(response.status).toBe(404);
  });
});
