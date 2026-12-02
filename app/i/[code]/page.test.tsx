/**
 * @jest-environment node
 */

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { DEFAULT_TITLE } from '@/shared/utils/shareUrlDefaults';

import ShortGuestPage, { generateMetadata } from './page';

const notFoundMock = jest.fn(() => {
  throw new Error('NEXT_NOT_FOUND');
});

jest.mock('next/navigation', () => ({
  notFound: () => notFoundMock(),
}));

const resolveShortCodeMock = jest.fn();

jest.mock('@/app/api/short-url/_lib/shortUrlStore', () => ({
  isShortUrlStoreConfigured: () => true,
  resolveShortCode: (code: string) => resolveShortCodeMock(code),
}));

jest.mock('@/app/api/drive/_lib/audienceLinkStore', () => ({
  readAudienceVisibility: async () => null,
}));

const loadGuestPayloadMock = jest.fn();

jest.mock('@/app/guest/[id]/server/loadGuestPayload', () => ({
  loadGuestPayload: (id: string) => loadGuestPayloadMock(id),
}));

const guestInvitationViewMock = jest.fn((props: unknown) => {
  return React.createElement(
    'div',
    { 'data-testid': 'short-guest-view' },
    JSON.stringify(props)
  );
});

jest.mock('@/app/guest/[id]/components/GuestInvitationView', () => ({
  __esModule: true,
  default: (props: unknown) => guestInvitationViewMock(props),
}));

const payload = {
  shareUrl: {
    urlTitle: 'Short URL Title',
    urlDescription: 'Short URL Description',
    urlImage: ['image-file-id'],
  },
  blocks: [],
  bulkData: {},
  bgm: null,
  mainPoster: {},
};

describe('ShortGuestPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resolveShortCodeMock.mockResolvedValue('data-json-file-id');
    loadGuestPayloadMock.mockResolvedValue({
      status: 'ok',
      payload,
      checklistStorageScope: 'invitation-scope',
      warnings: [],
    });
  });

  it('resolves short code and renders guest invitation directly', async () => {
    const pageElement = await ShortGuestPage({
      params: Promise.resolve({ code: 'aB7kQ2x' }),
    });
    const html = renderToStaticMarkup(pageElement);

    expect(resolveShortCodeMock).toHaveBeenCalledWith('aB7kQ2x');
    expect(loadGuestPayloadMock).toHaveBeenCalledWith('data-json-file-id');
    expect(guestInvitationViewMock).toHaveBeenCalledWith({
      payload,
      mode: 'guest',
      checklistStorageScope: 'invitation-scope',
    });
    expect(html).toContain('data-testid="short-guest-view"');
    expect(notFoundMock).not.toHaveBeenCalled();
  });

  it('renders a preload link for the main poster image when thumbnailFileId is present', async () => {
    loadGuestPayloadMock.mockResolvedValue({
      status: 'ok',
      payload: {
        ...payload,
        mainPoster: {
          thumbnailFileId: 'poster-file-12345',
        },
      },
      warnings: [],
    });

    const pageElement = await ShortGuestPage({
      params: Promise.resolve({ code: 'aB7kQ2x' }),
    });
    const html = renderToStaticMarkup(pageElement);

    expect(html).toContain('rel="preload"');
    expect(html).toContain('as="image"');
    expect(html).toContain(
      'https://lh3.googleusercontent.com/d/poster-file-12345'
    );
  });


  it('does not render preload link when thumbnailFileId is null or missing', async () => {
    loadGuestPayloadMock.mockResolvedValue({
      status: 'ok',
      payload: {
        ...payload,
        mainPoster: {
          thumbnailFileId: null,
        },
      },
      warnings: [],
    });

    const pageElement = await ShortGuestPage({
      params: Promise.resolve({ code: 'aB7kQ2x' }),
    });
    const html = renderToStaticMarkup(pageElement);

    expect(html).not.toContain('rel="preload"');
  });

  it('returns notFound when short code cannot be resolved', async () => {
    resolveShortCodeMock.mockResolvedValue(null);

    await expect(
      ShortGuestPage({
        params: Promise.resolve({ code: 'missing' }),
      })
    ).rejects.toThrow('NEXT_NOT_FOUND');

    expect(loadGuestPayloadMock).not.toHaveBeenCalled();
  });

  it('게스트 데이터가 일시적으로 준비되지 않으면 재시도 안내를 렌더링한다', async () => {
    loadGuestPayloadMock.mockResolvedValue({
      status: 'unavailable',
      reason: 'fetch_timeout',
    });

    const pageElement = await ShortGuestPage({
      params: Promise.resolve({ code: 'aB7kQ2x' }),
    });
    const html = renderToStaticMarkup(pageElement);

    expect(html).toContain('초대장을 불러오지 못했어요');
    expect(html).toContain('다시 시도하기');
    expect(html).toContain('href="/i/aB7kQ2x"');
    expect(notFoundMock).not.toHaveBeenCalled();
    expect(guestInvitationViewMock).not.toHaveBeenCalled();
  });

  it('generates metadata from the resolved guest payload', async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ code: 'aB7kQ2x' }),
    });

    expect(metadata).toMatchObject({
      title: 'Short URL Title',
      description: 'Short URL Description',
      robots: {
        index: false,
        follow: false,
        nocache: true,
      },
      openGraph: {
        title: 'Short URL Title',
        description: 'Short URL Description',
        images: 'https://lh3.googleusercontent.com/d/image-file-id',
      },
    });
    expect(loadGuestPayloadMock).toHaveBeenCalledWith('data-json-file-id');
  });

  it('예전 링크 기본값 대신 카카오 제목을 짧은 링크의 OG에 사용한다', async () => {
    loadGuestPayloadMock.mockResolvedValue({
      status: 'ok',
      payload: {
        ...payload,
        shareUrl: { ...payload.shareUrl, title: '카카오 제목', urlTitle: DEFAULT_TITLE },
      },
      warnings: [],
    });

    const metadata = await generateMetadata({
      params: Promise.resolve({ code: 'aB7kQ2x' }),
    });

    expect(metadata).toMatchObject({
      title: '카카오 제목',
      openGraph: { title: '카카오 제목' },
      twitter: { title: '카카오 제목' },
    });
  });

  it('공유 썸네일이 없으면 표지를 짧은 링크 카드 주소로 넘긴다', async () => {
    loadGuestPayloadMock.mockResolvedValue({
      status: 'ok',
      warnings: [],
      payload: {
        ...payload,
        shareUrl: { ...payload.shareUrl, urlImage: [] },
        mainPoster: { thumbnailFileId: 'poster-file-12345' },
      },
    });

    const metadata = await generateMetadata({
      params: Promise.resolve({ code: 'aB7kQ2x' }),
    });

    expect(metadata.openGraph?.images).toBe('/i/aB7kQ2x/cover');
  });
});
