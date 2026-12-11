import { act, fireEvent, renderHook } from '@testing-library/react';
import { Canvas } from 'fabric';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useKeyboardEvents } from './useKeyboardEvents';

const mockHandleDeleteShape = jest.fn();
const mockUndo = jest.fn();
const mockNoop = jest.fn();

jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricContext: () => ({
    copy: mockNoop,
    paste: mockNoop,
    lock: mockNoop,
    unLock: mockNoop,
    moveUp: mockNoop,
    moveDown: mockNoop,
    moveTop: mockNoop,
    moveBottom: mockNoop,
    undo: mockUndo,
    redo: mockNoop,
    handleDeleteShape: mockHandleDeleteShape,
    toggleDrawingMode: mockNoop,
  }),
}));

describe('캔버스 키보드 단축키', () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    window.innerWidth = 1440;
    mockHandleDeleteShape.mockClear();
    mockUndo.mockClear();
    act(() => useEditorStore.getState().reset());
    act(() => {
      const state = useEditorStore.getState();
      state.addBlock('wedding', 'greeting', 'test-greeting');
      state.selectedBlock('test-greeting');
    });
  });

  afterEach(() => {
    window.innerWidth = originalInnerWidth;
    act(() => useEditorStore.getState().reset());
  });

  it('블록이 선택된 상태에서 Delete 키를 눌러도 캔버스 객체 삭제를 호출하지 않는다', () => {
    const activeObject = {};
    const canvas = {
      getActiveObjects: () => [activeObject],
      getActiveObject: () => activeObject,
      discardActiveObject: jest.fn(),
      renderAll: jest.fn(),
      isDrawingMode: false,
    } as unknown as Canvas;
    const mouseInCanvasRef = { current: true };

    renderHook(() => useKeyboardEvents(canvas, mouseInCanvasRef));
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true })
    );

    expect(mockHandleDeleteShape).not.toHaveBeenCalled();
  });

  it('포스터를 선택한 상태에서 Delete 키를 누르면 선택된 캔버스 객체를 삭제한다', () => {
    act(() => useEditorStore.getState().selectedBlock('mainPoster'));
    const activeObject = {};
    const canvas = {
      getActiveObjects: () => [activeObject],
      getActiveObject: () => activeObject,
      discardActiveObject: jest.fn(),
      renderAll: jest.fn(),
      isDrawingMode: false,
    } as unknown as Canvas;
    const mouseInCanvasRef = { current: true };

    renderHook(() => useKeyboardEvents(canvas, mouseInCanvasRef));
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true })
    );

    expect(mockHandleDeleteShape).toHaveBeenCalledWith(
      canvas,
      expect.objectContaining({ key: 'Delete' })
    );
  });

  it('선택한 텍스트를 방향키로 옮기고 편집 중이거나 잠긴 축은 유지한다', () => {
    act(() => useEditorStore.getState().selectedBlock('mainPoster'));
    const text = {
      type: 'textbox', getSelectionStyles: jest.fn(), left: 100, top: 50,
      isEditing: false, lockMovementX: false, lockMovementY: true,
      set: jest.fn(), setCoords: jest.fn(),
    };
    const canvas = {
      getActiveObjects: () => [text], getActiveObject: () => text,
      requestRenderAll: jest.fn(), fire: jest.fn(),
    } as unknown as Canvas;
    renderHook(() => useKeyboardEvents(canvas, { current: true }));
    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    expect(text.set).toHaveBeenCalledWith({ left: 101, top: 50 });
    expect(canvas.fire).toHaveBeenCalledWith('object:modified', { target: text, action: 'drag' });
    fireEvent.keyDown(document.body, { key: 'ArrowDown' });
    text.isEditing = true;
    fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
    expect(text.set).toHaveBeenCalledTimes(1);
  });

  it('드롭다운에 포커스가 있으면 포스터 실행 취소 단축키를 무시한다', () => {
    const canvas = {
      getActiveObjects: () => [],
      getActiveObject: () => null,
    } as unknown as Canvas;
    const trigger = document.createElement('button');
    trigger.setAttribute('role', 'combobox');
    document.body.append(trigger);
    trigger.focus();
    renderHook(() => useKeyboardEvents(canvas, { current: true }));

    fireEvent.keyDown(trigger, { key: 'z', code: 'KeyZ', ctrlKey: true });
    trigger.remove();

    expect(mockUndo).not.toHaveBeenCalled();
  });

  it('스티커 삭제 후 선택이 없어도 카탈로그에서 되돌릴 수 있고 검색 입력은 그대로 편집한다', () => {
    useEditorStore.setState({ selectedId: 'mainPoster', activeTab: 'sticker' });
    const canvas = {
      getActiveObjects: () => [],
      getActiveObject: () => undefined,
    } as unknown as Canvas;
    const gallery = document.createElement('div');
    const search = document.createElement('input');
    document.body.append(gallery, search);
    renderHook(() => useKeyboardEvents(canvas, { current: false }));

    try {
      fireEvent.keyDown(gallery, { key: 'z', code: 'KeyZ', ctrlKey: true });
      expect(mockUndo).toHaveBeenCalledTimes(1);

      fireEvent.keyDown(search, { key: 'z', code: 'KeyZ', ctrlKey: true });
      expect(mockUndo).toHaveBeenCalledTimes(1);
    } finally {
      gallery.remove();
      search.remove();
    }
  });
});
