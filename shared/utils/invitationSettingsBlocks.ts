import { isLegacyBgmBlock } from './invitationBgm';
import { isLegacyVisualEffectsBlock } from './invitationEffects';

export function isLegacyInvitationSettingsBlock(value: unknown) {
  return isLegacyBgmBlock(value) || isLegacyVisualEffectsBlock(value);
}

export function withoutLegacyInvitationSettingsBlocks<T>(
  blocks: readonly T[]
): T[] {
  return blocks.filter(block => !isLegacyInvitationSettingsBlock(block));
}
