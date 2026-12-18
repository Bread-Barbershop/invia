'use client';

import { useCallback, useEffect } from 'react';

import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';
import { isEditorShortcutBlocked } from '@/shared/utils/editorShortcutGuard';

/**
 * 편집기 `?` 도움말 투어.
 *
 * - `?` 버튼이나 `?` 키로 열고 닫는다.
 * - 투어가 열려 있으면 ← → 로 단계를 넘기고 Esc 로 닫는다.
 * - 글자를 입력 중이거나 팝업이 떠 있을 때는 단축키를 가로채지 않는다.
 */
export function useEditorHelpTour() {
  const isTourActive = useEditorCalloutStore(state => state.tour.active);
  const startTour = useEditorCalloutStore(state => state.startTour);
  const endTour = useEditorCalloutStore(state => state.endTour);
  const nextTourStep = useEditorCalloutStore(state => state.nextTourStep);
  const prevTourStep = useEditorCalloutStore(state => state.prevTourStep);
  const hideAllCallouts = useEditorCalloutStore(
    state => state.hideAllCallouts
  );

  const toggleTour = useCallback(() => {
    if (isTourActive) {
      endTour();
      return;
    }

    // 진입 안내나 상황별 힌트가 떠 있으면 먼저 정리하고 투어만 보여 준다.
    hideAllCallouts();
    startTour();
  }, [endTour, hideAllCallouts, isTourActive, startTour]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditorShortcutBlocked(event)) return;

      if (event.key === '?') {
        event.preventDefault();
        toggleTour();
        return;
      }

      if (!isTourActive) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        endTour();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        nextTourStep();
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prevTourStep();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [endTour, isTourActive, nextTourStep, prevTourStep, toggleTour]);

  return { isTourActive, toggleTour };
}
