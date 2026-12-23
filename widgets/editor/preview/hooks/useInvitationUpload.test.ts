import { act, renderHook } from '@testing-library/react';

import { useEditorDirtyTracker } from '@/app/editor/hooks/useEditorDirtyTracker';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import {
  DRIVE_NETWORK_USER_MESSAGE,
  DriveNetworkError,
} from '@/features/invitation/save/driveNetworkError';
import { saveInvitationFlow } from '@/features/invitation/save/saveInvitationFlow';
import { createInvitationTemplate } from '@/shared/data/invitationTemplates';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { registerPendingPhotoReplacement } from '@/shared/utils/pendingPhotoReplacement';

import { useInvitationUpload } from './useInvitationUpload';

const mockClearEditorDraft = jest.fn().mockResolvedValue(undefined);
const mockSaveEditorDraft = jest.fn().mockResolvedValue(true);
jest.mock('@/features/editor/draft/editorDraft', () => ({
  clearEditorDraft: (...args: unknown[]) => mockClearEditorDraft(...args),
  saveEditorDraft: (...args: unknown[]) => mockSaveEditorDraft(...args),
}));
jest.mock('@/features/invitation/save/saveInvitationFlow', () => ({
  ...jest.requireActual('@/features/invitation/save/saveInvitationFlow'),
  saveInvitationFlow: jest.fn(),
}));
jest.mock('@/shared/hooks/useToast', () => ({
  useToast: () => ({ success: jest.fn(), error: jest.fn(), info: jest.fn() }),
}));
jest.mock('@/shared/data/invitationTemplates/originalPosterLoader', () => ({
  loadOriginalPosterJson: async () => ({ version: '7.2.0', objects: [] }),
}));
jest.mock('@/shared/utils/fileUtils', () => ({
  getFileKey: async (file: File, id: string) => `${id}:${file.name}`,
}));
jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricContext: () => ({
    exportIntersectedJSON: () => ({ version: '7.1.0', objects: [] }),
    exportCanvasPreview: () => null,
  }),
}));

const mockSave = jest.mocked(saveInvitationFlow);
type SaveSuccess = Awaited<ReturnType<typeof saveInvitationFlow>>;

function createSaveSuccess(
  params: { uploadImages?: { id: string; file: File | string }[] } = {}
): SaveSuccess {
  return {
    success: true,
    invitationUuid: 'invitation-uuid',
    guestUrl: '/guest/data-file',
    files: {
      dataJsonFileId: 'data-file',
      thumbnailFileId: 'thumbnail-file',
    },
    folders: {
      workspaceFolderId: 'workspace-folder',
      invitationFolderId: 'invitation-folder',
      imageFolderId: 'image-folder',
      audioFolderId: 'audio-folder',
    },
    results: {
      images: {
        ok: (params.uploadImages ?? []).map(task => ({
          ...task,
          fileId: 'uploaded-image-id',
        })),
        fail: [],
      },
      audio: { ok: [], fail: [] },
      data: { ok: [], fail: [] },
    },
    visibility: {
      attempted: true,
      ok: true,
      published: true,
      ready: true,
      status: 'ready',
      error: undefined,
    },
    debug: { refreshedToken: false, usedAccessToken: 'mock-token' },
  } as unknown as SaveSuccess;
}

