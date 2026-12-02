/**
 * @jest-environment node
 */

import sharp from 'sharp';

const resolveShortCodeMock = jest.fn();
const loadGuestPayloadMock = jest.fn();

jest.mock('@/app/api/short-url/_lib/shortUrlStore', () => ({
  isShortUrlStoreConfigured: () => true,
  resolveShortCode: (code: string) => resolveShortCodeMock(code),
}));

jest.mock('@/app/guest/[id]/server/loadGuestPayload', () => ({
  loadGuestPayload: (id: string) => loadGuestPayloadMock(id),
}));

jest.mock('@/app/api/drive/_lib/audienceLinkStore', () => ({
  readAudienceVisibility: async () => null,
}));

import { GET } from './route';

const call = (code: string) =>
  GET(new Request(`https://invia.co.kr/i/${code}/cover`), {
    params: Promise.resolve({ code }),
  });

describe('/i/[code]/cover', () => {
  const originalFetch = global.fetch;

  // sharp가 테스트 워커에서 처음 로드될 때 느려질 수 있어 여유를 둔다.
  jest.setTimeout(20_000);

  beforeEach(() => {
    jest.clearAllMocks();
    resolveShortCodeMock.mockResolvedValue('data-json-file-id');
    loadGuestPayloadMock.mockResolvedValue({
      status: 'ok',
      payload: {
        shareUrl: { urlImage: ['share-image-file-1'], images: [] },
        blocks: [],
        bgm: null,
        mainPoster: { version: '1', objects: [] },
      },
      checklistStorageScope: 'scope',
      warnings: [],
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('짧은 링크의 공유 썸네일로 카드를 그린다', async () => {
    global.fetch = jest.fn(
      async () =>
        new Response(
          new Uint8Array(
            await sharp({
              create: {
                width: 600,
                height: 315,
                channels: 3,
                background: '#345',
              },
            })
              .jpeg()
              .toBuffer()
          ),
          { status: 200 }
        )
    ) as unknown as typeof fetch;

    const response = await call('rvnB');

    expect(resolveShortCodeMock).toHaveBeenCalledWith('rvnB');
    expect(loadGuestPayloadMock).toHaveBeenCalledWith('data-json-file-id');
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
  });

  it('코드를 풀지 못하면 기본 OG 이미지로 넘긴다', async () => {
    resolveShortCodeMock.mockResolvedValue(null);
    global.fetch = jest.fn() as unknown as typeof fetch;

    const response = await call('missing');

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'https://invia.co.kr/opengraph-image.png'
    );
    expect(loadGuestPayloadMock).not.toHaveBeenCalled();
  });
});
