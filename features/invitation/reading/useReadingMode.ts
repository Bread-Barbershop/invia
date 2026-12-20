'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { flushSync } from 'react-dom';

import {
  getReadingModeStorageKey,
  getServerLargeTextSnapshot,
  getStoredLargeTextSnapshot,
  setStoredLargeText,
  subscribeStoredLargeText,
} from './readingModePreference';

const DIMMED_OPACITY = 0.15;
const FADE_OUT_MS = 80;
const FADE_IN_MS = 180;

/**
 * storageScope가 있으면 독자가 고른 큰 글씨를 그 초대장 단위로 브라우저에
 * 기억해 새로고침·재진입 후에도 복원한다. 초대장 코드가 없는 화면(초안
 * 편집기 등)은 scope를 넘기지 않아 기억하지 않고 기본 글씨로 시작한다.
 * allowLargeText가 false면 저장값이 있어도 적용하지 않는다.
 */
export function useReadingMode(allowLargeText = true, storageScope?: string) {
  const storageKey = storageScope
    ? getReadingModeStorageKey(storageScope)
    : null;
  // 서버 렌더는 기본 글씨로 맞추고, 하이드레이션 직후 저장값으로 맞춘다.
  // 초기 렌더에서 localStorage를 직접 읽으면 서버 HTML과 어긋난다.
  const storedLargeText = useSyncExternalStore(
    useCallback(
      (onChange: () => void) => subscribeStoredLargeText(storageKey, onChange),
      [storageKey]
    ),
    useCallback(() => getStoredLargeTextSnapshot(storageKey), [storageKey]),
    getServerLargeTextSnapshot
  );
  const [unscopedLargeText, setUnscopedLargeText] = useState(false);
  const preferredLargeText = storageKey ? storedLargeText : unscopedLargeText;
  const requestedLargeText = useRef(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const animation = useRef<Animation | null>(null);

  // 복원·초대장 전환·다른 탭 변경으로 선택이 바뀌면 다음 토글 기준도 맞춘다.
  useEffect(() => {
    requestedLargeText.current = preferredLargeText;
  }, [preferredLargeText, storageKey]);

  function applyLargeText(next: boolean) {
    if (storageKey) {
      setStoredLargeText(storageKey, next);
    } else {
      setUnscopedLargeText(next);
    }
  }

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
      applyLargeText(next);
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
      applyLargeText(next);
      return;
    }

    // 본문이 흐려진 상태에서 글씨 크기를 바꾼 뒤 다시 표시한다.
    flushSync(() => applyLargeText(next));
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
