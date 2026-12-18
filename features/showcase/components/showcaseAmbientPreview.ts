import { useSyncExternalStore } from 'react';

import { isAmbientEffect } from '@/shared/utils/invitationAmbient';

export const SHOWCASE_AMBIENT_ATTRIBUTE = 'data-showcase-ambient-preview';

function subscribeToAmbientOverride(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: [SHOWCASE_AMBIENT_ATTRIBUTE],
  });
  return () => observer.disconnect();
}

function readAmbientOverride() {
  const value = document.documentElement.getAttribute(
    SHOWCASE_AMBIENT_ATTRIBUTE
  );
  return isAmbientEffect(value) ? value : undefined;
}

const subscribeToNothing = () => () => {};
const noAmbientOverride = () => undefined;

export function useShowcaseAmbientOverride(embedded: boolean) {
  return useSyncExternalStore(
    embedded ? subscribeToAmbientOverride : subscribeToNothing,
    embedded ? readAmbientOverride : noAmbientOverride,
    noAmbientOverride
  );
}
