import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { CompactEditorContext } from '@/features/editor/CompactEditorContext';
import {
  ImagePreparationError,
  prepareImageForCanvas,
} from '@/shared/utils/imageUploadPreparation';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

import { TemplateImagePanel } from './image/TemplateImagePanel';
import { MainPosterPreview } from './MainPosterPreview';

jest.mock('fabric', () => ({
  Canvas: class {
    on() {}
    off() {}
    dispose() {}
  },
  FabricObject: class {},
  FabricImage: class {},
  Point: class {},
  Textbox: class {},
  IText: class {},
}));

jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricContext: jest.fn(),
}));

jest.mock('@/shared/utils/imageUploadPreparation', () => ({
  ...jest.requireActual('@/shared/utils/imageUploadPreparation'),
  prepareImageForCanvas: jest.fn(),
}));

jest.mock('@/widgets/mainPoster/hooks/useKeyboardEvents', () => ({
  useKeyboardEvents: jest.fn(),
}));

jest.mock('@/widgets/mainPoster/hooks/useSetFabricControls', () => ({
  useSetFabricControls: jest.fn(),
}));

jest.mock('@/widgets/mainPoster/hooks/useTemplate', () => ({
  preloadFonts: jest.fn(),
  stabilizeCanvasAfterLoad: jest.fn(),
}));

jest.mock('@/widgets/mainPoster/libs/aligning-guidelines', () => ({
  initAligningGuidelines: jest.fn(),
}));

let currentSlotTarget: { slotId: string; filled?: boolean } | null = null;

jest.mock('@/widgets/mainPoster/slot/queries', () => ({
  getSlotId: (target: { slotId?: string }) => target?.slotId ?? null,
  findPrimarySlotTargetBySlotId: jest.fn((_, targetSlotId: string) =>
    currentSlotTarget?.slotId === targetSlotId ? currentSlotTarget : null
  ),
}));

jest.mock('@/widgets/mainPoster/utils/imageSlot', () => ({
  getImagePanelMode: () => null,
  isFilledSlotImage: (target: unknown) =>
    Boolean((target as { filled?: boolean } | null)?.filled),
  isFrameTarget: () => false,
  isPointInsideSlotFrame: () => true,
  isReplaceableSlotImage: () => true,
  isReplaceableSlotTarget: (target: unknown) => Boolean(target),
}));

jest.mock('./context-menu/ContextMenu', () => ({ ContextMenu: () => null }));
jest.mock('./Toolbar', () => () => null);
jest.mock('./image/PosterPhotoCropDialog', () => ({
  PosterPhotoCropDialog: () => null,
}));

const slotId = 'portrait-slot';
const imageUrl = 'data:image/webp;base64,dGVzdA==';

const preparedImage = {
  dataUrl: imageUrl,
  width: 1600,
  height: 1200,
  originalBytes: 12 * 1024 * 1024,
  preparedBytes: 240 * 1024,
  resized: true,
  decoder: 'bitmap' as const,
};

const canvasHandlers = new Map<string, unknown>();

const canvas = {
  loadFromJSON: jest.fn(),
  width: 375,
  height: 812,
  isDrawingMode: false,
  backgroundColor: '#ffffff',
  backgroundImage: undefined,
  upperCanvasEl: document.createElement('canvas'),
  on: (event: string, handler: unknown) => {
    canvasHandlers.set(event, handler);
  },
  off: jest.fn(),
  getObjects: () => [],
  getActiveObject: () => undefined,
  setActiveObject: jest.fn(),
  discardActiveObject: jest.fn(),
  renderAll: jest.fn(),
  requestRenderAll: jest.fn(),
  getScenePoint: () => ({ x: 0, y: 0 }),
  dispose: jest.fn(),
};

const replaceSlotImageBySlot = jest.fn();

