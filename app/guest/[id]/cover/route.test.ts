/**
 * @jest-environment node
 */

import sharp from 'sharp';

const loadGuestInvitationMock = jest.fn();

jest.mock('@/app/guest/[id]/server/loadGuestInvitation', () => ({
  getGuestAudienceSlug: (value?: string) => value,
  loadGuestInvitation: (id: string, audience?: string | null) =>
    loadGuestInvitationMock(id, audience),
}));

import { GET } from './route';

const payloadWithPoster = {
  shareUrl: { urlImage: [], images: [] },
  blocks: [],
  bgm: null,
  mainPoster: { version: '1', objects: [], thumbnailFileId: 'poster-file-12345' },
};

const call = (id: string, query = '') =>
  GET(new Request(`https://invia.co.kr/guest/${id}/cover${query}`), {
    params: Promise.resolve({ id }),
  });

describe('/guest/[id]/cover', () => {
  const originalFetch = global.fetch;

  // sharp가 테스트 워커에서 처음 로드될 때 느려질 수 있어 여유를 둔다.
  jest.setTimeout(20_000);

  beforeEach(() => {
    jest.clearAllMocks();
    loadGuestInvitationMock.mockResolvedValue({
      status: 'ok',
      payload: payloadWithPoster,
      checklistStorageScope: 'scope',
      warnings: [],
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('표지를 1200×630 JPEG 카드로 그린다', async () => {
    global.fetch = jest.fn(
      async () =>
        new Response(
          new Uint8Array(
            await sharp({
              create: {
                width: 300,
                height: 520,
                channels: 3,
                background: '#c8a',
              },
            })
              .webp()
              .toBuffer()
          ),
          { status: 200 }
        )
    ) as unknown as typeof fetch;

    const response = await call('guest-file-123');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
    const image = await sharp(
      Buffer.from(await response.arrayBuffer())
    ).metadata();
    expect(image.width).toBe(1200);
    expect(image.height).toBe(630);
    expect(loadGuestInvitationMock).toHaveBeenCalledWith(
      'guest-file-123',
      undefined
    );
  });

  it('그룹 링크(?to=)는 같은 그룹 데이터로 카드를 만든다', async () => {
    global.fetch = jest.fn(
      async () =>
        new Response(
          new Uint8Array(
            await sharp({
              create: {
                width: 400,
                height: 600,
                channels: 3,
                background: '#888',
              },
            })
              .png()
              .toBuffer()
          ),
          { status: 200 }
        )
    ) as unknown as typeof fetch;

    await call('guest-file-123', '?to=family');

    expect(loadGuestInvitationMock).toHaveBeenCalledWith(
      'guest-file-123',
      'family'
    );
  });

  it('비공개 초대장은 기본 OG 이미지로 넘긴다', async () => {
    loadGuestInvitationMock.mockResolvedValue({ status: 'private' });
    global.fetch = jest.fn() as unknown as typeof fetch;

    const response = await call('private-id');

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'https://invia.co.kr/opengraph-image.png'
    );
  });
});
