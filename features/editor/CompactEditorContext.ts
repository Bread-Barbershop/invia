'use client';

import { createContext, useContext, useSyncExternalStore } from 'react';

import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';

export type EditorTool =
  | 'pages'
  | 'edit'
  | 'style'
  | 'more'
  | 'design'
  | 'details'
  | 'poster'
  | 'transfer';

export const CompactEditorContext = createContext<{
  tool: EditorTool | null;
  open: (tool: EditorTool | null) => void;
} | null>(null);

export const useCompactEditor = () => useContext(CompactEditorContext);

function subscribeResize(callback: () => void) {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

export function useCompactEditorViewport() {
  return useSyncExternalStore(
    subscribeResize,
    () => window.innerWidth < DESKTOP_CONTENT_MIN_WIDTH,
    () => null
  );
}
