'use client';

import { useEffect, useRef } from 'react';

import { trackEditorEntry } from '@/shared/utils/analytics';

/**
 * 편집기가 실제로 열린 화면에서 한 번만 `editor_entry`를 남긴다.
 *
 * 이 컴포넌트는 `EditorViewportGuard`가 편집기 본문을 마운트할 때만 함께 렌더된다.
 * 1340px 미만에서는 가드가 안내 화면만 그리고 children을 마운트하지 않으므로
 * 좁은 화면 제작 제한 화면에서는 이벤트가 기록되지 않는다.
 */
export default function EditorEntryAnalytics({
  hasTemplate,
}: {
  hasTemplate: boolean;
}) {
  const recorded = useRef(false);

  useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    trackEditorEntry(hasTemplate);
  }, [hasTemplate]);

  return null;
}
