const STORAGE_PREFIX = 'invia:large-text:';

const listeners = new Map<string, Set<() => void>>();
// 저장소를 쓸 수 없는 브라우저에서는 이번 화면에서만 선택을 유지한다.
const sessionOverrides = new Map<string, boolean>();

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * 초대장 단위 저장 키. scope에는 초대장 코드(또는 서버가 해시한 범위 값)만
 * 넣고, 값은 on/off 1비트만 저장한다. 하객 정보는 저장하지 않는다.
 */
export function getReadingModeStorageKey(scope: string) {
  return `${STORAGE_PREFIX}${scope}`;
}

export function subscribeStoredLargeText(
  storageKey: string | null,
  onChange: () => void
): () => void {
  if (!storageKey) return () => {};
  const set = listeners.get(storageKey) ?? new Set<() => void>();
  set.add(onChange);
  listeners.set(storageKey, set);

  // 같은 초대장을 연 다른 탭에서 바꾼 선택도 반영한다.
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey) onChange();
  };
  window.addEventListener('storage', onStorage);

  return () => {
    set.delete(onChange);
    if (set.size === 0) listeners.delete(storageKey);
    window.removeEventListener('storage', onStorage);
  };
}

/** useSyncExternalStore용 스냅샷. 저장값이 없거나 읽을 수 없으면 기본 글씨다. */
export function getStoredLargeTextSnapshot(storageKey: string | null): boolean {
  if (!storageKey) return false;
  const override = sessionOverrides.get(storageKey);
  if (override !== undefined) return override;
  const storage = getStorage();
  if (!storage) return false;
  try {
    return storage.getItem(storageKey) === '1';
  } catch {
    return false;
  }
}

/** 서버 렌더와 하이드레이션 첫 렌더는 항상 기본 글씨로 맞춘다. */
export function getServerLargeTextSnapshot(): boolean {
  return false;
}

export function setStoredLargeText(storageKey: string, largeText: boolean) {
  const storage = getStorage();
  let stored = false;
  if (storage) {
    try {
      storage.setItem(storageKey, largeText ? '1' : '0');
      stored = true;
    } catch {
      // 사생활 보호 모드·용량 초과 등에서는 오류 없이 이번 화면만 유지한다.
    }
  }
  if (stored) {
    sessionOverrides.delete(storageKey);
  } else {
    sessionOverrides.set(storageKey, largeText);
  }
  listeners.get(storageKey)?.forEach(listener => listener());
}
