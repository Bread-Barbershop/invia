import {
  getStylePreset,
  type StylePreset,
  type StylePresetState,
} from '@/shared/data/stylePresets';
import { resolveInvitationTextColors } from '@/shared/utils/invitationBackgroundColor';

/** Compute the visible layer without modifying the saved base styles or blocks. */
export function resolvePresetText(preset: StylePreset) {
  const { titleData, bodyData } = resolveInvitationTextColors(
    preset.backgroundColor,
    { ...preset.titleData, isDefault: false },
    { ...preset.bodyData, isDefault: false }
  );
  // Automatic mode still drives dark cards; the preset supplies its own
  // contrasting palette for the fixed preset background.
  return {
    titleData:
      preset.titleData.colorMode === 'automatic'
        ? { ...titleData, color: preset.titleData.color }
        : titleData,
    bodyData:
      preset.bodyData.colorMode === 'automatic'
        ? { ...bodyData, color: preset.bodyData.color }
        : bodyData,
  };
}

export function effectiveStylePreset<T extends StylePresetState>(
  base: T,
  id?: string
): T {
  const preset = id ? getStylePreset(id) : undefined;
  if (!preset) return base;
  const { titleData, bodyData } = resolvePresetText(preset);
  return {
    ...base,
    titleData,
    bodyData,
    backgroundColor: preset.backgroundColor,
    backgroundTexture: preset.backgroundTexture,
    sectionStyle: preset.sectionStyle,
  };
}
