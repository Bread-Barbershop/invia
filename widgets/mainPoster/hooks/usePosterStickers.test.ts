import { act, renderHook } from '@testing-library/react';
import {
  type Canvas,
  type CanvasEvents,
  FabricImage,
  type FabricObject,
  Observable,
} from 'fabric';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { useFabricContext } from '../context/FabricContext';
import { STICKER_SHEETS } from '../stickers/catalog';
import { getImagePanelMode } from '../utils/imageSlot';

import { useFabric } from './useFabric';
import { usePosterStickers } from './usePosterStickers';

jest.mock('../context/FabricContext', () => ({ useFabricContext: jest.fn() }));

const sprite = 'data:image/webp;base64,YXJ0';
const drawImage = jest.fn();
const loadedSources: string[] = [];

class MemoryCanvas extends Observable<CanvasEvents> {
  width = 375;
  height = 812;
  isDrawingMode = false;
  elements = { container: document.createElement('div') };
  requestRenderAll = jest.fn();
  bringObjectForward = jest.fn();
  private objects: FabricObject[] = [];
  private active: FabricObject | undefined;

  get = () => undefined;
  getObjects = () => this.objects;
  getActiveObject = () => this.active;
  getActiveObjects = () => (this.active ? [this.active] : []);

  add(target: FabricObject) {
    this.objects.push(target);
    this.fire('object:added', { target });
  }

  remove(...targets: FabricObject[]) {
    this.objects = this.objects.filter(target => !targets.includes(target));
    targets.forEach(target => this.fire('object:removed', { target }));
  }

  setActiveObject(target: FabricObject) {
    const deselected = this.getActiveObjects();
    this.active = target;
    this.fire(deselected.length ? 'selection:updated' : 'selection:created', {
      selected: [target],
      deselected,
    });
  }

  discardActiveObject() {
    const deselected = this.getActiveObjects();
    this.active = undefined;
    if (deselected.length) this.fire('selection:cleared', { deselected });
  }

  toObject(fields: string[]) {
    return { objects: this.objects.map(target => target.toObject(fields)) };
  }

  async loadFromJSON(json: string) {
    const { objects } = JSON.parse(json) as {
      objects: Parameters<typeof FabricImage.fromObject>[0][];
    };
    this.objects = await Promise.all(
      objects.map(object => FabricImage.fromObject(object))
    );
  }
}

function setup() {
  const canvas = new MemoryCanvas();
  const fabric = renderHook(useFabric);
  act(() => fabric.result.current.setCanvas(canvas as unknown as Canvas));
  fabric.result.current.setupEventListeners(canvas as unknown as Canvas);
  jest.mocked(useFabricContext).mockImplementation(
    () =>
      ({
        ...fabric.result.current,
        toggleDrawingMode: () => {
          canvas.isDrawingMode = false;
        },
      }) as unknown as ReturnType<typeof useFabricContext>
  );
  return {
    canvas,
    fabric: fabric.result,
    stickers: renderHook(usePosterStickers).result,
  };
}

