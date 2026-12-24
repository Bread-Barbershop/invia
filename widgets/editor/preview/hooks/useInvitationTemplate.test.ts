import { act, renderHook } from '@testing-library/react';

import { DEFAULT_SCROLL_ANIMATION } from '@/components/molecules/scroll-fade-in/animationConfig';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import { createInvitationTemplate } from '@/shared/data/invitationTemplates';
import { DEFAULT_BACKGROUND_TEXTURE } from '@/shared/data/backgroundTextures';
import {
  BODY_BULK_DATA,
  TITLE_BULK_DATA,
} from '@/shared/data/sample/bulkData';
import { CUSTOM_FONTS } from '@/shared/fonts/fonts';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { preloadFonts } from '@/widgets/mainPoster/hooks/useTemplate';

import {
  canMatchBodyStyleToCover,
  collectInvitationTemplateImageIds,
  useInvitationTemplate,
} from './useInvitationTemplate';

const mockCanvas = {
  disposed: false,
  destroyed: false,
  toObject: jest.fn(() => ({
    version: '7.1.0',
    objects: [
      { type: 'rect', id: 'old-canvas-object', slot: { key: 'old-slot' } },
    ],
  })),
  loadFromJSON: jest.fn(async () => undefined),
};

const mockRunHistoryTransaction = jest.fn(
  async (task: () => Promise<void> | void) => {
    await task();
  }
);
const mockConfirm = jest.fn<Promise<boolean>, [Record<string, unknown>]>();
const mockSuccess = jest.fn();
const mockError = jest.fn();
const mockPreloadFonts = jest.mocked(preloadFonts);
const mockStabilizeCanvasAfterLoad = jest.fn(async () => undefined);

jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricContext: () => ({
    canvas: mockCanvas,
    runHistoryTransaction: mockRunHistoryTransaction,
  }),
}));

jest.mock('@/shared/hooks/useConfirm', () => ({
  useConfirm: () => ({ confirm: mockConfirm }),
}));

jest.mock('@/shared/hooks/useToast', () => ({
  useToast: () => ({ success: mockSuccess, error: mockError }),
}));

jest.mock('@/widgets/mainPoster/hooks/useTemplate', () => ({
  preloadFonts: jest.fn(),
  stabilizeCanvasAfterLoad: () => mockStabilizeCanvasAfterLoad(),
}));

jest.mock('@/shared/data/invitationTemplates', () => ({
  INVITATION_TEMPLATES: [
    { id: 'test-template', name: '테스트 템플릿', type: 'wedding' },
  ],
  createInvitationTemplate: jest.fn(() => ({
    blocks: [
      {
        id: 'new-page',
        type: 'wedding',
        component: 'greeting',
        props: { title: '새 초대장' },
      },
    ],
    backgroundColor: '#FAF8F2',
    titleData: {
      font: 'Hahmlet',
      fontSize: '22px',
      fontWeight: '500',
      color: '#98765A',
      isDefault: false,
    },
    bodyData: {
      font: 'SUIT',
      fontSize: '14px',
      fontWeight: '400',
      color: '#463B35',
      isDefault: false,
    },
    posterJson: {
      version: '7.1.0',
      width: 375,
      height: 812,
      background: '#FAF8F2',
      objects: [
        { type: 'rect', id: 'background-layer' },
        {
          type: 'Textbox',
          text: 'AB',
          fontFamily: 'Georgia',
          styles: [{ start: 1, end: 2, style: { fontFamily: 'Arial' } }],
        },
      ],
    },
  })),
}));

const oldPhoto = new File(['old photo'], 'old-photo.png', {
  type: 'image/png',
});

const makeOldBlock = () =>
  ({
    id: 'old-block',
    type: 'wedding',
    component: 'gallery',
    props: {
      images: [oldPhoto, '/images/unrelated-copy.jpg'],
      child: { id: 'nested-photo', image: [oldPhoto] },
      copy: 'unrelated text',
      share: { images: 'shareUrl' },
    },
  }) as never;

