/**
 * @jest-environment node
 */

import sharp from 'sharp';

import {
  GUEST_SHARE_CARD_SIZE,
  guestShareImageUrl,
  renderGuestShareCard,
  resolveGuestShareImageSource,
} from './guestShareCard';

import type { GuestInvitationResult } from './loadGuestInvitation';
import type { NormalizedGuestPayload } from '../validation/parseGuestPayload';

const DRIVE_ID = '1HKpQT-Xe-d6Ob1nNosAiS9zXPpBkQZvE';

const basePayload = (
  overrides: Partial<Record<keyof NormalizedGuestPayload, unknown>> = {}
): NormalizedGuestPayload =>
  ({
    bulkData: {},
    blocks: [],
    bgm: null,
    mainPoster: { version: '1', objects: [] },
    ...overrides,
  }) as unknown as NormalizedGuestPayload;

const posterWebp = () =>
  sharp({
    create: {
      width: 300,
      height: 520,
      channels: 3,
      background: { r: 180, g: 140, b: 120 },
    },
  })
    .webp()
    .toBuffer();

const landscapePng = async () => {
  const greenStripe = await sharp({
    create: {
      width: 100,
      height: 600,
      channels: 3,
      background: { r: 0, g: 255, b: 0 },
    },
  })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: 1600,
      height: 600,
      channels: 3,
      background: { r: 0, g: 0, b: 0 },
    },
  })
    .composite([{ input: greenStripe, left: 0, top: 0 }])
    .png()
    .toBuffer();
};

describe('resolveGuestShareImageSource', () => {
  it('이전 공개 템플릿 사진을 카드로 쓰되 개인 Drive 주소는 직접 요청하지 않는다', () => {
    const image =
      'https://lh3.googleusercontent.com/d/1st36u_ZSi8dTd750AbcK2XGNIPP2AKt4';
    const personal = `https://lh3.googleusercontent.com/d/${DRIVE_ID}`;
    const payload = basePayload({
      blocks: [{ props: { images: [personal, image] } }],
    });
    expect(resolveGuestShareImageSource(payload)).toEqual({
      kind: 'template',
      url: 'https://cdn.invia.co.kr/images/e11822cfd64176e86ebcba51.webp',
    });
  });

  it('본문의 공개 템플릿 사진만 CDN에서 가져온다', () => {
    const url = 'https://cdn.invia.co.kr/images/66522777f3298964572d8483.webp';
    const resolve = (image: string) =>
      resolveGuestShareImageSource(
        basePayload({ blocks: [{ props: { images: [image] } }] })
      );

    expect(resolve(url)).toEqual({ kind: 'template', url });
    expect(guestShareImageUrl(resolve(url)!, 'https://invia.co.kr')).toBe(url);
    expect(resolve(url + '?v=2')).toBeNull();
    expect(resolve(url.replace('.kr/', '.kr.example.com/'))).toBeNull();
    expect(resolve(url.replace('/images/', '/audio/'))).toBeNull();
  });

  it('사용자가 지정한 공유 썸네일을 가장 먼저 쓴다', () => {
    const payload = basePayload({
      shareUrl: { urlImage: [DRIVE_ID], images: ['OTHER-ID-1234567890'] },
      mainPoster: { version: '1', objects: [], thumbnailFileId: 'POSTER-ID-123456' },
    });

    expect(resolveGuestShareImageSource(payload)).toEqual({
      kind: 'drive',
      fileId: DRIVE_ID,
    });
  });

  it('공유 썸네일이 비어 있으면 초대장 표지 썸네일로 대체한다', () => {
    const payload = basePayload({
      shareUrl: { urlImage: ['', '  '], images: [] },
      mainPoster: {
        version: '1',
        objects: [],
        thumbnailFileId: 'poster-file-12345',
      },
    });

    expect(resolveGuestShareImageSource(payload)).toEqual({
      kind: 'drive',
      fileId: 'poster-file-12345',
    });
  });

  it('표지도 없으면 본문 첫 사진 블록을 쓴다', () => {
    const payload = basePayload({
      blocks: [
        { id: '1', type: 'block', component: 'greeting', props: {} },
        {
          id: '2',
          type: 'block',
          component: 'gallery',
          props: { images: ['', 'gallery-file-12345'] },
        },
        {
          id: '3',
          type: 'block',
          component: 'picture',
          props: { image: ['picture-file-12345'] },
        },
      ],
    });

    expect(resolveGuestShareImageSource(payload)).toEqual({
      kind: 'drive',
      fileId: 'gallery-file-12345',
    });
  });

  it('개인정보 설정으로 사진·표지가 가려진 초대장은 카드 이미지도 만들지 않는다', () => {
    // applyInvitationPrivacy가 사진·표지를 지운 뒤의 형태
    const payload = basePayload({
      shareUrl: { urlImage: [], images: [] },
      mainPoster: { version: '1', objects: [] },
      blocks: [
        {
          id: '2',
          type: 'block',
          component: 'gallery',
          props: {},
          privacyPlaceholder: 'photo',
        },
      ],
      activePrivacyFields: ['media', 'poster'],
    });

    expect(resolveGuestShareImageSource(payload)).toBeNull();
  });

  it('Drive 파일 ID 모양이 아닌 외부 URL은 카드 소스로 쓰지 않는다', () => {
    const payload = basePayload({
      shareUrl: { urlImage: ['https://example.com/evil.png'], images: [] },
    });

    expect(resolveGuestShareImageSource(payload)).toBeNull();
  });
});

