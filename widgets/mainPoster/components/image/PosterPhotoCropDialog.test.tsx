import {
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { FabricImage } from 'fabric';

import { mockCropBrowser } from '@/components/molecules/picture/test-utils/cropControls';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';
import { useFabricSlot } from '@/widgets/mainPoster/hooks/useFabricSlot';
import { findPrimarySlotTargetBySlotId } from '@/widgets/mainPoster/slot/queries';

import { PosterPhotoCropDialog } from './PosterPhotoCropDialog';

import type { Canvas, FabricObject } from 'fabric';

jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricContext: jest.fn(),
}));

function openCrop(options?: { slotId?: string; isBackground?: boolean }) {
  const drawImage = mockCropBrowser();
  jest.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue({
    drawImage,
    clearRect: jest.fn(),
    fillRect: jest.fn(),
  } as unknown as CanvasRenderingContext2D);
  jest
    .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
    .mockReturnValue('data:image/webp;base64,cropped');
  const photo = new Image(1200, 800);
  photo.src = '/photo.jpg';
  const target = new FabricImage(photo, { left: 80, top: 50, opacity: 0.7 });
  if (options?.slotId) {
    target.set('slot', { key: options.slotId, replaceable: true, filled: true });
  }
  if (options?.isBackground) {
    target.set('id', 'background-layer');
  }
  const background = new FabricImage(photo);
  const objects: FabricObject[] = [target];
  const canvas = {
    width: 300,
    height: 600,
    contains: (object: FabricObject) => objects.includes(object),
    getObjects: () => objects,
    insertAt: (index: number, object: FabricObject) =>
      objects.splice(index, 0, object),
    setActiveObject: jest.fn(),
    requestRenderAll: jest.fn(),
    remove: jest.fn((object: FabricObject) => {
      const index = objects.indexOf(object);
      if (index >= 0) objects.splice(index, 1);
    }),
    on: jest.fn(),
    off: jest.fn(),
  };
  const saveSlotHistory = jest.fn();
  const { result: slotActions } = renderHook(() =>
    useFabricSlot({
      canvas: canvas as unknown as Canvas,
      saveHistory: saveSlotHistory,
    })
  );
  const actions = {
    ...slotActions.current,
    setCropTarget: jest.fn(),
    setBackgroundImage: jest.fn().mockResolvedValue(background),
    runHistoryTransaction: jest.fn(async (change: () => Promise<void>) =>
      change()
    ),
  };
  jest
    .mocked(useFabricContext)
    .mockReturnValue(actions as unknown as ReturnType<typeof useFabricContext>);
  render(
    <div hidden>
      <PosterPhotoCropDialog
        canvas={canvas as unknown as Canvas}
        target={target}
      />
    </div>
  );
  const image = screen.getByAltText('자를 사진');
  Object.defineProperties(image, {
    naturalWidth: { value: 1200 },
    naturalHeight: { value: 800 },
  });
  fireEvent.load(image);
  fireEvent.click(screen.getByRole('button', { name: '1:1' }));
  return { drawImage, image, target, canvas, actions, background, saveSlotHistory };
}