describe('useInvitationTemplate', () => {
  const originalShareUrl = useEditorStore.getState().shareUrl;
  const savedTrack = new File(['audio'], 'opening.mp3', { type: 'audio/mpeg' });

  beforeEach(() => {
    mockCanvas.disposed = false;
    mockCanvas.destroyed = false;
    mockCanvas.toObject.mockClear();
    mockCanvas.loadFromJSON.mockReset().mockResolvedValue(undefined);
    mockRunHistoryTransaction.mockReset().mockImplementation(async task => {
      await task();
    });
    mockConfirm.mockReset().mockResolvedValue(true);
    mockSuccess.mockReset();
    mockError.mockReset();
    mockPreloadFonts.mockReset().mockResolvedValue(undefined);
    mockStabilizeCanvasAfterLoad.mockReset().mockResolvedValue(undefined);

    useEditorStore.setState({
      block: [makeOldBlock()],
      images: [
        { id: 'old-block', file: [oldPhoto] },
        { id: 'nested-photo', file: [oldPhoto] },
        { id: 'unrelated-image', file: [oldPhoto] },
        { id: 'shareUrl', file: [oldPhoto] },
      ],
      backgroundColor: '#FFFFFF',
      backgroundTexture: { material: 'wood', strength: 74 },
      scrollAnimation: {
        animationType: 'fade',
        triggerMode: 'both',
        animationDurationMs: 1300,
        animationEasing: 'soft',
      },
      invitationEffects: {
        ambientEffect: 'petals',
        ambientOpacity: 40,
      },
      titleData: { ...useEditorStore.getState().titleData },
      bodyData: { ...useEditorStore.getState().bodyData },
      selectedId: 'old-block',
      activeTab: 'template',
      isEdit: true,
      isDirty: false,
      isApplyingPosterTemplate: false,
      invitationUuid: 'saved-invitation-uuid',
      invitationFolderId: 'saved-invitation-folder',
      imageFolderId: 'saved-image-folder',
      audioFolderId: 'saved-audio-folder',
      shareUrl: { ...originalShareUrl, title: '보존할 공유 제목' },
      hashFiles: ['old-hash::old-drive-id'],
    });
    useBgmStore.setState({
      selectedBgmId: 'saved-bgm-id',
      isLoop: true,
      volume: 0.73,
      userFile: savedTrack,
    });
  });

  it('확인 취소 시 포스터와 편집 상태를 바꾸지 않는다', async () => {
    mockConfirm.mockResolvedValue(false);
    const initialBlock = useEditorStore.getState().block;
    const initialImages = useEditorStore.getState().images;
    const { result } = renderHook(() => useInvitationTemplate());
    let applied!: boolean;

    await act(async () => {
      applied = await result.current.applyTemplate('test-template');
    });

    expect(applied).toBe(false);
    expect(mockCanvas.loadFromJSON).not.toHaveBeenCalled();
    expect(useEditorStore.getState().block).toBe(initialBlock);
    expect(useEditorStore.getState().images).toBe(initialImages);
    expect(useEditorStore.getState().isDirty).toBe(false);
  });

  it('표지 목록에서 적용할 때는 기존 본문과 사진, 글꼴과 배경을 유지한다', async () => {
    const before = useEditorStore.getState();
    const { result } = renderHook(() => useInvitationTemplate());
    await act(async () => {
      expect(
        await result.current.applyTemplate('test-template', {
          posterOnly: true,
        })
      ).toBe(true);
    });
    const after = useEditorStore.getState();
    expect(mockCanvas.loadFromJSON).toHaveBeenCalledTimes(1);
    expect(after.block).toBe(before.block);
    expect(after.images).toBe(before.images);
    expect(after.backgroundColor).toBe(before.backgroundColor);
    expect(after.backgroundTexture).toBe(before.backgroundTexture);
    expect(after.titleData).toBe(before.titleData);
    expect(after.bodyData).toBe(before.bodyData);
    expect(after.scrollAnimation).toEqual(before.scrollAnimation);
    expect(after.invitationEffects).toEqual(before.invitationEffects);
    expect(after.selectedId).toBe('mainPoster');
    expect(after.isDirty).toBe(true);
    expect(mockConfirm.mock.calls[0][0].message).toContain('현재 표지만 교체');
    expect(mockSuccess).toHaveBeenCalledWith(
      '테스트 템플릿 표지를 적용했습니다.'
    );
  });

  describe('표지와 본문 분위기 맞추기', () => {
    const freshStyle = {
      block: [],
      stylePresetId: undefined,
      sectionStyle: undefined,
      backgroundColor: '#FFFFFF',
      backgroundTexture: DEFAULT_BACKGROUND_TEXTURE,
      titleData: TITLE_BULK_DATA,
      bodyData: BODY_BULK_DATA,
    };

    it('페이지를 아직 추가하지 않은 새 초대장은 표지를 고르면 본문 글꼴·색·배경도 표지에 맞춘다', async () => {
      useEditorStore.setState(freshStyle);
      const before = useEditorStore.getState();
      const { result } = renderHook(() => useInvitationTemplate());

      await act(async () => {
        expect(
          await result.current.applyTemplate('test-template', {
            posterOnly: true,
          })
        ).toBe(true);
      });

      const after = useEditorStore.getState();
      expect(after.backgroundColor).toBe('#FAF8F2');
      expect(after.titleData).toMatchObject({
        font: 'Hahmlet',
        color: '#98765A',
      });
      expect(after.bodyData).toMatchObject({ font: 'SUIT', color: '#463B35' });
      // 표지 외에 사용자가 넣은 것은 그대로 둔다.
      expect(after.block).toBe(before.block);
      expect(after.images).toBe(before.images);
      expect(after.scrollAnimation).toEqual(before.scrollAnimation);
      expect(after.invitationEffects).toEqual(before.invitationEffects);
      expect(mockSuccess).toHaveBeenCalledWith(
        '테스트 템플릿 표지를 적용하고 본문 글꼴과 색을 표지에 맞췄습니다.'
      );
      // 본문에 쓸 글꼴도 표지와 함께 준비한다.
      const preloaded = mockPreloadFonts.mock.calls.flatMap(
        ([json]) =>
          (json as { objects: Array<{ fontFamily?: string }> }).objects
      );
      expect(preloaded.map(object => object.fontFamily)).toEqual(
        expect.arrayContaining(['Hahmlet', 'SUIT'])
      );
    });

    it.each([
      { case: '페이지를 이미 추가한', patch: { block: [makeOldBlock()] } },
      { case: '배경색을 바꾼', patch: { backgroundColor: '#FBEDEA' } },
      { case: '분위기 프리셋을 고른', patch: { stylePresetId: 'rose' } },
      { case: '카드 스타일을 고른', patch: { sectionStyle: 'paper' } },
      {
        case: '배경 질감을 넣은',
        patch: { backgroundTexture: { material: 'linen', strength: 35 } },
      },
      {
        case: '제목 색을 바꾼',
        patch: { titleData: { ...TITLE_BULK_DATA, color: '#123456' } },
      },
      {
        case: '본문 글꼴을 바꾼',
        patch: { bodyData: { ...BODY_BULK_DATA, font: 'SUIT' } },
      },
    ])('$case 초대장은 표지만 바꾼다', async ({ patch }) => {
      useEditorStore.setState({ ...freshStyle, ...patch } as never);
      const before = useEditorStore.getState();
      expect(canMatchBodyStyleToCover(before)).toBe(false);
      const { result } = renderHook(() => useInvitationTemplate());

      await act(async () => {
        await result.current.applyTemplate('test-template', {
          posterOnly: true,
        });
      });

      const after = useEditorStore.getState();
      expect(after.backgroundColor).toBe(before.backgroundColor);
      expect(after.sectionStyle).toBe(before.sectionStyle);
      expect(after.titleData).toBe(before.titleData);
      expect(after.bodyData).toBe(before.bodyData);
      expect(mockSuccess).toHaveBeenCalledWith(
        '테스트 템플릿 표지를 적용했습니다.'
      );
    });

    it('글꼴을 따로 고르지 않은 예전 저장 형식(isDefault)도 처음 그대로로 본다', () => {
      expect(
        canMatchBodyStyleToCover({
          ...freshStyle,
          titleData: { ...TITLE_BULK_DATA, font: '', isDefault: true },
          bodyData: { ...BODY_BULK_DATA, font: '', isDefault: true },
        })
      ).toBe(true);
    });
  });

  it.each([false, true])(
    '표지 교체가 성공한 경우에만 수동 우표 영역을 초기화한다 (%s)',
    async confirmed => {
      mockConfirm.mockResolvedValue(confirmed);
      const crop = { x: 0.1, y: 0.2, width: 0.3, height: 0.4 };
      useEditorStore.setState({
        invitationEffects: {
          opening: 'birthdayPost',
          openingColor: '#984e47',
          openingStampCrop: crop,
        },
      });
      const { result } = renderHook(() => useInvitationTemplate());

      await act(async () => {
        await result.current.applyTemplate('test-template', {
          posterOnly: true,
        });
      });

      expect(useEditorStore.getState().invitationEffects).toMatchObject({
        opening: 'birthdayPost',
        openingColor: '#984e47',
      });
      expect(
        useEditorStore.getState().invitationEffects?.openingStampCrop
      ).toEqual(confirmed ? undefined : crop);
    }
  );

  it.each([
    { mode: '표지 교체', posterOnly: true },
    { mode: '전체 템플릿 교체', posterOnly: false },
  ])(
    '$mode 시 필요한 글꼴이 준비되면 다른 글꼴이 로딩 중이어도 적용한다',
    async ({ posterOnly }) => {
      jest.useFakeTimers();
      const bodyFontReady = new Promise<FontFace[]>(resolve =>
        setTimeout(() => resolve([]), 1000)
      );
      const load = jest.fn((font: string) =>
        font.includes('SUIT') ? bodyFontReady : Promise.resolve([])
      );
      const originalFonts = Object.getOwnPropertyDescriptor(document, 'fonts');
      Object.defineProperty(document, 'fonts', {
        configurable: true,
        value: Object.assign(new Set(CUSTOM_FONTS), {
          load,
          ready: new Promise(() => {}),
        }),
      });
      const realFonts = jest.requireActual<{
        preloadFonts: typeof preloadFonts;
      }>('@/widgets/mainPoster/hooks/useTemplate');
      mockPreloadFonts.mockImplementationOnce(realFonts.preloadFonts);
      try {
        const { result } = renderHook(() => useInvitationTemplate());
        await act(async () => {
          const applied = result.current.applyTemplate('test-template', {
            posterOnly,
          });
          await jest.advanceTimersByTimeAsync(0);
          expect(mockCanvas.loadFromJSON).toHaveBeenCalledTimes(
            posterOnly ? 1 : 0
          );
          await jest.advanceTimersByTimeAsync(1000);
          expect(mockCanvas.loadFromJSON).toHaveBeenCalledTimes(1);
          expect(await applied).toBe(true);
        });
        const expectedFonts = [
          'normal 400 10px "Georgia"',
          'normal 400 10px "Arial"',
        ];
        if (!posterOnly)
          expectedFonts.push(
            'normal 500 10px "Hahmlet"',
            'normal 400 10px "SUIT"'
          );
        expect(new Set(load.mock.calls.flat())).toEqual(new Set(expectedFonts));
        expect(mockError).not.toHaveBeenCalled();
      } finally {
        jest.useRealTimers();
        if (originalFonts)
          Object.defineProperty(document, 'fonts', originalFonts);
        else Reflect.deleteProperty(document, 'fonts');
      }
    }
  );

  it('확인 창이 열린 동안 중복 적용 요청을 막는다', async () => {
    mockConfirm.mockImplementation(
      () =>
        new Promise(resolve => {
          setTimeout(() => resolve(false), 0);
        })
    );
    const { result } = renderHook(() => useInvitationTemplate());
    let firstApply!: Promise<boolean>;

    await act(async () => {
      firstApply = result.current.applyTemplate('test-template');
      expect(result.current.applyTemplate('test-template')).resolves.toBe(
        false
      );
      expect(mockConfirm).toHaveBeenCalledTimes(1);
      await firstApply;
    });
    expect(result.current.isApplying).toBe(false);
  });

  it('전체 스냅샷을 히스토리 트랜잭션으로 복구하고 에디터 값은 보존한다', async () => {
    const initialShareUrl = useEditorStore.getState().shareUrl;
    const setStateSpy = jest.spyOn(useEditorStore, 'setState');
    const { result } = renderHook(() => useInvitationTemplate());

    await act(async () => {
      await result.current.applyTemplate('test-template');
    });

    const state = useEditorStore.getState();
    // 에디터 값 반영 1회 + 적용 중 표시 켜기/끄기 2회
    expect(setStateSpy).toHaveBeenCalledTimes(3);
    expect(state.isApplyingPosterTemplate).toBe(false);
    expect(state.block[0].id).toBe('new-page');
    expect(state.backgroundColor).toBe('#FAF8F2');
    expect(state.backgroundTexture.material).toBe('none');
    expect(state.titleData.font).toBe('Hahmlet');
    expect(state.bodyData.font).toBe('SUIT');
    expect(state.scrollAnimation).toEqual(DEFAULT_SCROLL_ANIMATION);
    expect(state.selectedId).toBe('mainPoster');
    expect(state.activeTab).toBeNull();
    expect(state.isEdit).toBe(false);
    expect(state.isDirty).toBe(true);
    expect(state.invitationUuid).toBe('saved-invitation-uuid');
    expect(state.invitationFolderId).toBe('saved-invitation-folder');
    expect(state.imageFolderId).toBe('saved-image-folder');
    expect(state.audioFolderId).toBe('saved-audio-folder');
    expect(state.images.map(image => image.id)).toEqual([
      'unrelated-image',
      'shareUrl',
    ]);
    expect(state.shareUrl).toEqual(initialShareUrl);
    expect(state.hashFiles).toEqual(['old-hash::old-drive-id']);
    expect(useBgmStore.getState()).toMatchObject({
      selectedBgmId: 'saved-bgm-id',
      isLoop: true,
      volume: 0.73,
      userFile: savedTrack,
    });
    expect(mockCanvas.toObject).toHaveBeenCalledWith(
      expect.arrayContaining([
        'lockMovementX',
        'lockScalingY',
        'selectable',
        'slot',
        'slotFrameTop',
      ])
    );
    expect(mockCanvas.loadFromJSON).toHaveBeenCalledTimes(1);
    expect(mockStabilizeCanvasAfterLoad).toHaveBeenCalledTimes(1);
    expect(mockRunHistoryTransaction).toHaveBeenCalledWith(
      expect.any(Function),
      { save: true }
    );
    expect(mockSuccess).toHaveBeenCalledWith(
      '테스트 템플릿 템플릿을 적용했습니다.'
    );

    setStateSpy.mockRestore();
  });

  it('포스터 적용에 실패하면 캔버스 스냅샷을 복원하고 에디터 스토어를 유지한다', async () => {
    const snapshot = mockCanvas.toObject();
    const initialBlock = useEditorStore.getState().block;
    mockRunHistoryTransaction
      .mockImplementationOnce(async task => {
        await task();
        throw new Error('apply failed');
      })
      .mockImplementationOnce(async task => {
        await task();
      });
    const { result } = renderHook(() => useInvitationTemplate());

    await act(async () => {
      await result.current.applyTemplate('test-template');
    });

    expect(mockCanvas.loadFromJSON).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ objects: snapshot.objects })
    );
    expect(mockRunHistoryTransaction).toHaveBeenNthCalledWith(
      2,
      expect.any(Function),
      { save: false }
    );
    expect(useEditorStore.getState().block).toBe(initialBlock);
    expect(mockError).toHaveBeenCalledTimes(1);
  });

  it('원본 표지 로드가 실패하면 기존 캔버스와 에디터 데이터를 유지한다', async () => {
    const initialBlock = useEditorStore.getState().block;
    const initialImages = useEditorStore.getState().images;
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    jest
      .mocked(createInvitationTemplate)
      .mockRejectedValueOnce(new Error('original poster unavailable'));
    const { result } = renderHook(() => useInvitationTemplate());

    try {
      await act(async () => {
        await result.current.applyTemplate('test-template');
      });

      expect(mockCanvas.toObject).not.toHaveBeenCalled();
      expect(mockCanvas.loadFromJSON).not.toHaveBeenCalled();
      expect(useEditorStore.getState().block).toBe(initialBlock);
      expect(useEditorStore.getState().images).toBe(initialImages);
      expect(useEditorStore.getState().isDirty).toBe(false);
      expect(mockError).toHaveBeenCalledTimes(1);
    } finally {
      consoleError.mockRestore();
    }
  });

  it('오래된 블록에서 이미지 ID만 재귀 수집하고 공유 URL과 문구는 제외한다', () => {
    const ids = collectInvitationTemplateImageIds([makeOldBlock()]);

    expect(ids.has('old-block')).toBe(true);
    expect(ids.has('nested-photo')).toBe(true);
    expect(ids.has('shareUrl')).toBe(false);
    expect(ids.has('unrelated text')).toBe(false);
    expect(ids.has('/images/unrelated-copy.jpg')).toBe(false);
  });

  it('폰트 준비가 제한 시간 안에 끝나지 않으면 변경 없이 잠금을 풀어 재시도할 수 있다', async () => {
    jest.useFakeTimers();
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    mockPreloadFonts.mockReturnValue(new Promise<void>(() => {}));
    const initialBlock = useEditorStore.getState().block;
    const initialImages = useEditorStore.getState().images;
    const { result } = renderHook(() => useInvitationTemplate());
    let firstApply!: Promise<boolean>;

    try {
      await act(async () => {
        firstApply = result.current.applyTemplate('test-template');
        await Promise.resolve();
      });
      expect(mockPreloadFonts).toHaveBeenCalledTimes(1);
      expect(result.current.isApplying).toBe(true);

      await act(async () => {
        await jest.advanceTimersByTimeAsync(5000);
        await firstApply;
      });

      expect(result.current.isApplying).toBe(false);
      expect(mockCanvas.toObject).not.toHaveBeenCalled();
      expect(mockCanvas.loadFromJSON).not.toHaveBeenCalled();
      expect(useEditorStore.getState().block).toBe(initialBlock);
      expect(useEditorStore.getState().images).toBe(initialImages);
      expect(useEditorStore.getState().isDirty).toBe(false);
      expect(mockSuccess).not.toHaveBeenCalled();
      expect(mockError).toHaveBeenCalledTimes(1);

      mockPreloadFonts.mockResolvedValue(undefined);
      await act(async () => {
        await result.current.applyTemplate('test-template');
      });

      expect(mockCanvas.loadFromJSON).toHaveBeenCalledTimes(1);
      expect(mockSuccess).toHaveBeenCalledTimes(1);
    } finally {
      consoleError.mockRestore();
      jest.useRealTimers();
    }
  });

  it('두 진입점에서 확인해도 한 번만 표지를 적용하고 진행 표시를 유지한다', async () => {
    let confirmSecond!: () => void;
    let releaseFontLoad!: () => void;
    mockConfirm.mockReturnValueOnce(
      new Promise(resolve => {
        confirmSecond = () => resolve(true);
      })
    );
    mockPreloadFonts.mockReturnValueOnce(
      new Promise(resolve => {
        releaseFontLoad = resolve;
      })
    );
    const { result } = renderHook(() => ({
      first: useInvitationTemplate(),
      second: useInvitationTemplate(),
    }));
    const options = { posterOnly: true };
    let firstApply!: Promise<boolean>;
    let secondApply!: Promise<boolean>;

    await act(async () => {
      secondApply = result.current.second.applyTemplate('test-template', options);
      firstApply = result.current.first.applyTemplate('test-template', options);
    });
    expect(useEditorStore.getState().isApplyingPosterTemplate).toBe(true);

    await act(async () => {
      confirmSecond();
      expect(await secondApply).toBe(false);
    });
    expect(useEditorStore.getState().isApplyingPosterTemplate).toBe(true);
    expect(mockPreloadFonts).toHaveBeenCalledTimes(1);

    await act(async () => {
      releaseFontLoad();
      expect(await firstApply).toBe(true);
    });
    expect(mockCanvas.loadFromJSON).toHaveBeenCalledTimes(1);
    expect(useEditorStore.getState().isApplyingPosterTemplate).toBe(false);
  });

  it('폰트 준비 중 언마운트되면 기존 포스터와 스토어를 유지한다', async () => {
    let releaseFontLoad!: () => void;
    mockPreloadFonts.mockImplementation(
      () =>
        new Promise<void>(resolve => {
          releaseFontLoad = resolve;
        })
    );
    const initialBlock = useEditorStore.getState().block;
    const initialImages = useEditorStore.getState().images;
    const { result, unmount } = renderHook(() => useInvitationTemplate());
    let application!: Promise<boolean>;

    await act(async () => {
      application = result.current.applyTemplate('test-template');
      await Promise.resolve();
    });
    expect(mockPreloadFonts).toHaveBeenCalledTimes(1);

    unmount();
    await act(async () => {
      releaseFontLoad();
      await application;
    });

    expect(mockCanvas.toObject).not.toHaveBeenCalled();
    expect(mockCanvas.loadFromJSON).not.toHaveBeenCalled();
    expect(useEditorStore.getState().block).toBe(initialBlock);
    expect(useEditorStore.getState().images).toBe(initialImages);
    expect(useEditorStore.getState().isDirty).toBe(false);
    expect(mockSuccess).not.toHaveBeenCalled();
  });

  it('전체 템플릿을 적용하면 템플릿의 등장 모션과 배경 효과를 함께 반영하고, 없는 템플릿으로 바꾸면 기존 효과를 비운다', async () => {
    const templateWithEffects = {
      ...(await createInvitationTemplate('test-template')),
      scrollAnimation: {
        animationType: 'focus-in' as const,
        triggerMode: 'down-only' as const,
        animationDurationMs: 1000,
        animationEasing: 'soft' as const,
      },
      invitationEffects: {
        ambientEffect: 'snow' as const,
        ambientOpacity: 75,
        entranceEffect: 'envelope-open' as const,
      },
    };
    jest
      .mocked(createInvitationTemplate)
      .mockResolvedValueOnce(templateWithEffects);
    const { result } = renderHook(() => useInvitationTemplate());

    await act(async () => {
      expect(await result.current.applyTemplate('test-template')).toBe(true);
    });

    expect(useEditorStore.getState().scrollAnimation).toEqual(
      templateWithEffects.scrollAnimation
    );
    expect(useEditorStore.getState().invitationEffects).toEqual(
      templateWithEffects.invitationEffects
    );

    await act(async () => {
      expect(await result.current.applyTemplate('test-template')).toBe(true);
    });

    expect(useEditorStore.getState().scrollAnimation).toEqual(
      DEFAULT_SCROLL_ANIMATION
    );
    expect(useEditorStore.getState().invitationEffects).toBeUndefined();
  });
});
