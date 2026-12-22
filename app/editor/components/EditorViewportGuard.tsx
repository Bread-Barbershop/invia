'use client';

import { useEffect, useMemo, useState } from 'react';

import { ScreenTransitionLoader } from '@/components/molecules/screen-transition-loader';
import {
  CompactEditorContext,
  type EditorTool,
  useCompactEditorViewport,
} from '@/features/editor/CompactEditorContext';
import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';

import type { ReactNode } from 'react';

function EditorViewportGuard({ children }: { children: ReactNode }) {
  const compact = useCompactEditorViewport();
  const [tool, open] = useState<EditorTool | null>(null);
  if (compact === false && tool !== null) open(null);
  const hideAllCallouts = useEditorCalloutStore(state => state.hideAllCallouts);
  const controls = useMemo(
    () => (compact ? { tool, open } : null),
    [compact, tool]
  );

  useEffect(() => {
    if (compact) hideAllCallouts();
  }, [compact, hideAllCallouts]);

  if (compact === null)
    return <ScreenTransitionLoader label="에디터를 준비하는 중" />;

  // 폭이 바뀌어도 같은 편집기와 Fabric 캔버스를 유지한다.
  return (
    <CompactEditorContext.Provider value={controls}>
      <div className="h-full w-full">{children}</div>
    </CompactEditorContext.Provider>
  );
}

export default EditorViewportGuard;
