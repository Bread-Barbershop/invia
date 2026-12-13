'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const DIMMED_OPACITY = 0.15;
const FADE_OUT_MS = 80;
const FADE_IN_MS = 180;

export function useReadingMode(allowLargeText = true) {
  const [preferredLargeText, setPreferredLargeText] = useState(false);
  const requestedLargeText = useRef(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const animation = useRef<Animation | null>(null);

  useEffect(() => {
    return () => {
      const activeAnimation = animation.current;
      animation.current = null;
      activeAnimation?.cancel();
    };
  }, []);

  useEffect(() => {
    if (!allowLargeText) animation.current?.cancel();
  }, [allowLargeText]);

  async function toggleReadingMode() {
    if (!allowLargeText) return;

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
      setPreferredLargeText(next);
      return;
    }

    const fadeOut = body.animate(
      { opacity: [opacity, DIMMED_OPACITY] },
      { duration: FADE_OUT_MS, easing: 'ease-in', fill: 'both' }
    );
    animation.current = fadeOut;
    const fadedOut = await fadeOut.finished.then(
      () => fadeOut.playState !== 'idle',
      () => false
    );
    if (animation.current !== fadeOut) return;

    if (!fadedOut) {
      // 숨긴 동안에는 전환 없이 마지막 선택만 기억한다.
      animation.current = null;
      setPreferredLargeText(next);
      return;
    }

    // 본문이 흐려진 상태에서 글씨 크기를 바꾼 뒤 다시 표시한다.
    flushSync(() => setPreferredLargeText(next));
    fadeOut.cancel();
    animation.current = body.animate(
      { opacity: [DIMMED_OPACITY, 1] },
      { duration: FADE_IN_MS, easing: 'ease-out', fill: 'backwards' }
    );
  }

  return {
    largeText: allowLargeText && preferredLargeText,
    toggleReadingMode,
    bodyRef,
  };
}