function mockFabricContext(initialData?: string) {
  jest.mocked(useFabricContext).mockReturnValue({
    canvas,
    setCanvas: jest.fn(),
    handleDeleteEmptyShape: () => () => {},
    setupEventListeners: jest.fn(),
    startCrop: jest.fn(),
    cropTarget: null,
    initialData,
    toggleDrawingMode: jest.fn(),
    replaceSlotImageBySlot,
    getSlotImagePositionBySlot: () => ({ x: 0, y: 0 }),
    updateSlotImagePositionBySlot: jest.fn(),
    getSlotImageScaleBySlot: () => 100,
    updateSlotImageScaleBySlot: jest.fn(),
    exportSlotImagePreviewBySlot: () => '',
    getActiveSlotEntity: () => ({ slotId }),
    activeInfo: null,
  } as unknown as ReturnType<typeof useFabricContext>);
}

function renderPreview() {
  mockFabricContext();

  return render(<MainPosterPreview />);
}

/** 캔버스의 빈 사진 슬롯을 눌러 파일 선택창이 열린 상태를 만든다. */
async function openEmptySlotPicker() {
  const mouseUp = canvasHandlers.get('mouse:up');
  if (typeof mouseUp !== 'function') {
    throw new Error('캔버스 mouse:up 핸들러를 찾지 못했습니다.');
  }

  await act(async () => {
    mouseUp({ target: { slotId }, scenePoint: { x: 10, y: 10 } });
  });
}

function getFileInput(container: HTMLElement) {
  const input = container.querySelector('input[type="file"]');
  if (!(input instanceof HTMLInputElement)) {
    throw new Error('사진 업로드 입력을 찾지 못했습니다.');
  }
  return input;
}

beforeEach(() => {
  jest.clearAllMocks();
  canvasHandlers.clear();
  currentSlotTarget = { slotId };
  jest.mocked(prepareImageForCanvas).mockResolvedValue(preparedImage);
});

it('이전 표지를 열 때 Fabric이 처음부터 CDN 사진을 요청한다', async () => {
  mockFabricContext(
    JSON.stringify({
      objects: [
        {
          type: 'Image',
          src: 'https://lh3.googleusercontent.com/d/1st36u_ZSi8dTd750AbcK2XGNIPP2AKt4',
          cropY: 17,
        },
      ],
    })
  );
  render(<MainPosterPreview />);
  await waitFor(() => expect(canvas.loadFromJSON).toHaveBeenCalledTimes(1));
  expect(canvas.loadFromJSON.mock.calls[0][0].objects).toEqual([
    {
      type: 'Image',
      src: 'https://cdn.invia.co.kr/images/e11822cfd64176e86ebcba51.webp',
      crossOrigin: 'anonymous',
      cropY: 17,
    },
  ]);
});

it('객체가 없어도 배경색을 정하고 편집 도구를 닫으면 빈 표지로 안내하지 않는다', () => {
  mockFabricContext();
  const report = jest.fn();
  const preview = (tool: 'edit' | null) => (
    <CompactEditorContext.Provider
      value={{ split: false, tool, open: jest.fn() }}
    >
      <MainPosterPreview onEmptyChange={report} />
    </CompactEditorContext.Provider>
  );
  const { rerender } = render(preview('edit'));
  expect(report).toHaveBeenLastCalledWith(true);
  try {
    canvas.backgroundColor = '#f8e0d0';
    rerender(preview(null));
    expect(report).toHaveBeenLastCalledWith(false);
  } finally {
    canvas.backgroundColor = '#ffffff';
  }
});

it('빈 사진 슬롯에 고른 사진을 준비 파이프라인으로 다듬어 슬롯에 넣는다', async () => {
  const user = userEvent.setup();
  const { container } = renderPreview();
  await openEmptySlotPicker();

  const file = new File(['photo'], 'photo.png', { type: 'image/png' });
  await user.upload(getFileInput(container), file);

  await waitFor(() => {
    expect(replaceSlotImageBySlot).toHaveBeenCalledWith(slotId, imageUrl);
  });
  expect(prepareImageForCanvas).toHaveBeenCalledWith(
    file,
    expect.objectContaining({ maxDimension: 1600 })
  );
});

