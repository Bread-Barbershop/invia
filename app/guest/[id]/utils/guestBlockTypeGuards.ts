import { isJsonRecord } from '@/shared/utils/json';

import { parseGuestPayload } from '../validation/parseGuestPayload';

import type { GuestPayload } from '../types/guestTypes';

/**
 * Compatibility wrapper for legacy call sites.
 *
 * New guest validation should use parseGuestPayload so callers can inspect
 * normalized payload data and warnings. This boolean guard remains for older
 * code and tests that only need a pass/fail answer.
 */
export function isGuestPayload(x: unknown): x is GuestPayload {
  if (!isJsonRecord(x) || !isJsonRecord(x.bgm)) return false;

  // This checks the original object rather than returning the normalized payload.
  return (
    x.bgm.userBgmTitle !== undefined &&
    x.bgm.userBgmDuration !== undefined &&
    x.bgm.userBgmFileId !== undefined &&
    parseGuestPayload(x).ok
  );
}
