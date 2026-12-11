/**
 * @jest-environment node
 */

jest.mock('@/app/api/drive/_lib/ensureWorkspace', () => ({
  DriveHttpError: class DriveHttpError extends Error {
    status: number;
    details: unknown;

    constructor(message: string, status: number, details?: unknown) {
      super(message);
      this.name = 'DriveHttpError';
      this.status = status;
      this.details = details;
    }
  },
}));

jest.mock('@/app/api/drive/_lib/ensureInvitationMetaFile', () => ({
  loadInvitationMeta: jest.fn(),
  upsertInvitationMeta: jest.fn(),
}));

jest.mock('@/app/api/short-url/_lib/shortUrlStore', () => ({
  getOrCreateShortCode: jest.fn(),
}));
jest.mock('@/app/api/drive/_lib/invitationAudiences', () => ({
  getDefaultShareVisibility: jest.fn(),
  getOwnedAudienceLink: jest.fn(),
  updateAudienceLinkTarget: jest.fn(),
}));

jest.mock('@/app/api/drive/_lib/getSaveDataFetch', () => ({
  downloadFiles: jest.fn(),
}));

import { GET, POST } from '@/app/api/drive/shareUrl/route';
import { DEFAULT_TITLE } from '@/shared/utils/shareUrlDefaults';
import {
  loadInvitationMeta,
  upsertInvitationMeta,
} from '@/app/api/drive/_lib/ensureInvitationMetaFile';
import { downloadFiles } from '@/app/api/drive/_lib/getSaveDataFetch';
import { getOrCreateShortCode } from '@/app/api/short-url/_lib/shortUrlStore';
import {
  getDefaultShareVisibility,
  getOwnedAudienceLink,
  updateAudienceLinkTarget,
} from '@/app/api/drive/_lib/invitationAudiences';

const shareData = {
  title: '초대장',
  description: '초대합니다',
  imageFileId: 'image-file-id',
  showLocationButton: false,
  invitationUrl: '/guest/data-json-file-id',
};