it('사진을 준비하는 동안 캔버스를 aria-busy로 표시하고 다시 고르지 못하게 한다', async () => {
  const user = userEvent.setup();
  let finishPreparation: unknown;
  jest.mocked(prepareImageForCanvas).mockImplementationOnce(
    () =>
      new Promise<typeof preparedImage>(resolve => {
        finishPreparation = resolve;
      })
  );

  const { container } = renderPreview();
  await openEmptySlotPicker();
  const input = getFileInput(container);

  await user.upload(
    input,
    new File(['photo'], 'photo.png', { type: 'image/png' })
  );

  expect(screen.getByRole('status')).toHaveTextContent('사진을 준비하는 중');
  expect(input).toBeDisabled();
  expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();

  await act(async () => {
    if (typeof finishPreparation === 'function') {
      finishPreparation(preparedImage);
    }
  });

  expect(replaceSlotImageBySlot).toHaveBeenCalledWith(slotId, imageUrl);
  await waitFor(() => {
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  });
  expect(input).toBeEnabled();
});

it('준비에 실패하면 이유를 알리고 캔버스는 그대로 둔다', async () => {
  const user = userEvent.setup();
  jest
    .mocked(prepareImageForCanvas)
    .mockRejectedValueOnce(
      new ImagePreparationError('too_large', 'too large: 50MB > 40MB')
    );

  const { container } = renderPreview();
  await openEmptySlotPicker();

  await user.upload(
    getFileInput(container),
    new File(['big'], 'big-photo.png', { type: 'image/png' })
  );

  await waitFor(() => {
    expect(screen.getByRole('alert')).toHaveTextContent(
      '사진 용량이 너무 커요. 40MB 이하 사진을 올려주세요.'
    );
  });
  expect(replaceSlotImageBySlot).not.toHaveBeenCalled();
});

type PreparedResolve = Parameters<
  ConstructorParameters<typeof Promise<typeof preparedImage>>[0]
>[0];

it('빈 슬롯 준비가 늦게 끝날 때 오른쪽 패널에서 먼저 채운 사진을 덮어쓰지 않는다', async () => {
  const user = userEvent.setup();
  let finishSlowFirst!: PreparedResolve;
  let finishFastSecond!: PreparedResolve;
  const secondImageUrl = 'data:image/webp;base64,ZmFzdA==';

  jest
    .mocked(prepareImageForCanvas)
    .mockImplementationOnce(
      () =>
        new Promise<typeof preparedImage>(resolve => {
          finishSlowFirst = resolve;
        })
    )
    .mockImplementationOnce(
      () =>
        new Promise<typeof preparedImage>(resolve => {
          finishFastSecond = resolve;
        })
    );

  replaceSlotImageBySlot.mockImplementation(async () => {
    currentSlotTarget = { slotId, filled: true };
    return { slotId, filled: true };
  });

  mockFabricContext();
  const preview = render(<MainPosterPreview />);
  const panel = render(<TemplateImagePanel />);

  await openEmptySlotPicker();
  const canvasInput = getFileInput(preview.container);
  const panelInput = getFileInput(panel.container);

  await user.upload(
    canvasInput,
    new File(['slow'], 'slow-first.png', { type: 'image/png' })
  );
  await user.upload(
    panelInput,
    new File(['fast'], 'fast-second.png', { type: 'image/png' })
  );

  await act(async () => {
    finishFastSecond({ ...preparedImage, dataUrl: secondImageUrl });
  });

  await waitFor(() => {
    expect(replaceSlotImageBySlot).toHaveBeenCalledTimes(1);
  });
  expect(replaceSlotImageBySlot).toHaveBeenCalledWith(slotId, secondImageUrl);

  await act(async () => {
    finishSlowFirst(preparedImage);
  });

  expect(replaceSlotImageBySlot).toHaveBeenCalledTimes(1);
});

it('준비하는 동안 슬롯 대상이 사라지거나 이미 채워졌으면 뒤늦게 교체하지 않는다', async () => {
  const user = userEvent.setup();
  let finishPreparation!: PreparedResolve;
  jest.mocked(prepareImageForCanvas).mockImplementationOnce(
    () =>
      new Promise<typeof preparedImage>(resolve => {
        finishPreparation = resolve;
      })
  );

  const { container } = renderPreview();
  await openEmptySlotPicker();

  await user.upload(
    getFileInput(container),
    new File(['photo'], 'photo.png', { type: 'image/png' })
  );

  currentSlotTarget = { slotId, filled: true };

  await act(async () => {
    finishPreparation(preparedImage);
  });

  expect(replaceSlotImageBySlot).not.toHaveBeenCalled();
});
