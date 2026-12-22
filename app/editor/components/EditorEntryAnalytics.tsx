'use client';

import { useEffect, useRef } from 'react';

import { trackEditorEntry } from '@/shared/utils/analytics';

/**
 * 편집기가 실제로 열린 화면에서 한 번만 `editor_entry`를 남긴다.
 *
 * `EditorWorkspace` 안에서만 렌더되므로 청크를 내려받는 동안이나 로딩에 실패한
 * 화면에서는 기록되지 않는다.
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
