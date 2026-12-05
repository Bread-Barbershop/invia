'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const DIMMED_OPACITY = 0.15;
const FADE_OUT_MS = 80;
const FADE_IN_MS = 180;

export function useReadingMode() {
  const [largeText, setLargeText] = useState(false);
  const requestedLargeText = useRef(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const animation = useRef<Animation | null>(null);

  useEffect(() => {
    return () => {
      animation.current?.cancel();
      animation.current = null;
    };
  }, []);

  async function toggleReadingMode() {
    const next = !requestedLargeText.current;
    requestedLargeText.current = next;

    const body = bodyRef.current;
    const canAnimate =
      body &&
      typeof body.animate === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const opacity = canAnimate ? Number(getComputedStyle(body).opacity) : 1;
    animation.current?.cancel();
    animation.current = null;

    if (!canAnimate) {
      setLargeText(next);
      return;
    }

    const fadeOut = body.animate(
      { opacity: [opacity, DIMMED_OPACITY] },
      { duration: FADE_OUT_MS, easing: 'ease-in', fill: 'both' }
    );
    animation.current = fadeOut;
    try {
      await fadeOut.finished;
    } catch {
      // 연속 클릭 또는 화면 이탈로 취소된 전환은 적용하지 않는다.
      return;
    }
    if (animation.current !== fadeOut) return;

    // 본문이 흐려진 상태에서 글씨 크기를 바꾼 뒤 다시 표시한다.
    flushSync(() => setLargeText(next));
    fadeOut.cancel();
    animation.current = body.animate(
      { opacity: [DIMMED_OPACITY, 1] },
      { duration: FADE_IN_MS, easing: 'ease-out', fill: 'backwards' }
    );
  }

  return { largeText, toggleReadingMode, bodyRef };
}
