import { useSyncExternalStore } from 'react';

import {
  isAmbientEffect,
  normalizeAmbientMotion,
} from '@/shared/utils/invitationAmbient';

export const SHOWCASE_AMBIENT_ATTRIBUTE = 'data-showcase-ambient-preview';
export const SHOWCASE_AMBIENT_MOTION_ATTRIBUTE = 'data-showcase-ambient-motion';

function subscribeToAmbientOverride(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: [
      SHOWCASE_AMBIENT_ATTRIBUTE,
      SHOWCASE_AMBIENT_MOTION_ATTRIBUTE,
    ],
  });
  return () => observer.disconnect();
}

function readAmbientOverride() {
  const value = document.documentElement.getAttribute(
    SHOWCASE_AMBIENT_ATTRIBUTE
  );
  return isAmbientEffect(value) ? value : undefined;
}

function readAmbientMotion() {
  return (
    document.documentElement.getAttribute(SHOWCASE_AMBIENT_MOTION_ATTRIBUTE) ??
    undefined
  );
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

export function useShowcaseAmbientMotionOverride(embedded: boolean) {
  const value = useSyncExternalStore(
    embedded ? subscribeToAmbientOverride : subscribeToNothing,
    embedded ? readAmbientMotion : noAmbientOverride,
    noAmbientOverride
  );
  if (!value) return;
  try {
    return normalizeAmbientMotion(JSON.parse(value));
  } catch {
    return undefined;
  }
}
