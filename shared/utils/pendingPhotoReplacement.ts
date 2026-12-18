const pendingReplacements = new Set<symbol>();

export const PENDING_PHOTO_REPLACEMENT_MESSAGE =
  '사진을 처리하고 있어요. 잠시 후 다시 저장해 주세요.';

/** Registers an in-flight photo replacement and returns an idempotent release. */
export function registerPendingPhotoReplacement() {
  const token = Symbol('photo-replacement');
  pendingReplacements.add(token);
  let released = false;

  return () => {
    if (released) return;
    released = true;
    pendingReplacements.delete(token);
  };
}

export function hasPendingPhotoReplacement() {
  return pendingReplacements.size > 0;
}