describe('shareUrl route', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    (downloadFiles as jest.Mock).mockResolvedValue({ bulkData: {} });
    (getOrCreateShortCode as jest.Mock).mockResolvedValue({
      shortCode: 'aB7kQ2x',
      guestPath: '/i/aB7kQ2x',
    });
  });

  it.each(['private', 'pending'] as const)(
    '기본 초대장이 %s이면 카카오 공유용 카드 대신 최신 상태를 반환한다',
    async visibility => {
      (loadInvitationMeta as jest.Mock).mockResolvedValue({
        payload: { published: true, dataJsonFileId: 'root-data', kakaoShare: shareData },
      });
      jest.mocked(getDefaultShareVisibility).mockResolvedValue(visibility);
      const response = await GET(new Request(
        'http://localhost/api/drive/shareUrl?invitationFolderId=root&intent=share'
      ));
      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({ ok: false, visibility });
      expect(getDefaultShareVisibility).toHaveBeenCalledWith('root', 'root-data', true);
      expect(downloadFiles).not.toHaveBeenCalled();
    }
  );

  it('카카오와 SMS에서 빈 공유 제목을 행사명으로 채운다', async () => {
    jest.mocked(getDefaultShareVisibility).mockResolvedValue('public');
    (loadInvitationMeta as jest.Mock).mockResolvedValue({
      payload: { published: true, dataJsonFileId: 'root', kakaoShare: { ...shareData, title: DEFAULT_TITLE } },
    });
    (downloadFiles as jest.Mock).mockResolvedValue({ bulkData: {}, blocks: [
      { component: 'closingComment', props: { eventName: '연말 식탁' } },
    ] });
    const base = 'http://localhost/api/drive/shareUrl?invitationFolderId=root';
    const kakao = await GET(new Request(base + '&intent=share'));
    expect(await kakao.json()).toMatchObject({ data: { title: '연말 식탁' } });
    const sms = await GET(new Request(base + '&intent=sms'));
    expect(await sms.json()).toEqual({ message: '연말 식탁에 초대합니다.' });
  });

  it('카카오 카드가 없는 공개 초대장은 저장된 행사명으로 문자 초안을 준비한다', async () => {
    jest.mocked(getDefaultShareVisibility).mockResolvedValue('public');
    (loadInvitationMeta as jest.Mock).mockResolvedValue({ payload: { dataJsonFileId: 'root', published: true } });
    (downloadFiles as jest.Mock).mockResolvedValue({ bulkData: {}, blocks: [
      { component: 'coupleIntroduction', props: { brideFirst: true, bride: '민서', groom: '지훈' } },
    ] });
    const response = await GET(new Request('http://localhost/api/drive/shareUrl?invitationFolderId=root&intent=sms'));
    expect(await response.json()).toEqual({ message: '민서·지훈 결혼식에 초대합니다.' });
  });

  it('직접 쓴 공유 제목은 문구를 덧붙이지 않고 문자에 그대로 쓴다', async () => {
    jest.mocked(getDefaultShareVisibility).mockResolvedValue('public');
    (loadInvitationMeta as jest.Mock).mockResolvedValue({ payload: { dataJsonFileId: 'root' } });
    (downloadFiles as jest.Mock).mockResolvedValue({ bulkData: {}, shareUrl: { urlTitle: '함께 축하해 주세요 💐' } });
    const response = await GET(new Request('http://localhost/api/drive/shareUrl?invitationFolderId=root&intent=sms'));
    expect(await response.json()).toEqual({ message: '함께 축하해 주세요 💐' });
  });

  it.each(['private', 'pending'] as const)('공개 상태가 %s이면 문자 초안 없이 반환한다', async state => {
    jest.mocked(getDefaultShareVisibility).mockResolvedValue(state);
    const response = await GET(new Request('http://localhost/api/drive/shareUrl?invitationFolderId=root&intent=sms'));
    expect(response.status).toBe(409);
    expect(downloadFiles).not.toHaveBeenCalled();
  });

  it('하객 그룹 저장 시 초대장 대표 URL에 대상을 붙이고 별도 짧은 링크를 발급하지 않는다', async () => {
    const guestUrl = 'http://localhost/i/aB7kQ2x?to=family';
    jest.mocked(getOwnedAudienceLink).mockResolvedValue({
      rootFolderId: 'root-folder',
      rootDataJsonFileId: 'root-data-file',
      requestId: 'claim-key',
      guestUrl,
      visibility: 'private',
      published: false,
      group: {
        folderId: 'group-folder',
        invitationUuid: 'aud_group',
        name: '가족',
        slug: 'family',
      },
    });
    jest.mocked(updateAudienceLinkTarget).mockResolvedValue('group-data-file');
    jest.mocked(upsertInvitationMeta).mockResolvedValue({
      metaFileId: 'meta-group-file',
      reused: true,
      payload: {
        version: 1,
        published: false,
        updatedAt: '2026-11-18T00:00:00Z',
        guestUrl,
        dataJsonFileId: 'group-data-file',
        kakaoShare: { ...shareData, invitationUrl: guestUrl },
      },
    });

    const response = await POST(
      new Request('http://localhost/api/drive/shareUrl', {
        method: 'POST',
        body: JSON.stringify({
          invitationFolderId: 'group-folder',
          dataJsonFileId: 'group-data-file',
          shareData,
        }),
      })
    );

    expect(await response.json()).toMatchObject({
      ok: true,
      guestUrl,
      shortCode: null,
    });
    expect(upsertInvitationMeta).toHaveBeenCalledWith(
      'group-folder',
      expect.objectContaining({
        guestUrl,
        dataJsonFileId: 'group-data-file',
        kakaoShare: expect.objectContaining({ invitationUrl: guestUrl }),
      })
    );
    expect(getOrCreateShortCode).not.toHaveBeenCalled();
  });

  it('하객 그룹 공유는 메타데이터가 오래돼도 현재 그룹의 일정으로 개인정보를 가린다', async () => {
    const guestUrl = 'http://localhost/i/aB7kQ2x?to=family';
    jest.mocked(getOwnedAudienceLink).mockResolvedValue({
      rootFolderId: 'root-folder',
      rootDataJsonFileId: 'root-data-file',
      requestId: 'claim-key',
      guestUrl,
      visibility: 'public',
      published: true,
      group: {
        folderId: 'group-folder',
        invitationUuid: 'aud_group',
        name: '가족',
        slug: 'family',
      },
    });
    jest.mocked(updateAudienceLinkTarget).mockResolvedValue('current-group-data');
    (loadInvitationMeta as jest.Mock).mockResolvedValue({
      metaFileId: 'group-meta',
      payload: { dataJsonFileId: 'old-data', kakaoShare: shareData },
    });
    (downloadFiles as jest.Mock).mockImplementation(async id => ({
      shareUrl: { titleFormat: 'raw', title: '', urlTitle: '가족용 링크 제목' },
      bulkData:
        id === 'current-group-data'
          ? { invitationPrivacy: { enabled: true, eventDate: '', fields: ['name'] } }
          : {},
      blocks: [
        {
          id: 'calendar',
          type: 'wedding',
          component: 'calendar',
          props: { date: '2000-01-01' },
        },
      ],
    }));

    const response = await GET(new Request(
      'http://localhost/api/drive/shareUrl?invitationFolderId=group-folder'
    ));
    expect(await response.json()).toMatchObject({
      data: { title: '', description: '', invitationUrl: guestUrl },
      dataJsonFileId: 'current-group-data',
    });
    const sms = await GET(new Request(
      'http://localhost/api/drive/shareUrl?invitationFolderId=group-folder&intent=sms'
    ));
    expect(await sms.json()).toEqual({ message: DEFAULT_TITLE });
    expect(downloadFiles).toHaveBeenLastCalledWith('current-group-data');
  });

  it('공유 데이터를 meta.json에 저장한다', async () => {
    const shortShareData = {
      ...shareData,
      invitationUrl: 'http://localhost/i/aB7kQ2x',
    };

    (upsertInvitationMeta as jest.Mock).mockResolvedValue({
      metaFileId: 'meta-file-id',
      payload: {
        version: 1,
        published: false,
        guestUrl: 'http://localhost/i/aB7kQ2x',
        dataJsonFileId: 'data-json-file-id',
        kakaoShare: shortShareData,
        updatedAt: '2026-06-10T10:00:00.000Z',
      },
    });

    const req = new Request('http://localhost/api/drive/shareUrl', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invitationFolderId: 'invitation-folder-id',
        dataJsonFileId: 'data-json-file-id',
        shareData,
      }),
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual({
      ok: true,
      metaFileId: 'meta-file-id',
      shareUrlFileId: 'meta-file-id',
      data: shortShareData,
      guestUrl: 'http://localhost/i/aB7kQ2x',
      dataJsonFileId: 'data-json-file-id',
      shortCode: 'aB7kQ2x',
    });
    expect(getOrCreateShortCode).toHaveBeenCalledWith(
      'invitation-folder-id',
      'data-json-file-id'
    );
    expect(upsertInvitationMeta).toHaveBeenCalledWith('invitation-folder-id', {
      kakaoShare: shortShareData,
      guestUrl: 'http://localhost/i/aB7kQ2x',
      dataJsonFileId: 'data-json-file-id',
    });
  });

  it('짧은 URL 생성이 비활성화되면 기존 긴 URL로 저장한다', async () => {
    (getOrCreateShortCode as jest.Mock).mockResolvedValue(null);
    (upsertInvitationMeta as jest.Mock).mockResolvedValue({
      metaFileId: 'meta-file-id',
      payload: {
        version: 1,
        published: false,
        guestUrl: 'http://localhost/guest/data-json-file-id',
        dataJsonFileId: 'data-json-file-id',
        kakaoShare: {
          ...shareData,
          invitationUrl: 'http://localhost/guest/data-json-file-id',
        },
        updatedAt: '2026-06-10T10:00:00.000Z',
      },
    });

    const req = new Request('http://localhost/api/drive/shareUrl', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invitationFolderId: 'invitation-folder-id',
        dataJsonFileId: 'data-json-file-id',
        shareData,
      }),
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual({
      ok: true,
      metaFileId: 'meta-file-id',
      shareUrlFileId: 'meta-file-id',
      data: {
        ...shareData,
        invitationUrl: 'http://localhost/guest/data-json-file-id',
      },
      guestUrl: 'http://localhost/guest/data-json-file-id',
      dataJsonFileId: 'data-json-file-id',
      shortCode: null,
    });
    expect(upsertInvitationMeta).toHaveBeenCalledWith('invitation-folder-id', {
      kakaoShare: {
        ...shareData,
        invitationUrl: 'http://localhost/guest/data-json-file-id',
      },
      guestUrl: 'http://localhost/guest/data-json-file-id',
      dataJsonFileId: 'data-json-file-id',
    });
  });

  it('meta.json의 공유 데이터를 조회한다', async () => {
    (loadInvitationMeta as jest.Mock).mockResolvedValue({
      metaFileId: 'meta-file-id',
      payload: {
        version: 1,
        published: false,
        guestUrl: '/guest/data-json-file-id',
        dataJsonFileId: 'data-json-file-id',
        kakaoShare: shareData,
        updatedAt: '2026-06-10T10:00:00.000Z',
      },
    });

    const req = new Request(
      'http://localhost/api/drive/shareUrl?invitationFolderId=invitation-folder-id'
    );

    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual({
      ok: true,
      metaFileId: 'meta-file-id',
      shareUrlFileId: 'meta-file-id',
      data: {
        ...shareData,
        invitationUrl: 'http://localhost/guest/data-json-file-id',
      },
      guestUrl: 'http://localhost/guest/data-json-file-id',
      dataJsonFileId: 'data-json-file-id',
    });
    expect(loadInvitationMeta).toHaveBeenCalledWith('invitation-folder-id');
  });

  it('예전에 저장한 기본 카카오 제목은 저장된 링크 제목으로 대체한다', async () => {
    jest.mocked(getDefaultShareVisibility).mockResolvedValue('public');
    jest.mocked(loadInvitationMeta).mockResolvedValue({
      metaFileId: 'meta-file-id',
      payload: {
        version: 1,
        published: true,
        guestUrl: '/guest/data-json-file-id',
        dataJsonFileId: 'data-json-file-id',
        kakaoShare: { ...shareData, title: DEFAULT_TITLE },
        updatedAt: '2026-11-23T00:00:00Z',
      },
    });
    (downloadFiles as jest.Mock).mockResolvedValue({
      bulkData: {},
      shareUrl: { title: DEFAULT_TITLE, urlTitle: '링크 제목' },
    });

    const response = await GET(
      new Request(
        'http://localhost/api/drive/shareUrl?invitationFolderId=root&intent=share'
      )
    );

    expect(response.status).toBe(200);
    expect((await response.json()).data).toMatchObject({ title: '링크 제목' });
  });

  it('조회 시 kakaoShare URL이 루트 도메인이면 meta guestUrl로 보정한다', async () => {
    const rootShareData = {
      ...shareData,
      invitationUrl: 'https://invia.co.kr',
    };
    (loadInvitationMeta as jest.Mock).mockResolvedValue({
      metaFileId: 'meta-file-id',
      payload: {
        version: 1,
        published: true,
        guestUrl: '/i/aB7k',
        dataJsonFileId: 'data-json-file-id',
        kakaoShare: rootShareData,
        updatedAt: '2026-06-10T10:00:00.000Z',
      },
    });

    const req = new Request(
      'http://localhost/api/drive/shareUrl?invitationFolderId=invitation-folder-id'
    );

    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual({
      ok: true,
      metaFileId: 'meta-file-id',
      shareUrlFileId: 'meta-file-id',
      data: {
        ...rootShareData,
        invitationUrl: 'http://localhost/i/aB7k',
      },
      guestUrl: 'http://localhost/i/aB7k',
      dataJsonFileId: 'data-json-file-id',
    });
  });

  it('조회 시 저장된 URL이 모두 루트면 dataJsonFileId로 긴 guest URL을 복구한다', async () => {
    const rootShareData = {
      ...shareData,
      invitationUrl: 'https://invia.co.kr/',
    };
    (loadInvitationMeta as jest.Mock).mockResolvedValue({
      metaFileId: 'meta-file-id',
      payload: {
        version: 1,
        published: true,
        guestUrl: 'https://invia.co.kr',
        dataJsonFileId: 'data-json-file-id',
        kakaoShare: rootShareData,
        updatedAt: '2026-06-10T10:00:00.000Z',
      },
    });

    const req = new Request(
      'http://localhost/api/drive/shareUrl?invitationFolderId=invitation-folder-id'
    );

    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual({
      ok: true,
      metaFileId: 'meta-file-id',
      shareUrlFileId: 'meta-file-id',
      data: {
        ...rootShareData,
        invitationUrl: 'http://localhost/guest/data-json-file-id',
      },
      guestUrl: 'http://localhost/guest/data-json-file-id',
      dataJsonFileId: 'data-json-file-id',
    });
  });

  it('meta.json에 공유 데이터가 없으면 404를 반환한다', async () => {
    (loadInvitationMeta as jest.Mock).mockResolvedValue({
      metaFileId: 'meta-file-id',
      payload: {
        version: 1,
        published: false,
        guestUrl: null,
        dataJsonFileId: null,
        kakaoShare: null,
        updatedAt: '2026-06-10T10:00:00.000Z',
      },
    });

    const req = new Request(
      'http://localhost/api/drive/shareUrl?invitationFolderId=invitation-folder-id'
    );

    const res = await GET(req);
    const json = await res.json();

    expect(res.status).toBe(404);
    expect(json).toEqual({
      ok: false,
      error: 'share data not found in meta.json',
    });
  });

  it('행사가 지난 뒤 새 카카오 공유에 이름·썸네일·지도 정보를 넣지 않는다', async () => {
    (loadInvitationMeta as jest.Mock).mockResolvedValue({
      metaFileId: 'meta-file-id',
      payload: {
        dataJsonFileId: 'data-json-file-id',
        kakaoShare: {
          ...shareData,
          title: '김민준의 초대장',
          titleInput: '김민준의 초대장',
          showLocationButton: true,
          locationInfo: { placeName: '장소', lat: 37, lng: 127 },
        },
      },
    });
    (downloadFiles as jest.Mock).mockResolvedValue({
      shareUrl: { titleFormat: 'raw', title: '', urlTitle: '김민준의 초대장' },
      bulkData: {
        invitationPrivacy: {
          enabled: true,
          eventDate: '2000-01-01',
          fields: ['name', 'media', 'location'],
        },
      },
    });

    const res = await GET(new Request(
      'http://localhost/api/drive/shareUrl?invitationFolderId=invitation-folder-id'
    ));
    expect(res.status).toBe(200);
    expect((await res.json()).data).toEqual({
      title: '',
      description: '',
      showLocationButton: false,
      invitationUrl: 'http://localhost/guest/data-json-file-id',
    });
  });
});