describe('guestShareImageUrl', () => {
  it('Drive 파일은 공개 이미지 주소로 만든다', () => {
    expect(
      guestShareImageUrl(
        { kind: 'drive', fileId: DRIVE_ID },
        'https://invia.co.kr/guest/abc/cover'
      )
    ).toBe(`https://lh3.googleusercontent.com/d/${DRIVE_ID}`);
  });

  it('서비스 내부 경로는 요청 주소 기준 절대 주소로 만든다', () => {
    expect(
      guestShareImageUrl(
        { kind: 'path', path: '/samples/wedding_14/poster.png' },
        'https://invia.co.kr/guest/abc/cover'
      )
    ).toBe('https://invia.co.kr/samples/wedding_14/poster.png');
  });
});

describe('renderGuestShareCard', () => {
  const originalFetch = global.fetch;

  // sharp가 테스트 워커에서 처음 로드될 때 느려질 수 있어 여유를 둔다.
  jest.setTimeout(20_000);

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  const okResult = (payload: NormalizedGuestPayload): GuestInvitationResult => ({
    status: 'ok',
    payload,
    checklistStorageScope: 'scope',
    warnings: [],
  });

  it('같은 카드 URL이 공개에서 비공개로 바뀌어도 응답을 캐시하지 않는다', async () => {
    global.fetch = jest.fn(
      async () =>
        new Response(new Uint8Array(await posterWebp()), { status: 200 })
    ) as unknown as typeof fetch;

    const cardUrl = 'https://invia.co.kr/guest/abc/cover';
    const response = await renderGuestShareCard(
      okResult(
        basePayload({
          mainPoster: {
            version: '1',
            objects: [],
            thumbnailFileId: 'poster-file-12345',
          },
        })
      ),
      cardUrl
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
    expect(response.headers.get('cache-control')).toBe('private, no-store');

    const image = await sharp(
      Buffer.from(await response.arrayBuffer())
    ).metadata();
    expect(image.format).toBe('jpeg');
    expect(image.width).toBe(GUEST_SHARE_CARD_SIZE.width);
    expect(image.height).toBe(GUEST_SHARE_CARD_SIZE.height);

    const privateResponse = await renderGuestShareCard(
      { status: 'private' },
      cardUrl
    );

    expect(privateResponse.status).toBe(307);
    expect(privateResponse.headers.get('location')).toBe(
      'https://invia.co.kr/opengraph-image.png'
    );
    expect(privateResponse.headers.get('cache-control')).toBe(
      'private, no-store'
    );
  });

  it('1600×600 풍경형 표지는 너비와 높이 제한 안에 비율을 유지해 그린다', async () => {
    global.fetch = jest.fn(
      async () =>
        new Response(new Uint8Array(await landscapePng()), {
          status: 200,
          headers: { 'content-type': 'image/png' },
        })
    ) as unknown as typeof fetch;

    const response = await renderGuestShareCard(
      okResult(
        basePayload({
          mainPoster: {
            version: '1',
            objects: [],
            thumbnailFileId: 'landscape-file-12345',
          },
        })
      ),
      'https://invia.co.kr/guest/abc/cover'
    );

    expect(response.status).toBe(200);

    const { data, info } = await sharp(
      Buffer.from(await response.arrayBuffer())
    )
      .extract({ left: 25, top: 315, width: 1, height: 1 })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    expect(info.width).toBe(1);
    expect(data[1]).toBeGreaterThan(data[0] + 80);
    expect(data[1]).toBeGreaterThan(data[2] + 80);
  });

  it.each([
    ['비공개 초대장', { status: 'private' } as const],
    ['찾을 수 없는 초대장', { status: 'not-found', reason: 'http_not_ok' } as const],
    ['일시 오류', { status: 'unavailable', reason: 'fetch_timeout' } as const],
  ])('%s은 표지를 내보내지 않고 기본 OG 이미지로 넘긴다', async (_label, result) => {
    global.fetch = jest.fn() as unknown as typeof fetch;

    const response = await renderGuestShareCard(
      result,
      'https://invia.co.kr/guest/abc/cover'
    );

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'https://invia.co.kr/opengraph-image.png'
    );
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('초대장에 사진이 하나도 없으면 기본 OG 이미지로 넘긴다', async () => {
    global.fetch = jest.fn() as unknown as typeof fetch;

    const response = await renderGuestShareCard(
      okResult(basePayload()),
      'https://invia.co.kr/guest/abc/cover'
    );

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'https://invia.co.kr/opengraph-image.png'
    );
  });

  it('표지를 불러오지 못하면 기본 OG 이미지로 넘긴다', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    global.fetch = jest.fn(
      async () => new Response('not found', { status: 404 })
    ) as unknown as typeof fetch;

    const response = await renderGuestShareCard(
      okResult(
        basePayload({
          mainPoster: {
            version: '1',
            objects: [],
            thumbnailFileId: 'poster-file-12345',
          },
        })
      ),
      'https://invia.co.kr/guest/abc/cover'
    );

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'https://invia.co.kr/opengraph-image.png'
    );
  });
});
