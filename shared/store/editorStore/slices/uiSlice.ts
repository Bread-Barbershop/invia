import { StateCreator } from 'zustand';

import { EditorState, UISlice } from '@/shared/types/block';

export const createUISlice: StateCreator<
  EditorState,
  [],
  [],
  UISlice
> = set => ({
  isEdit: false,
  setIsEdit: (isEdit: boolean) => set({ isEdit }),
  globalStyleCategory: 'preset',
  setGlobalStyleCategory: globalStyleCategory => set({ globalStyleCategory }),
  selectedId: null,
  selectedBlock: id =>
    set({
      selectedId: id,
    }),
  activeTab: null,
  setActiveTab: tab => set({ activeTab: tab }),
  drawingConfig: {
    width: 5,
    color: {
      h: 0,
      s: 0,
      v: 0,
      a: 1,
    },
  },
  setDrawingConfig: config =>
    set(state => ({
      drawingConfig: { ...state.drawingConfig, ...config },
    })),
  shapeConfig: {
    strokeWidth: 2,
    strokeColor: { h: 0, s: 0, v: 0, a: 1 },
    fillColor: { h: 0, s: 0, v: 0, a: 0 },
  },
  setShapeConfig: config =>
    set(state => ({
      shapeConfig: { ...state.shapeConfig, ...config },
    })),
  isLoadingPoster: false,
  isApplyingPosterTemplate: false,
  isDirty: false,
  editRevision: 0,
  setIsDirty: (isDirty: boolean) =>
    set(state => ({
      isDirty,
      hasUnreplayedChanges: isDirty,
      ...(isDirty ? { editRevision: state.editRevision + 1 } : null),
    })),
});
