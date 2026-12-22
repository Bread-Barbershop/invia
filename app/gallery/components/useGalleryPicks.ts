import { useSyncExternalStore } from 'react';

import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';

const KEY = 'invia:gallery:picks:v1';
const CHANGED = 'invia:gallery-picks-changed';
let temporary: string | undefined;

// 이 기기의 찜과 공유 링크 모두 현재 공개된 디자인 ID만 허용한다.
export function pickedTemplates(value: string) {
  const ids = new Set(value.split(','));
  return INVITATION_TEMPLATES.filter(template => ids.has(template.id));
}

function read() {
  if (temporary !== undefined) return temporary;
  try {
    return window.localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

function subscribe(refresh: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) refresh();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGED, refresh);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGED, refresh);
  };
}

function toggle(id: string) {
  const ids = new Set(pickedTemplates(read()).map(item => item.id));
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  const next = Array.from(ids).join(',');
  try {
    window.localStorage.setItem(KEY, next);
    temporary = undefined;
  } catch {
    temporary = next;
  }
  window.dispatchEvent(new Event(CHANGED));
}

export function useGalleryPicks() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const saved = pickedTemplates(raw ?? '');
  return {
    saved,
    ids: new Set(saved.map(item => item.id)),
    toggle,
    ready: raw !== null,
    temporary: raw !== null && temporary !== undefined,
  };
}

export type GalleryPicks = ReturnType<typeof useGalleryPicks>;
