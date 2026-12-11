import { Canvas } from 'fabric';
import { useEffect, RefObject } from 'react';
import { useShallow } from 'zustand/shallow';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import {
  isEditorEditableTarget,
  isEditorShortcutBlocked,
  shouldIgnoreEditorShortcut,
} from '@/shared/utils/editorShortcutGuard';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

import { isPosterSticker } from '../stickers/fabricSticker';
import { isTextboxObject } from '../utils/fabricUtils';

const arrowOffsets: Partial<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export const useKeyboardEvents = (
  canvas: Canvas | null,
  isMouseInCanvasRef: RefObject<boolean>
) => {
  const {
    copy,
    paste,
    lock,
    unLock,
    moveUp,
    moveDown,
    moveTop,
    moveBottom,
    undo,
    redo,
    handleDeleteShape,
    toggleDrawingMode,
  } = useFabricContext();

  const { setActiveTab } = useEditorStore(
    useShallow(state => ({
      setActiveTab: state.setActiveTab,
    }))
  );

  useEffect(() => {
    if (!canvas) return;

    const handleKeyboard = (e: KeyboardEvent) => {
      if (isEditorEditableTarget(e.target)) return;

      const hasActiveObj = canvas.getActiveObjects().length > 0;
      const mod = e.ctrlKey || e.metaKey;
      const { selectedId, activeTab, isEdit } = useEditorStore.getState();
      const isStickerTab =
        !isEdit && selectedId === 'mainPoster' && activeTab === 'sticker';
      const isStickerHistoryOrPaste =
        isStickerTab && mod && (e.code === 'KeyZ' || e.code === 'KeyV');
      if (isStickerTab && isEditorShortcutBlocked(e)) return;
      if (
        !isMouseInCanvasRef.current &&
        !hasActiveObj &&
        !isStickerHistoryOrPaste
      )
        return;

      const offset = arrowOffsets[e.key];
      if (offset) {
        const target = canvas.getActiveObject();
        const isSticker = isPosterSticker(target);
        const blocked = isSticker
          ? mod || e.altKey || isEditorShortcutBlocked(e)
          : shouldIgnoreEditorShortcut(e);
        if (
          blocked ||
          (e.target !== document.body && e.target !== canvas.upperCanvasEl) ||
          selectedId !== 'mainPoster' ||
          canvas.isDrawingMode ||
          !target ||
          (!isSticker && (!isTextboxObject(target) || target.isEditing)) ||
          (offset[0] && target.lockMovementX) ||
          (offset[1] && target.lockMovementY)
        )
          return;

        e.preventDefault();
        const step = isSticker && e.shiftKey ? 10 : 1;
        target.set({
          left: target.left + offset[0] * step,
          top: target.top + offset[1] * step,
        });
        target.setCoords();
        canvas.requestRenderAll();
        canvas.fire('object:modified', { target, action: 'drag' });
        return;
      }

      if (mod && e.code === 'KeyC') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;
        if (activeObj && !isEditingText) {
          e.preventDefault();
          copy();
        }
      }

      if (mod && e.code === 'KeyV') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;
        if (!isEditingText) {
          e.preventDefault();
          paste();
        }
      }

      if (mod && !e.shiftKey && e.code === 'KeyL') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;
        if (activeObj && !isEditingText) {
          e.preventDefault();
          lock(activeObj);
        }
      }

      if (mod && e.shiftKey && e.code === 'KeyL') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;
        if (activeObj && !isEditingText) {
          e.preventDefault();
          unLock(activeObj);
        }
      }

      if (mod && e.shiftKey && e.code === 'BracketLeft') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;
        if (activeObj && !isEditingText) {
          e.preventDefault();
          moveTop(activeObj);
        }
      }

      if (mod && e.shiftKey && e.code === 'BracketRight') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;
        if (activeObj && !isEditingText) {
          e.preventDefault();
          moveBottom(activeObj);
        }
      }

      if (mod && !e.shiftKey && e.code === 'BracketLeft') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;
        if (activeObj && !isEditingText) {
          e.preventDefault();
          moveUp(activeObj);
        }
      }

      if (mod && !e.shiftKey && e.code === 'BracketRight') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;
        if (activeObj && !isEditingText) {
          e.preventDefault();
          moveDown(activeObj);
        }
      }

      if (e.key === 'Delete') {
        if (shouldIgnoreEditorShortcut(e)) return;

        const { block, selectedId } = useEditorStore.getState();
        const isSelectedBlock =
          selectedId !== null &&
          selectedId !== 'mainPoster' &&
          block.some(item => item.id === selectedId);

        if (!isSelectedBlock) {
          handleDeleteShape(canvas, e);
        }
      }

      if (mod && !e.shiftKey && e.code === 'KeyZ') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;

        if (!isEditingText) {
          e.preventDefault();
          undo();
        }
      }

      if (mod && e.shiftKey && e.code === 'KeyZ') {
        const activeObj = canvas.getActiveObject();
        const isEditingText =
          activeObj && 'isEditing' in activeObj && activeObj.isEditing;

        if (!isEditingText) {
          e.preventDefault();
          redo();
        }
      }

      if (e.key === 'Escape') {
        canvas.discardActiveObject();
        if (canvas.isDrawingMode) {
          toggleDrawingMode(canvas, { enable: false });
          setActiveTab('background');
        }
        canvas.renderAll();
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, [
    canvas,
    isMouseInCanvasRef,
    copy,
    paste,
    handleDeleteShape,
    moveUp,
    moveDown,
    moveTop,
    moveBottom,
    lock,
    unLock,
    undo,
    redo,
    toggleDrawingMode,
    setActiveTab,
  ]);
};