describe('템플릿 사진을 남겨 편집한 갤러리 저장', () => {
  beforeEach(() => {
    useEditorStore.getState().reset();
    useBgmStore.getState().reset();
    global.fetch = jest.fn();
    mockSave
      .mockReset()
      .mockImplementation(async params =>
        createSaveSuccess({ uploadImages: params.uploadImages })
      );
  });

  it('사진 처리 중 직접 저장을 시작하지 않는다', async () => {
    const release = registerPendingPhotoReplacement();
    const { result } = renderHook(() => useInvitationUpload());
    try {
      await act(async () => {
        expect(await result.current.handleUpload()).toBeNull();
      });
      expect(mockSave).not.toHaveBeenCalled();
    } finally {
      release();
    }
  });

  it('설정을 열지 않아도 자동 종료일로 모든 정보 가림과 확대 방지, 큰 글씨 제공을 저장한다', async () => {
    useEditorStore.getState().addBlock('wedding', 'calendar', 'calendar', {
      date: '2027-01-02',
    });
    const { result } = renderHook(() => useInvitationUpload());

    await act(async () => {
      await result.current.handleUpload();
    });

    expect(mockSave.mock.calls[0][0].bulkData).toMatchObject({
      isZoom: true,
      allowLargeText: true,
      invitationPrivacy: {
        enabled: true,
        eventDate: '',
        fields: [
          'phone',
          'account',
          'name',
          'birthday',
          'media',
          'location',
          'poster',
        ],
      },
    });
  });

  it('선물 상자 설정을 드라이브 저장에 정규화해 전달한다', async () => {
    useEditorStore.getState().updateInvitationEffects({
      opening: 'gift',
      openingColor: '#8E2524',
      openingMessage: '  생일을 함께 축하해 주세요  ',
      openingSpeed: 1.5,
      ambientEffect: 'confetti',
    });
    const { result } = renderHook(() => useInvitationUpload());
    await act(async () => {
      await result.current.handleUpload();
    });

    expect(mockSave.mock.calls[0][0].bulkData.invitationEffects).toEqual({
      opening: 'gift',
      openingColor: '#8e2524',
      openingMessage: '생일을 함께 축하해 주세요',
      openingSpeed: 1.5,
      ambientEffect: 'confetti',
    });
  });

  it('선물 상자 설정을 정규화하여 Drive 저장에 전달한다', async () => {
    useEditorStore.getState().updateInvitationEffects({
      opening: 'gift',
      openingColor: '#8E2524',
      openingMessage: '  생일을 함께 축하해 주세요  ',
      openingSpeed: 1.5,
      ambientEffect: 'confetti',
    });
    const { result } = renderHook(() => useInvitationUpload());
    await act(async () => {
      await result.current.handleUpload();
    });

    expect(mockSave.mock.calls[0][0].bulkData.invitationEffects).toEqual({
      opening: 'gift',
      openingColor: '#8e2524',
      openingMessage: '생일을 함께 축하해 주세요',
      openingSpeed: 1.5,
      ambientEffect: 'confetti',
    });
  });

  it('편집기에서 저장한 초대장의 제목과 현재 하객 이름으로 QR 파일명을 준비한다', async () => {
    useEditorStore.getState().updateShareUrl({ urlTitle: '민서·지훈 결혼식' });
    const { result } = renderHook(() => useInvitationUpload('가족용'));
    await act(async () => {
      await result.current.handleUpload();
    });
    expect(result.current.pendingInvitation?.qrDownloadName).toBe(
      '민서·지훈 결혼식 - 가족용 QR.png'
    );
  });

  async function setGallery(images: (File | string)[]) {
    const template = await createInvitationTemplate('showcase-18');
    const gallery = template.blocks.find(
      block => block.component === 'gallery'
    )!;
    gallery.props = { ...gallery.props, images };
    useEditorStore.setState({
      block: template.blocks,
      images: [{ id: gallery.id, file: images }],
      isDirty: true,
    });
    return gallery.id;
  }

  it('샘플 URL과 새 파일이 섞인 상태에서 파일만 업로드하고 본문 URL을 유지한다', async () => {
    const file = new File(['photo'], 'my-photo.png', { type: 'image/png' });
    const sample = 'https://cdn.invia.co.kr/images/66522777f3298964572d8483.webp';
    const id = await setGallery([file, sample]);
    const { result } = renderHook(() => useInvitationUpload());
    await act(async () => {
      await result.current.handleUpload();
    });
    const input = mockSave.mock.calls[0][0];
    expect(input.images).toEqual([{ id, file }]);
    expect(input.uploadImages).toEqual([{ id, file }]);
    expect(
      input.data.find(block => block.component === 'gallery')?.props.images
    ).toEqual([file, sample]);
    expect(result.current.isFail).toBe(false);
    expect(result.current.pendingInvitation?.published).toBe(true);
    expect(useEditorStore.getState().isDirty).toBe(false);
  });

  it('샘플 사진을 재정렬하거나 일부만 남겼다면 파일 업로드 없이 저장한다', async () => {
    const sample = '/images/showcase/birthday-table.webp';
    await setGallery([sample]);
    const { result } = renderHook(() => useInvitationUpload());
    await act(async () => {
      await result.current.handleUpload();
    });
    expect(mockSave.mock.calls[0][0].images).toEqual([]);
    expect(mockSave.mock.calls[0][0].uploadImages).toEqual([]);
    expect(
      mockSave.mock.calls[0][0].data.find(
        block => block.component === 'gallery'
      )?.props.images
    ).toEqual([sample]);
    expect(result.current.isFail).toBe(false);
  });

  it('샘플과 기존 Drive 파일이 섞여도 기존 파일의 중복 업로드를 생략한다', async () => {
    const file = new File(['photo'], 'saved-photo.png', { type: 'image/png' });
    Object.defineProperty(file, 'driveFileId', {
      value: 'existing-drive-id',
      configurable: true,
    });
    const id = await setGallery([
      '/images/showcase/birthday-evening.webp',
      file,
    ]);
    useEditorStore.setState({
      hashFiles: [`${id}:${file.name}::existing-drive-id`],
    });
    const { result } = renderHook(() => useInvitationUpload());
    await act(async () => {
      await result.current.handleUpload();
    });
    expect(mockSave.mock.calls[0][0].images).toEqual([{ id, file }]);
    expect(mockSave.mock.calls[0][0].uploadImages).toEqual([]);
    expect(useEditorStore.getState().hashFiles).toContain(
      `${id}:${file.name}::existing-drive-id`
    );
    expect(result.current.isFail).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('저장 결과가 네트워크 실패면 failureKind를 network로 노출한다', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    mockSave.mockResolvedValueOnce({
      success: false,
      failure: {
        kind: 'network',
        stage: 'save_data_json',
        message: DRIVE_NETWORK_USER_MESSAGE,
      },
      invitationUuid: 'invitation-uuid',
      guestUrl: '/guest/data-file',
      files: { dataJsonFileId: 'data-file' },
      folders: {
        workspaceFolderId: 'workspace-folder',
        invitationFolderId: 'invitation-folder',
        imageFolderId: 'image-folder',
        audioFolderId: 'audio-folder',
      },
      results: {
        images: { ok: [], fail: [] },
        audio: { ok: [], fail: [] },
        data: { ok: [], fail: [] },
      },
      visibility: { attempted: false, ok: false, published: false },
      debug: { refreshedToken: false, usedAccessToken: 'mock-token' },
    });
    const { result } = renderHook(() => useInvitationUpload());

    await act(async () => {
      await result.current.handleUpload();
    });

    expect(result.current.isFail).toBe(true);
    expect(result.current.failureKind).toBe('network');
    consoleErrorSpy.mockRestore();
  });

  it('일반 저장 실패가 나면 failureKind를 unknown으로 두고 이전 failureKind를 초기화한다', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    mockSave.mockRejectedValueOnce(
      new DriveNetworkError(DRIVE_NETWORK_USER_MESSAGE)
    );
    const { result } = renderHook(() => useInvitationUpload());

    await act(async () => {
      await result.current.handleUpload();
    });
    expect(result.current.failureKind).toBe('network');

    mockSave.mockRejectedValueOnce(new TypeError('unexpected type error'));
    await act(async () => {
      await result.current.handleUpload();
    });

    expect(result.current.isFail).toBe(true);
    expect(result.current.failureKind).toBe('unknown');
    consoleErrorSpy.mockRestore();
  });

  it('저장 중 추가 편집이 없으면 저장이 끝난 뒤 저장됨으로 돌아온다', async () => {
    useEditorStore.getState().setIsDirty(true);
    const { result } = renderHook(() => {
      useEditorDirtyTracker(true);
      return useInvitationUpload();
    });

    await act(async () => {
      await result.current.handleUpload();
    });

    expect(useEditorStore.getState().isDirty).toBe(false);
  });

  it.each([
    [
      '본문 제목',
      () =>
        useEditorStore.getState().setTitleData({
          ...useEditorStore.getState().titleData,
          color: '#ff0000',
        }),
    ],
    [
      '사진',
      () =>
        useEditorStore
          .getState()
          .updateImage('late-image', [
            new File(['late'], 'late.png', { type: 'image/png' }),
          ]),
    ],
    [
      '블록',
      () =>
        useEditorStore.setState(state => ({
          block: [
            ...state.block,
            {
              id: 'late-block',
              type: 'wedding',
              component: 'greeting',
              props: {} as never,
            },
          ],
        })),
    ],
    [
      '공유 설정',
      () =>
        useEditorStore
          .getState()
          .updateShareUrl({ title: '저장 중 바꾼 제목' }),
    ],
    [
      '배경음악',
      () => useBgmStore.getState().setVolume(0.8),
    ],
  ] as const)(
    '저장이 끝나기 전에 %s이(가) 바뀌면 저장됨 표시로 바꾸지 않는다',
    async (_, applyLateEdit) => {
      let resolveSave = (value: SaveSuccess) => {
        void value;
      };
      mockSave.mockImplementationOnce(
        () =>
          new Promise<SaveSuccess>(resolve => {
            resolveSave = resolve;
          })
      );
      useEditorStore.getState().setIsDirty(true);
      const { result } = renderHook(() => {
        useEditorDirtyTracker(true);
        return useInvitationUpload();
      });

      let pending!: ReturnType<typeof result.current.handleUpload>;
      await act(async () => {
        pending = result.current.handleUpload();
        await Promise.resolve();
      });
      expect(mockSave).toHaveBeenCalledTimes(1);

      act(() => {
        applyLateEdit();
      });

      await act(async () => {
        resolveSave(createSaveSuccess());
        await pending;
      });

      expect(useEditorStore.getState().isDirty).toBe(true);
    }
  );
  it('저장 중 추가 편집이 있으면 결과에 hasUnsavedChanges를 담고 초안을 지우지 않는다', async () => {
    mockClearEditorDraft.mockClear();
    let resolveSave = (value: SaveSuccess) => {
      void value;
    };
    mockSave.mockImplementationOnce(
      () =>
        new Promise<SaveSuccess>(resolve => {
          resolveSave = resolve;
        })
    );
    useEditorStore.getState().setIsDirty(true);
    const { result } = renderHook(() => {
      useEditorDirtyTracker(true);
      return useInvitationUpload(undefined, 'editor-create');
    });

    let pending!: ReturnType<typeof result.current.handleUpload>;
    await act(async () => {
      pending = result.current.handleUpload();
      await Promise.resolve();
    });
    act(() => {
      useEditorStore.getState().setTitleData({
        ...useEditorStore.getState().titleData,
        color: '#ff0000',
      });
    });

    let saved: { hasUnsavedChanges: boolean } | null = null;
    await act(async () => {
      resolveSave(createSaveSuccess());
      saved = await pending;
    });

    expect(saved).toEqual(
      expect.objectContaining({ hasUnsavedChanges: true })
    );
    expect(result.current.hasUnsavedChanges).toBe(true);
    expect(useEditorStore.getState().isDirty).toBe(true);
    expect(mockClearEditorDraft).not.toHaveBeenCalled();
  });

  it('추가 편집 없이 저장이 끝나면 hasUnsavedChanges가 false이고 초안을 지운다', async () => {
    mockClearEditorDraft.mockClear();
    useEditorStore.getState().setIsDirty(true);
    const { result } = renderHook(() => {
      useEditorDirtyTracker(true);
      return useInvitationUpload(undefined, 'editor-create');
    });

    let saved: { hasUnsavedChanges: boolean } | null = null;
    await act(async () => {
      saved = await result.current.handleUpload();
    });

    expect(saved).toEqual(
      expect.objectContaining({ hasUnsavedChanges: false })
    );
    expect(result.current.hasUnsavedChanges).toBe(false);
    expect(useEditorStore.getState().isDirty).toBe(false);
    expect(mockClearEditorDraft).toHaveBeenCalledWith('editor-create');
  });

  it('저장이 진행되는 동안 편집기 입력과 저장 단축키를 막는다', async () => {
    let resolveSave = (value: SaveSuccess) => {
      void value;
    };
    mockSave.mockImplementationOnce(
      () =>
        new Promise<SaveSuccess>(resolve => {
          resolveSave = resolve;
        })
    );
    const { result } = renderHook(() => useInvitationUpload());

    let pending!: ReturnType<typeof result.current.handleUpload>;
    await act(async () => {
      pending = result.current.handleUpload();
      await Promise.resolve();
    });
    expect(result.current.isLoading).toBe(true);

    const input = document.body.appendChild(document.createElement('input'));
    const typing = new KeyboardEvent('keydown', {
      key: 'a',
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(typing);
    expect(typing.defaultPrevented).toBe(true);

    const saveShortcut = new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.body.dispatchEvent(saveShortcut);
    expect(saveShortcut.defaultPrevented).toBe(true);

    const beforeInput = new Event('beforeinput', {
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(beforeInput);
    expect(beforeInput.defaultPrevented).toBe(true);

    await act(async () => {
      resolveSave(createSaveSuccess());
      await pending;
    });
    expect(result.current.isLoading).toBe(false);

    const afterTyping = new KeyboardEvent('keydown', {
      key: 'a',
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(afterTyping);
    expect(afterTyping.defaultPrevented).toBe(false);
    input.remove();
  });

  it('저장 직전 스토어가 바뀌면 바뀐 내용과 편집 리비전을 같은 스냅샷으로 저장한다', async () => {
    const { result } = renderHook(() => {
      useEditorDirtyTracker(true);
      return useInvitationUpload();
    });

    // 렌더 뒤 rerender 없이 스토어가 바뀐 상황(표지 검토 반영 직후 등)
    act(() => {
      useEditorStore.getState().setTitleData({
        ...useEditorStore.getState().titleData,
        color: '#112233',
      });
    });
    expect(useEditorStore.getState().isDirty).toBe(true);

    let saved: { hasUnsavedChanges: boolean } | null = null;
    await act(async () => {
      saved = await result.current.handleUpload();
    });

    expect(mockSave.mock.calls[0][0].bulkData.titleData.color).toBe('#112233');
    expect(saved).toEqual(
      expect.objectContaining({ hasUnsavedChanges: false })
    );
    expect(useEditorStore.getState().isDirty).toBe(false);
  });
});
