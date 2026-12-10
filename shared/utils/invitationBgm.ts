import type { BgmData } from '@/shared/types/invitationSave';

import { isJsonRecord } from './json';

export const DEFAULT_INVITATION_BGM: Readonly<BgmData> = {
  selectedBgmId: null,
  isLoop: false,
  volume: 0.2,
  userBgmTitle: null,
  userBgmDuration: null,
  userBgmFileId: null,
};

export function isLegacyBgmBlock(
  value: unknown
): value is Record<string, unknown> & { component: 'bgm' } {
  return isJsonRecord(value) && value.component === 'bgm';
}

export function withoutLegacyBgmBlocks<T>(blocks: readonly T[]): T[] {
  return blocks.filter(block => !isLegacyBgmBlock(block));
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

function legacyBgm(blocks: readonly unknown[]): BgmData {
  for (const block of blocks) {
    if (!isLegacyBgmBlock(block)) continue;
    const props = block.props;
    if (!isJsonRecord(props) || typeof props.selectedBgmId !== 'string')
      continue;
    const selectedBgmId = props.selectedBgmId.trim();
    if (!selectedBgmId) continue;

    return {
      selectedBgmId,
      isLoop: props.isLoop === true,
      volume:
        typeof props.volume === 'number' && Number.isFinite(props.volume)
          ? props.volume
          : DEFAULT_INVITATION_BGM.volume,
      userBgmTitle:
        typeof props.userBgmTitle === 'string'
          ? props.userBgmTitle || null
          : null,
      userBgmDuration:
        typeof props.userBgmDuration === 'string'
          ? props.userBgmDuration || null
          : null,
      userBgmFileId:
        typeof props.userBgmFileId === 'string'
          ? props.userBgmFileId || null
          : null,
    };
  }
  return { ...DEFAULT_INVITATION_BGM };
}

export function normalizeInvitationBgm(
  value: unknown,
  blocks: readonly unknown[] = []
): BgmData | null {
  // The invitation-level selection takes precedence, including explicit silence.
  if (value === undefined) return legacyBgm(blocks);
  if (!isJsonRecord(value)) return null;

  const {
    selectedBgmId,
    isLoop,
    volume,
    userBgmTitle = null,
    userBgmDuration = null,
    userBgmFileId = null,
  } = value;
  if (
    !isNullableString(selectedBgmId) ||
    typeof isLoop !== 'boolean' ||
    typeof volume !== 'number' ||
    !Number.isFinite(volume) ||
    !isNullableString(userBgmTitle) ||
    !isNullableString(userBgmDuration) ||
    !isNullableString(userBgmFileId)
  ) {
    return null;
  }

  return {
    selectedBgmId: selectedBgmId || null,
    isLoop,
    volume,
    userBgmTitle,
    userBgmDuration,
    userBgmFileId,
  };
}

export function normalizeEditorInvitationBgm(
  value: unknown,
  blocks: readonly unknown[] = []
): BgmData | null {
  if (!isJsonRecord(value)) return normalizeInvitationBgm(value, blocks);

  // Older editor saves could have an empty or partial music settings object.
  const fallback =
    value.selectedBgmId === undefined
      ? legacyBgm(blocks)
      : DEFAULT_INVITATION_BGM;
  const {
    selectedBgmId = fallback.selectedBgmId,
    isLoop = fallback.isLoop,
    volume = fallback.volume,
    userBgmTitle = fallback.userBgmTitle,
    userBgmDuration = fallback.userBgmDuration,
    userBgmFileId = fallback.userBgmFileId,
  } = value;
  return normalizeInvitationBgm({
    selectedBgmId,
    isLoop,
    volume,
    userBgmTitle,
    userBgmDuration,
    userBgmFileId,
  });
}
