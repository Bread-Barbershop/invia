import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FabricImage, Rect } from 'fabric';

import {
  ImagePreparationError,
  prepareImageForCanvas,
} from '@/shared/utils/imageUploadPreparation';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

import { ImagePanel } from './ImagePanel';

import type { FabricObject } from 'fabric';

jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricContext: jest.fn(),
}));

jest.mock('@/shared/utils/imageUploadPreparation', () => ({
  ...jest.requireActual('@/shared/utils/imageUploadPreparation'),
  prepareImageForCanvas: jest.fn(),
}));

const slotId = 'portrait-slot';
const imageUrl = 'data:image/png;base64,dGVzdA==';

const preparedImage = {
  dataUrl: imageUrl,
  width: 1600,
  height: 1200,
  originalBytes: 8 * 1024 * 1024,
  preparedBytes: 240 * 1024,
  resized: true,
  decoder: 'bitmap' as const,
};

describe('포스터 사진 편집 버튼', () => {
  beforeEach(() => {
    jest.mocked(prepareImageForCanvas).mockResolvedValue(preparedImage);
  });

  it.each([
    { frame: false, label: '일반 사진' },
    { frame: true, label: '프레임 사진' },
  ])('$label을 추가하면 사진 편집 버튼이 나타나고 사진을 지우면 사라진다', async ({ frame }) => {
    const user = userEvent.setup();
    const file = new File(['test'], 'photo.png', { type: 'image/png' });
    const photo = new FabricImage(new Image(120, 80));
    jest.spyOn(photo, 'toDataURL').mockReturnValue(imageUrl);
    const emptyFrame = new Rect({ width: 120, height: 80 });
    emptyFrame.set('name', 'slot-placeholder');
    emptyFrame.set('slot', { key: slotId, replaceable: true, filled: false });
    if (frame) {
      photo.set('slot', { key: slotId, replaceable: true, filled: true });
    }

    const emptySelection = frame ? emptyFrame : undefined;
    let selected: FabricObject | undefined = emptySelection;
    const startCrop = jest.fn();
    const addImage = jest.fn();
    const replaceSlotImageBySlot = jest.fn();
    const canvas = { getActiveObject: () => selected };
    jest.mocked(useFabricContext).mockReturnValue({
      canvas,
      startCrop,
      addImage,
      replaceSlotImageBySlot,
      getActiveSlotEntity: () => ({ slotId }),
      getSlotImagePositionBySlot: () => ({ x: 0, y: 0 }),
      getSlotImageScaleBySlot: () => 100,
      exportSlotImagePreviewBySlot: () => selected === photo ? imageUrl : '',
    } as unknown as ReturnType<typeof useFabricContext>);
    const view = render(<ImagePanel />);
    expect(screen.queryByRole('button', { name: '사진 편집' })).toBeNull();

    const input = view.container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) {
      throw new Error('사진 업로드 입력을 찾을 수 없습니다.');
    }
    await user.upload(input, file);
    await waitFor(() => {
      if (frame) {
        expect(replaceSlotImageBySlot).toHaveBeenCalledWith(slotId, imageUrl);
      } else {
        expect(addImage).toHaveBeenCalledWith(imageUrl, canvas);
      }
    });

    selected = photo;
    view.rerender(<ImagePanel />);
    const editButton = screen.getByRole('button', { name: '사진 편집' });
    expect(editButton).toBeVisible();
    view.rerender(<ImagePanel />);
    expect(screen.getByRole('button', { name: '사진 편집' })).toBe(editButton);

    await user.click(editButton);
    expect(startCrop).toHaveBeenCalledWith(photo);

    if (!frame) {
      photo.set('isLocked', true);
      view.rerender(<ImagePanel />);
      expect(editButton).toBeDisabled();
    }

    selected = emptySelection;
    view.rerender(<ImagePanel />);
    expect(screen.queryByRole('button', { name: '사진 편집' })).toBeNull();
  });

  it('사진 준비에 실패하면 이유를 알려주고 캔버스에는 올리지 않는다', async () => {
    const user = userEvent.setup();
    const file = new File(['heic'], 'photo.heic', { type: 'image/heic' });
    const addImage = jest.fn();
    const canvas = { getActiveObject: () => undefined };
    jest.mocked(prepareImageForCanvas).mockRejectedValueOnce(
      new ImagePreparationError('decode_failed', 'unsupported image')
    );
    jest.mocked(useFabricContext).mockReturnValue({
      canvas,
      startCrop: jest.fn(),
      addImage,
      replaceSlotImageBySlot: jest.fn(),
      getActiveSlotEntity: () => null,
      getSlotImagePositionBySlot: () => ({ x: 0, y: 0 }),
      getSlotImageScaleBySlot: () => 100,
      exportSlotImagePreviewBySlot: () => '',
    } as unknown as ReturnType<typeof useFabricContext>);

    const view = render(<ImagePanel />);
    const input = view.container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) {
      throw new Error('사진 업로드 입력을 찾을 수 없습니다.');
    }

    await user.upload(input, file);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        '이 사진은 브라우저에서 열 수 없어요'
      );
    });
    expect(addImage).not.toHaveBeenCalled();
  });

  it('빈 프레임에서 준비 중 선택을 막고 오류 후 다시 선택할 수 있다', async () => {
    const user = userEvent.setup();
    let rejectPreparation!: Parameters<ConstructorParameters<typeof Promise<never>>[0]>[1];
    jest.mocked(prepareImageForCanvas).mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectPreparation = reject;
        })
    );
    const replaceSlotImageBySlot = jest.fn();
    const emptyFrame = new Rect({ width: 120, height: 80 });
    emptyFrame.set('name', 'slot-placeholder');
    emptyFrame.set('slot', { key: slotId, replaceable: true, filled: false });
    jest.mocked(useFabricContext).mockReturnValue({
      canvas: { getActiveObject: () => emptyFrame },
      startCrop: jest.fn(),
      replaceSlotImageBySlot,
      getActiveSlotEntity: () => ({ slotId }),
      getSlotImagePositionBySlot: () => ({ x: 0, y: 0 }),
      getSlotImageScaleBySlot: () => 100,
      exportSlotImagePreviewBySlot: () => '',
    } as unknown as ReturnType<typeof useFabricContext>);
    const view = render(<ImagePanel />);
    const input = view.container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const file = new File(['broken'], 'photo.gif', { type: 'image/gif' });
    await user.upload(input, file);
    expect(input).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('사진을 준비하는 중');
    await act(async () =>
      rejectPreparation(
        new ImagePreparationError('timeout', 'timed out')
      )
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      '사진을 준비하는 데 시간이 너무 오래 걸렸어요. 다시 시도해주세요'
    );
    expect(input).toBeEnabled();
    await user.upload(input, file);
    await waitFor(() =>
      expect(replaceSlotImageBySlot).toHaveBeenCalledWith(slotId, imageUrl)
    );
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
