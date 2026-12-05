'use client';

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const DIMMED_OPACITY = 0.15;
const FADE_OUT_MS = 80;
const FADE_IN_MS = 180;

export function useReadingMode<PosterElement extends HTMLElement>() {
  const [largeText, setLargeText] = useState(false);
  const requestedLargeText = useRef(false);
  const posterRef = useRef<PosterElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const animations = useRef<Animation[]>([]);

  useEffect(() => {
    return () => {
      animations.current.forEach(animation => animation.cancel());
      animations.current = [];
    };
  }, []);

  async function toggleReadingMode() {
    const next = !requestedLargeText.current;
    requestedLargeText.current = next;

    const elements = [posterRef.current, bodyRef.current].filter(
      element => element !== null
    );
    const canAnimate =
      elements.length > 0 &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
      elements.every(element => typeof element.animate === 'function');
    const currentOpacity = canAnimate
      ? elements.map(element => Number(getComputedStyle(element).opacity))
      : [];
    animations.current.forEach(animation => animation.cancel());
    animations.current = [];

    if (!canAnimate) {
      setLargeText(next);
      return;
    }

    const fadeOut = elements.map((element, index) =>
      element.animate(
        { opacity: [currentOpacity[index], DIMMED_OPACITY] },
        {
          duration: FADE_OUT_MS,
          easing: 'ease-in',
          fill: 'both',
        }
      )
    );
    animations.current = fadeOut;
    await Promise.allSettled(fadeOut.map(animation => animation.finished));
    if (animations.current !== fadeOut) return;

    // 페이드 아웃 상태가 풀리기 전에 표지와 본문의 크기를 함께 바꾼다.
    flushSync(() => setLargeText(next));
    fadeOut.forEach(animation => animation.cancel());
    animations.current = elements.map(element =>
      element.animate(
        { opacity: [DIMMED_OPACITY, 1] },
        {
          duration: FADE_IN_MS,
          easing: 'ease-out',
          fill: 'backwards',
        }
      )
    );
  }

  return { largeText, toggleReadingMode, posterRef, bodyRef };
}