describe('포스터 스티커 캔버스', () => {
  beforeEach(() => {
    useEditorStore.getState().reset();
    useEditorStore.setState({ selectedId: 'mainPoster', activeTab: 'sticker' });
    loadedSources.length = 0;
    const setSource = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      'src'
    )?.set;
    jest
      .spyOn(HTMLImageElement.prototype, 'src', 'set')
      .mockImplementation(function (this: HTMLImageElement, url) {
        setSource?.call(this, url);
        loadedSources.push(url);
        const width = Object.values<string>(STICKER_SHEETS).includes(url)
          ? 1254
          : 314;
        Object.defineProperties(this, {
          naturalWidth: { value: width, configurable: true },
          naturalHeight: { value: width, configurable: true },
        });
        this.dispatchEvent(new Event('load'));
      });
    jest
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D);
    jest
      .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
      .mockReturnValue(sprite);
  });

  afterEach(() => jest.restoreAllMocks());

  it('선택한 타일만 캔버스에 추가하고 복제 및 붙여넣기마다 별도 ID를 저장한다', async () => {
    const { canvas, fabric, stickers } = setup();
    canvas.isDrawingMode = true;

    await act(() => stickers.current.add('pink-peony'));

    expect(canvas.isDrawingMode).toBe(false);
    expect(drawImage).toHaveBeenCalledWith(
      expect.any(HTMLImageElement),
      314,
      0,
      313,
      314,
      0,
      0,
      313,
      314
    );
    expect(stickers.current.selected).toEqual({
      id: 'pink-peony',
      size: 100,
      rotation: 0,
      locked: false,
    });
    expect(getImagePanelMode(canvas.getActiveObject())).toBeNull();

    await act(() => stickers.current.duplicate());
    await act(() => fabric.current.copy());
    await act(() => fabric.current.paste());

    const objects = fabric.current.exportIntersectedJSON()?.objects ?? [];
    expect(objects).toHaveLength(3);
    expect(
      new Set(objects.map(object => ('id' in object ? object.id : undefined)))
        .size
    ).toBe(3);
    for (const object of objects) {
      expect(object).toMatchObject({
        type: 'Image',
        id: expect.stringMatching(/^sticker-/),
        src: sprite,
        stickerId: 'pink-peony',
      });
      expect(object).not.toHaveProperty('slot');
    }
  });

  it('새 시트 스티커는 해당 스프라이트 시트에서 잘라 추가한다', async () => {
    const { stickers } = setup();

    await act(() => stickers.current.add('navy-star'));

    expect(loadedSources).toContain(STICKER_SHEETS.deep);
    expect(drawImage).toHaveBeenCalledWith(
      expect.any(HTMLImageElement),
      627,
      0,
      314,
      314,
      0,
      0,
      314,
      314
    );
    expect(stickers.current.selected).toEqual({
      id: 'navy-star',
      size: 100,
      rotation: 0,
      locked: false,
    });
  });

  it('슬라이더 조작을 한 번만 기록하고 스티커 잠금, 삭제 및 되돌리기를 동기화한다', async () => {
    const { canvas, fabric, stickers } = setup();
    await act(() => stickers.current.add('cherry-bow'));
    const sticker = canvas.getActiveObject()!;
    const removed = jest.fn();
    canvas.on('object:removed', removed);

    act(() => {
      stickers.current.changeSize(145);
      stickers.current.changeSize(300);
      stickers.current.changeRotation(-75);
      stickers.current.commitTransform();
    });
    expect(stickers.current.selected).toMatchObject({
      size: 220,
      rotation: -75,
    });

    await act(() => fabric.current.undo());
    expect(canvas.getObjects()).toHaveLength(1);
    expect(canvas.getObjects()[0]).toMatchObject({
      angle: 0,
      stickerId: 'cherry-bow',
    });
    expect(stickers.current.selected).toBeNull();
    await act(() => fabric.current.redo());
    expect(canvas.getObjects()[0]).toMatchObject({
      angle: -75,
      stickerId: 'cherry-bow',
    });

    const restored = canvas.getObjects()[0];
    expect(restored.get('id')).toBe(sticker.get('id'));
    act(() => {
      canvas.setActiveObject(restored);
      fabric.current.lock(restored);
      stickers.current.changeSize(45);
    });
    expect(stickers.current.selected).toMatchObject({
      size: 220,
      locked: true,
    });
    await act(() =>
      fabric.current.handleDeleteShape(
        canvas as unknown as Canvas,
        undefined,
        true
      )
    );
    expect(removed).toHaveBeenCalledWith({ target: restored });
    expect(stickers.current.selected).toBeNull();
    expect(useEditorStore.getState().activeTab).toBe('sticker');
    await act(() => fabric.current.undo());
    expect(canvas.getObjects()[0]).toMatchObject({
      isLocked: true,
      stickerId: 'cherry-bow',
    });
  });
});
