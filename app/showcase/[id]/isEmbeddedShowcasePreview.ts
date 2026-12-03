'use client';

import { useSyncExternalStore } from 'react';

/**
 * 갤러리·홈의 미리보기 모달은 /showcase/:id를 iframe으로 띄운다.
 * 그 안에서는 초대장만 보여야 하므로 사이트 바와 제작 CTA를 숨긴다. (NEW-36)
 */
export function isEmbeddedShowcasePreview() {
  if (typeof window === 'undefined') return false;
  return window.self !== window.top;
}

const subscribeToEmbedState = () => () => {};

/**
 * 서버·하이드레이션 단계에서는 false로 그려 SEO/초기 HTML에 링크를 남기고,
 * 하이드레이션 후 iframe이면 true로 바뀐다.
 */
export function useEmbeddedShowcasePreview() {
  return useSyncExternalStore(
    subscribeToEmbedState,
    isEmbeddedShowcasePreview,
    () => false
  );
}
