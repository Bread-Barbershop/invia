'use client';

import { useEffect, useMemo, useState } from 'react';

import { ScreenTransitionLoader } from '@/components/molecules/screen-transition-loader';
import {
  CompactEditorContext,
  type EditorTool,
  useEditorViewport,
} from '@/features/editor/CompactEditorContext';
import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';

import type { ReactNode } from 'react';

function EditorViewportGuard({ children }: { children: ReactNode }) {
  const layout = useEditorViewport();
  const compact = layout === 'phone' || layout === 'split';
  const [batch, setBatch] = useState<string[]>([]);
  useEffect(() => {
    if (!batch.length) return;
    const timeout = window.setTimeout(() => setBatch([]), 8000);
    return () => window.clearTimeout(timeout);
  }, [batch]);
  const [tool, open] = useState<EditorTool | null>(null);
  if (layout === 'desktop' && tool !== null) open(null);
  const hideAllCallouts = useEditorCalloutStore(state => state.hideAllCallouts);
  const controls = useMemo(
    () =>
      compact
        ? { tool, open, batch, setBatch, split: layout === 'split' }
        : null,
    [compact, layout, tool, batch]
  );

  useEffect(() => {
    if (compact) hideAllCallouts();
  }, [compact, hideAllCallouts]);

  if (layout === null)
    return <ScreenTransitionLoader label="에디터를 준비하는 중" />;

  // 폭이 바뀌어도 같은 편집기와 Fabric 캔버스를 유지한다.
  return (
    <CompactEditorContext.Provider value={controls}>
      <div className="h-full w-full">{children}</div>
    </CompactEditorContext.Provider>
  );
}

export default EditorViewportGuard;
