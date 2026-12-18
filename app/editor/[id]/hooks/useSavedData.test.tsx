import { renderHook, waitFor } from '@testing-library/react';

import { getSavedAudioFileId } from '@/features/invitation/save/savedAudioFiles';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';
import { DEFAULT_TITLE } from '@/shared/utils/shareUrlDefaults';

import { fetchAudioFiles } from '../utils/fetchFile';

import {
  mappedAudio,
  olderAudio,
  savedAudioResponse,
} from './fixtures/savedAudio';
import { useSavedData } from './useSavedData';

jest.mock('../utils/fetchFile', () => ({
  fetchAudioFiles: jest.fn(),
}));

describe('다시 편집할 때 저장된 사용자 음원 복원', () => {
  const originalFetch = global.fetch;
  const mockFetch = jest.fn();
  const mockFetchAudio = jest.mocked(fetchAudioFiles);

  beforeEach(() => {
    mockFetch.mockReset();
    global.fetch = mockFetch;
    mockFetchAudio.mockReset();
    mockFetchAudio.mockImplementation(async files =>
      files.map(({ id, name, mimeType }) => ({
        id,
        file: new File([id], name, { type: mimeType }),
      }))
    );
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  function openSavedInvitation(savedFileId?: string | null) {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => savedAudioResponse(savedFileId),
    });
    return renderHook(() => useSavedData('audience-invitation', 'aud_family'));
  }

  it('저장된 배경 효과 블록을 제거하고 공통 스타일에서 입자와 오프닝을 복원한다', async () => {
    const data = savedAudioResponse(null);
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        ...data,
        config: {
          ...data.config,
          blocks: [
            {
              id: 'legacy-effects',
              type: 'wedding',
              component: 'visualEffects',
              props: { effect: 'petals', showEnvelopeIntro: true },
            },
          ],
        },
      }),
    });
    const { result } = renderHook(() => useSavedData('invitation', 'aud_family'));

    await waitFor(() => expect(result.current.savedData).not.toBeNull());
    const { blocks, bulkData } = result.current.savedData!;
    expect(blocks).toEqual([]);
    expect(
      resolveInvitationEffects(bulkData.invitationEffects, blocks)
    ).toMatchObject({ opening: 'envelope', ambient: [{ effect: 'petals' }] });
  });

  it('폴더의 첫 음원보다 저장된 복사본의 음원을 우선한다', async () => {
    const { result } = openSavedInvitation(mappedAudio.id);

    await waitFor(() =>
      expect(result.current.savedData?.bgm.bgmFile?.name).toBe(mappedAudio.name)
    );
    expect(mockFetchAudio).toHaveBeenCalledWith(
      [mappedAudio],
      expect.any(AbortSignal)
    );
    const bgmFile = result.current.savedData!.bgm.bgmFile;
    expect(getSavedAudioFileId(bgmFile, 'audio-folder')).toBe(mappedAudio.id);
    expect(getSavedAudioFileId(bgmFile, 'another-folder')).toBeNull();
  });

  it.each([undefined, null])(
    '저장된 음원 ID가 %s이면 예전 방식으로 첫 음원을 복원한다',
    async savedFileId => {
      const { result } = openSavedInvitation(savedFileId);

      await waitFor(() =>
        expect(result.current.savedData?.bgm.bgmFile?.name).toBe(
          olderAudio.name
        )
      );
      expect(
        getSavedAudioFileId(
          result.current.savedData!.bgm.bgmFile,
          'audio-folder'
        )
      ).toBe(olderAudio.id);
    }
  );

  it('저장된 음원이 사라진 경우 다른 음원으로 바꾸지 않는다', async () => {
    const { result } = openSavedInvitation('removed-audio');

    await waitFor(() =>
      expect(result.current.savedData?.bgm.bgmFile).toBeNull()
    );
    expect(mockFetchAudio).not.toHaveBeenCalled();
  });

  it.each([
    [undefined, true, 0.2],
    [{}, true, 0.2],
    [{ isLoop: false, volume: 0.6 }, false, 0.6],
  ])(
    '구형 초대장 음악 설정 %j를 기존 블록과 합쳐 복원한다',
    async (bgm, isLoop, volume) => {
      const data = savedAudioResponse(mappedAudio.id);
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({
          ...data,
          config: {
            bgm,
            blocks: [
              {
                id: 'old-music',
                type: 'wedding',
                component: 'bgm',
                props: { ...data.config.bgm, isLoop: true },
              },
            ],
          },
        }),
      });
      const { result } = renderHook(() =>
        useSavedData('invitation', 'aud_family')
      );

      await waitFor(() =>
        expect(result.current.savedData?.bgm.bgmFile?.name).toBe(mappedAudio.name)
      );
      expect(result.current.savedData?.blocks).toEqual([]);
      expect(result.current.savedData?.bgm.bgmInfo).toMatchObject({
        selectedBgmId: 'user-bgm',
        userBgmFileId: mappedAudio.id,
        isLoop,
        volume,
      });
    }
  );

  it('구형 저장본의 명시적인 음악 없음은 음악 블록보다 우선한다', async () => {
    const data = savedAudioResponse(mappedAudio.id);
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        ...data,
        config: {
          bgm: { selectedBgmId: null, volume: 0.65 },
          blocks: [
            {
              id: 'old-music',
              type: 'wedding',
              component: 'bgm',
              props: { ...data.config.bgm, isLoop: true },
            },
          ],
        },
      }),
    });
    const { result } = renderHook(() => useSavedData('invitation', 'aud_family'));

    await waitFor(() =>
      expect(result.current.savedData?.bgm).toMatchObject({
        bgmFile: null,
        bgmInfo: {
          selectedBgmId: null,
          isLoop: false,
          volume: 0.65,
          userBgmFileId: null,
        },
      })
    );
    expect(result.current.savedData?.blocks).toEqual([]);
    expect(mockFetchAudio).not.toHaveBeenCalled();
  });

  it('사용자 음원을 지운 후 다시 열면 폴더에 남아 있는 이전 곡을 복원하지 않는다', async () => {
    const data = savedAudioResponse(null);
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        ...data,
        config: {
          ...data.config,
          bgm: { ...data.config.bgm, selectedBgmId: null, userBgmTitle: null },
        },
      }),
    });
    const { result } = renderHook(() =>
      useSavedData('audience-invitation', 'aud_family')
    );
    await waitFor(() =>
      expect(result.current.savedData?.bgm.bgmFile).toBeNull()
    );
    expect(mockFetchAudio).not.toHaveBeenCalled();
  });

  it('저장된 아기 소개에서 실제로 존재하는 생일의 구분자 공백만 정리한다', async () => {
    const data = savedAudioResponse(null);
    const birthdays = ['2025. 08. 11', '2025.08.11', '2025. 02. 29', ''];
    const blocks = birthdays.map((birthday, index) => ({
      id: `child-${index}`,
      type: 'firstBirthday',
      component: 'myChild',
      props: { birthday, name: '민준' },
    }));
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        ...data,
        config: { ...data.config, blocks },
        audios: { files: [] },
      }),
    });
    const { result } = renderHook(() => useSavedData('invitation', 'aud_family'));
    await waitFor(() =>
      expect(result.current.savedData?.blocks).toEqual(
        blocks.map((block, index) =>
          index === 0
            ? { ...block, props: { ...block.props, birthday: '2025.08.11' } }
            : block
        )
      )
    );
  });

  it.each([
    [undefined, ''],
    ['raw', DEFAULT_TITLE],
  ])(
    '제목 저장 형식 %s에 맞춰 직접 입력한 값과 예전 기본 문구를 구분한다',
    async (titleFormat, expected) => {
      const data = savedAudioResponse(null);
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({
          ...data,
          config: {
            ...data.config,
            shareUrl: { titleFormat, title: DEFAULT_TITLE, urlTitle: ' 링크 제목 ' },
          },
          audios: { files: [] },
        }),
      });

      const { result } = renderHook(() => useSavedData('invitation', 'aud_family'));

      await waitFor(() =>
        expect(result.current.savedData?.shareUrl).toMatchObject({
          titleFormat: 'raw',
          title: expected,
          urlTitle: ' 링크 제목 ',
        })
      );
    }
  );
});
