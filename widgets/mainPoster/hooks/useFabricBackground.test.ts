import { act, renderHook } from '@testing-library/react';
import { FabricImage, Observable } from 'fabric';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { useFabricBackground } from './useFabricBackground';

import type { Canvas, FabricObject } from 'fabric';

function posterCanvas(width: number, height: number) {
  const objects: FabricObject[] = [];
  return Object.assign(new Observable<{ 'after:render': unknown }>(), {
    width,
    height,
    backgroundColor: '#ffffff',
    getObjects: () => objects,
    insertAt: (index: number, object: FabricObject) =>
      objects.splice(index, 0, object),
    remove: jest.fn((object: FabricObject) => {
      const index = objects.indexOf(object);
      if (index >= 0) objects.splice(index, 1);
    }),
    setActiveObject: jest.fn(),
    requestRenderAll: jest.fn(),
    contains: () => true,
  });
}

function posterImage(width: number, height: number) {
  const element = { naturalWidth: width, naturalHeight: height } as HTMLImageElement;
  return new FabricImage(element);
}

describe('포스터 배경색 복원', () => {
  it('저장된 반투명 배경과 이후 캔버스에서 복원한 색을 편집기에 표시한다', () => {
    const canvas = Object.assign(new Observable<{ 'after:render': unknown }>(), {
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
    });
    const saveHistory = jest.fn();
    const { result } = renderHook(() =>
      useFabricBackground({
        canvas: canvas as unknown as Canvas,
        saveHistory,
      })
    );

    expect(result.current.backgroundColor).toEqual({
      h: 0,
      s: 0,
      v: 100,
      a: 0.8,
    });
    act(() => {
      canvas.backgroundColor = '#182433';
      canvas.fire('after:render');
    });
    expect(result.current.backgroundColor).toEqual(
      expect.objectContaining({ a: 1 })
    );
    expect(saveHistory).not.toHaveBeenCalled();
  });

  it('배경만 변경해도 투명도를 캔버스에 기록하고 미저장 변경으로 표시한다', () => {
    const canvas = Object.assign(new Observable<{ 'after:render': unknown }>(), {
      backgroundColor: '#ffffff',
      getObjects: () => [],
      set: jest.fn(),
      requestRenderAll: jest.fn(),
    });
    const saveHistory = jest.fn();
    useEditorStore.getState().setIsDirty(false);
    const { result } = renderHook(() =>
      useFabricBackground({
        canvas: canvas as unknown as Canvas,
        saveHistory,
      })
    );

    act(() =>
      result.current.updateBackgroundColor({ h: 0, s: 0, v: 100, a: 0.8 })
    );

    expect(canvas.set).toHaveBeenCalledWith({
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      backgroundImage: null,
    });
    expect(useEditorStore.getState().isDirty).toBe(true);
    expect(saveHistory).toHaveBeenCalledTimes(1);
  });

  it('템플릿 여백과 같은 흰색을 골라도 사진 칸 바탕을 지운 변경을 저장할 수 있다', () => {
    const canvas = Object.assign(new Observable<{ 'after:render': unknown }>(), {
      backgroundColor: '#ffffff',
      backgroundImage: { type: 'Rect' },
      getObjects: () => [],
      set: jest.fn(),
      requestRenderAll: jest.fn(),
    });
    useEditorStore.getState().setIsDirty(false);
    const { result } = renderHook(() =>
      useFabricBackground({
        canvas: canvas as unknown as Canvas,
        saveHistory: jest.fn(),
      })
    );

    act(() => {
      result.current.updateBackgroundColor({ h: 0, s: 0, v: 100, a: 1 });
    });

    expect(canvas.set).toHaveBeenCalledWith({
      backgroundColor: '#ffffff',
      backgroundImage: null,
    });
    expect(useEditorStore.getState().isDirty).toBe(true);
  });
});

describe('표지 배경 사진 배율', () => {
  afterEach(() => jest.restoreAllMocks());

  it('자른 사진이 표지 전체를 채우도록 배율을 다시 계산한다', async () => {
    const photo = posterImage(750, 1624);
    jest.spyOn(FabricImage, 'fromURL').mockResolvedValue(photo);
    const canvas = posterCanvas(375, 812);
    const { result } = renderHook(() =>
      useFabricBackground({
        canvas: canvas as unknown as Canvas,
        saveHistory: jest.fn(),
      })
    );

    await act(async () => {
      await result.current.setBackgroundImage('/cover.webp', {
        saveHistory: false,
        crop: { x: 0, y: 0, width: 750, height: 1624 },
      });
    });

    expect(photo.scaleX).toBeCloseTo(0.5);
    expect(photo.scaleY).toBeCloseTo(0.5);
    expect(photo.get('imageBaseScale')).toBeCloseTo(0.5);
    expect(photo.left).toBeCloseTo(187.5);
    expect(photo.top).toBeCloseTo(406);
  });

  it('자르기 좌표가 사진 밖으로 넘어가도 사진 안으로 잘라 배경을 채운다', async () => {
    const photo = posterImage(750, 1624);
    jest.spyOn(FabricImage, 'fromURL').mockResolvedValue(photo);
    const canvas = posterCanvas(375, 812);
    const { result } = renderHook(() =>
      useFabricBackground({
        canvas: canvas as unknown as Canvas,
        saveHistory: jest.fn(),
      })
    );

    await act(async () => {
      await result.current.setBackgroundImage('/cover.webp', {
        saveHistory: false,
        crop: { x: 700, y: 1600, width: 400, height: 400 },
      });
    });

    expect(photo.cropX + photo.width).toBeLessThanOrEqual(750);
    expect(photo.cropY + photo.height).toBeLessThanOrEqual(1624);
    expect(photo.width).toBe(50);
    expect(photo.height).toBe(24);
    expect(photo.scaleY).toBeCloseTo(812 / 24);
  });
});
