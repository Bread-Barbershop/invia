'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useToast } from '@/shared/hooks/useToast';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { useFabricContext } from '../context/FabricContext';
import { STICKERS } from '../stickers/catalog';
import {
  configurePosterSticker,
  createPosterSticker,
  isPosterSticker,
  posterStickerInstanceId,
  stickerRotation,
  stickerScale,
  stickerSize,
  type PosterSticker,
} from '../stickers/fabricSticker';

import type { Canvas } from 'fabric';

type SelectedSticker = {
  id: string;
  size: number;
  rotation: number;
  locked: boolean;
};

function selectedSticker(canvas: Canvas | null) {
  if (!canvas || canvas.isDrawingMode) return null;
  const target = canvas.getActiveObject();
  return isPosterSticker(target) ? target : null;
}

function readSelection(canvas: Canvas | null): SelectedSticker | null {
  const target = selectedSticker(canvas);
  return target
    ? {
        id: target.stickerId,
        size: Math.round(stickerSize(target)),
        rotation: Math.round(stickerRotation(target.angle)),
        locked: Boolean(target.isLocked),
      }
    : null;
}

export function usePosterStickers() {
  const { canvas, isUpdating, saveHistory, toggleDrawingMode } =
    useFabricContext();
  const { error } = useToast();
  const [selection, setSelection] = useState(() => ({
    canvas,
    selected: readSelection(canvas),
  }));
  const selected =
    selection.canvas === canvas ? selection.selected : readSelection(canvas);
  const pendingTransform = useRef<PosterSticker | null>(null);

  const syncSelection = useCallback(() => {
    const next = readSelection(canvas);
    setSelection(previous => {
      const current = previous.selected;
      const unchanged =
        current === next ||
        Boolean(
          current &&
          next &&
          current.id === next.id &&
          current.size === next.size &&
          current.rotation === next.rotation &&
          current.locked === next.locked
        );
      return previous.canvas === canvas && unchanged
        ? previous
        : { canvas, selected: next };
    });
  }, [canvas]);

  const commitTransform = useCallback(() => {
    const target = pendingTransform.current;
    pendingTransform.current = null;
    if (
      target &&
      canvas &&
      !canvas.disposed &&
      !canvas.destroyed &&
      canvas.getObjects().includes(target)
    ) {
      canvas.fire('object:modified', { target });
    }
  }, [canvas]);

  useEffect(() => {
    if (!canvas) return;

    const handleSelection = () => {
      commitTransform();
      syncSelection();
    };
    const unsubscribe = canvas.on({
      'selection:created': handleSelection,
      'selection:updated': handleSelection,
      'selection:cleared': handleSelection,
      'object:modified': syncSelection,
      'object:scaling': syncSelection,
      'object:rotating': syncSelection,
    });
    return () => {
      unsubscribe();
      commitTransform();
    };
  }, [canvas, commitTransform, syncSelection]);

  function canAddTo(targetCanvas: Canvas) {
    const { selectedId, activeTab, isEdit } = useEditorStore.getState();
    return (
      !targetCanvas.disposed &&
      !targetCanvas.destroyed &&
      !isUpdating.current &&
      !isEdit &&
      selectedId === 'mainPoster' &&
      activeTab === 'sticker'
    );
  }

  function insertSticker(targetCanvas: Canvas, sticker: PosterSticker) {
    commitTransform();
    // The first addition to an empty poster still needs a pre-edit history state.
    saveHistory();
    targetCanvas.add(sticker);
    targetCanvas.setActiveObject(sticker);
    sticker.setCoords();
    targetCanvas.requestRenderAll();
  }

  async function add(id: string) {
    const definition = STICKERS.find(sticker => sticker.id === id);
    if (!canvas || !definition || !canAddTo(canvas)) return;
    try {
      const sticker = await createPosterSticker(definition);
      if (!canAddTo(canvas)) return;
      if (canvas.isDrawingMode) toggleDrawingMode(canvas, { enable: false });
      const offset =
        (canvas.getObjects().filter(isPosterSticker).length % 5) * 12;
      sticker.set({
        left: Math.round(canvas.width * 0.25) + offset,
        top: Math.round(canvas.height * 0.27) + offset,
      });
      insertSticker(canvas, sticker);
    } catch {
      if (canAddTo(canvas))
        error('스티커를 추가하지 못했어요. 다시 시도해 주세요.');
    }
  }

  async function duplicate() {
    const target = selectedSticker(canvas);
    if (!canvas || !target || !canAddTo(canvas)) return;
    commitTransform();
    try {
      const cloned = await target.clone(['name', 'stickerId']);
      if (
        !canAddTo(canvas) ||
        selectedSticker(canvas) !== target ||
        !isPosterSticker(cloned)
      )
        return;
      cloned.set({
        id: posterStickerInstanceId(),
        left: target.left + 12,
        top: target.top + 12,
      });
      configurePosterSticker(cloned);
      insertSticker(canvas, cloned);
    } catch {
      if (canAddTo(canvas))
        error('스티커를 복제하지 못했어요. 다시 시도해 주세요.');
    }
  }

  function remove() {
    const target = selectedSticker(canvas);
    if (!canvas || !target || isUpdating.current) return;
    commitTransform();
    saveHistory();
    canvas.discardActiveObject();
    canvas.remove(target);
    canvas.requestRenderAll();
  }

  function clearSelection() {
    if (!canvas || !selectedSticker(canvas) || isUpdating.current) return;
    commitTransform();
    canvas.discardActiveObject();
    canvas.requestRenderAll();
  }

  function transform(
    target: PosterSticker,
    patch: { scaleX: number; scaleY: number } | { angle: number }
  ) {
    if (!pendingTransform.current) {
      saveHistory();
      pendingTransform.current = target;
    }
    target.set(patch);
    target.setCoords();
    canvas?.requestRenderAll();
    syncSelection();
  }

  function changeSize(value: number) {
    const target = selectedSticker(canvas);
    if (
      !target ||
      target.isLocked ||
      isUpdating.current ||
      !Number.isFinite(value)
    )
      return;
    const scale = stickerScale(target, value);
    if (target.scaleX === scale && target.scaleY === scale) return;
    transform(target, { scaleX: scale, scaleY: scale });
  }

  function changeRotation(value: number) {
    const target = selectedSticker(canvas);
    if (
      !target ||
      target.isLocked ||
      isUpdating.current ||
      !Number.isFinite(value)
    )
      return;
    const angle = Math.max(-180, Math.min(180, value));
    if (target.angle === angle) return;
    transform(target, { angle });
  }

  return {
    selected,
    add,
    duplicate,
    remove,
    changeSize,
    changeRotation,
    commitTransform,
    clearSelection,
  };
}
