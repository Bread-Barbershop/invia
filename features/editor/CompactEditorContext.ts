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
  split: boolean;
  batch?: string[];
  setBatch?: (ids: string[]) => void;
  tool: EditorTool | null;
  open: (tool: EditorTool | null) => void;
} | null>(null);

export const useCompactEditor = () => useContext(CompactEditorContext);

function subscribeResize(callback: () => void) {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

// 캔버스와 설정을 동시에 열 때 각각 최소 320px과 바깥 여백이 필요하다.
export function getEditorLayout(width: number) {
  if (width >= DESKTOP_CONTENT_MIN_WIDTH) return 'desktop';
  return width >= 680 ? 'split' : 'phone';
}

export function useEditorViewport() {
  return useSyncExternalStore(
    subscribeResize,
    () => getEditorLayout(window.innerWidth),
    () => null
  );
}
