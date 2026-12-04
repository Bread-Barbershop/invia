import { useSyncExternalStore } from 'react';

import { AMBIENT_EFFECT_OPTIONS } from '@/shared/utils/invitationEffects';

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
  return AMBIENT_EFFECT_OPTIONS.find(option => option.value === value)?.value;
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