describe('포스터 사진 자르기', () => {
  afterEach(() => jest.restoreAllMocks());

  it('미리보기가 숨겨져 있어도 자르기 창을 열고 Escape 취소를 처리한다', () => {
    const { actions } = openCrop();
    const dialog = screen.getByRole('dialog', { name: '사진 자르기' });
    expect(dialog.parentElement).toBe(document.body);
    expect(dialog).toBeVisible();
    expect(dialog).toHaveAttribute('data-crop-controls', 'true');

    const cancel = new Event('cancel', { cancelable: true });
    fireEvent(dialog, cancel);

    expect(cancel.defaultPrevented).toBe(true);
    expect(actions.setCropTarget).toHaveBeenCalledWith(null);
  });

  it.each([
    { label: '일반 사진', slotId: undefined },
    { label: '프레임 사진', slotId: 'portrait-slot' },
  ])(
    '$label 자르기에는 적용 버튼만 보이고 배경 미리보기와 포스터 비율은 표시하지 않는다',
    ({ slotId }) => {
      openCrop({ slotId });
      const dialog = within(screen.getByRole('dialog', { name: '사진 자르기' }));

      expect(dialog.getByRole('button', { name: '적용' })).toBeVisible();
      expect(dialog.queryByRole('button', { name: '자르기만 적용' })).toBeNull();
      expect(dialog.queryByRole('button', { name: '배경으로 적용' })).toBeNull();
      expect(dialog.queryByRole('button', { name: '포스터 비율' })).toBeNull();
      expect(dialog.queryByText('배경 미리보기')).toBeNull();
    }
  );

  it('일반 사진에서 정사각형으로 자르고 적용하면 원래 사진이 같은 위치에서 정사각형이 된다', async () => {
    const { target, actions } = openCrop();
    const center = target.getCenterPoint();

    fireEvent.click(screen.getByRole('button', { name: '적용' }));

    await waitFor(() =>
      expect(actions.setCropTarget).toHaveBeenCalledWith(null)
    );
    expect(target.width).toBeCloseTo(800);
    expect(target.height).toBeCloseTo(800);
    expect(target.cropX).toBeCloseTo(200);
    expect(target.getCenterPoint()).toEqual(center);
    expect(actions.setBackgroundImage).not.toHaveBeenCalled();
  });

  it('프레임 사진에서 정사각형으로 자르고 적용하면 같은 프레임의 사진만 교체되고 빈 프레임이 되지 않는다', async () => {
    const slotId = 'portrait-slot';
    const { drawImage, image, actions, target, canvas } = openCrop({ slotId });
    const replacement = new FabricImage(new Image(800, 800));
    jest.spyOn(FabricImage, 'fromURL').mockResolvedValue(replacement);

    fireEvent.click(screen.getByRole('button', { name: '적용' }));

    await waitFor(() =>
      expect(actions.setCropTarget).toHaveBeenCalledWith(null)
    );
    expect(drawImage).toHaveBeenLastCalledWith(
      image,
      expect.closeTo(200),
      0,
      expect.closeTo(800),
      800,
      0,
      0,
      800,
      800
    );
    const activeSlot = findPrimarySlotTargetBySlotId(
      canvas as unknown as Canvas,
      slotId
    );
    expect(activeSlot).toBe(replacement);
    expect(activeSlot?.get('name')).not.toBe('slot-placeholder');
    expect(canvas.contains(target)).toBe(false);
    expect(canvas.setActiveObject).toHaveBeenLastCalledWith(replacement);
    expect(actions.setBackgroundImage).not.toHaveBeenCalled();
    expect(actions.runHistoryTransaction).toHaveBeenCalledTimes(1);
  });

  it('배경 사진은 정사각형 선택 영역에서 세로 표지에 보이는 부분을 미리 보고 적용하면 같은 좌표를 배경에 반영한다', async () => {
    const { drawImage, image, target, canvas, actions, background } = openCrop({
      isBackground: true,
    });
    const dialog = within(screen.getByRole('dialog', { name: '사진 자르기' }));
    expect(dialog.getByRole('button', { name: '포스터 비율' })).toBeVisible();
    expect(dialog.getByText('배경 미리보기')).toBeVisible();
    expect(dialog.queryByRole('button', { name: '자르기만 적용' })).toBeNull();
    expect(dialog.queryByRole('button', { name: '배경으로 적용' })).toBeNull();

    const x = expect.closeTo(400);
    expect(drawImage).toHaveBeenLastCalledWith(
      image,
      x,
      0,
      400,
      800,
      0,
      0,
      160,
      320
    );

    fireEvent.click(dialog.getByRole('button', { name: '적용' }));

    await waitFor(() =>
      expect(actions.setCropTarget).toHaveBeenCalledWith(null)
    );
    expect(actions.setBackgroundImage).toHaveBeenCalledWith(target.getSrc(), {
      saveHistory: false,
      crop: { unit: 'px', x, y: 0, width: 400, height: 800 },
      opacity: 0.7,
    });
    expect(canvas.remove).not.toHaveBeenCalled();
    expect(canvas.setActiveObject).toHaveBeenCalledWith(background);
    expect(actions.runHistoryTransaction).toHaveBeenCalledTimes(1);
  });

  it('배경 적용 실패 후 취소하면 원본 배경 사진을 유지한다', async () => {
    const { canvas, actions, target } = openCrop({ isBackground: true });
    actions.setBackgroundImage.mockResolvedValueOnce(null);

    fireEvent.click(screen.getByRole('button', { name: '적용' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('다시 시도');
    fireEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(actions.setCropTarget).toHaveBeenCalledWith(null);
    expect(canvas.remove).not.toHaveBeenCalled();
    expect(target.width).toBe(1200);
  });
});
