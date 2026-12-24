'use client';

import { useLayoutEffect, useRef, type RefObject } from 'react';

// 저장 확인을 누른 뒤 저장 준비로 화면이 잠깐 멈춰도 이어진 창으로 본다.
const HANDOFF_MS = 300;

let previous = { since: 0, closedAt: Number.NEGATIVE_INFINITY };

/**
 * 창이 닫히자마자 다음 창이 열리면(저장 확인 → 저장 중 → 공유) 배경 블러가
 * 풀렸다가 다시 걸리며 깜빡인다. 이어진 창은 앞 창의 배경이 나타나던 지점부터
 * 이어 가고, 창만 새로 나타낸다. (.modal-reveal)
 */
export function useBackdropHandoff(
  ref: RefObject<HTMLElement | null>,
  open = true
) {
  const shown = useRef<{ element: HTMLElement; since: number } | null>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!open || !element) {
      shown.current = null;
      return;
    }

    // 개발 모드는 effect를 두 번 실행하므로 같은 창은 처음 판단을 유지한다.
    if (shown.current?.element !== element) {
      const now = performance.now();
      const kept = now - previous.closedAt < HANDOFF_MS;
      const since = kept ? previous.since : now;
      shown.current = { element, since };
      element.toggleAttribute('data-backdrop-kept', kept);
      element.style.setProperty(
        '--backdrop-delay',
        `${Math.round(since - now)}ms`
      );
    }

    const { since } = shown.current;
    return () => {
      previous = { since, closedAt: performance.now() };
    };
  }, [ref, open]);
}
