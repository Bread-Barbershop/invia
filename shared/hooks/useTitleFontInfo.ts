'use client';

import { useMemo } from 'react';

import { getStylePreset } from '@/shared/data/stylePresets';
import { useInvitationStyleContext } from '@/shared/hooks/InvitationStyleContext';
import { resolveFontFamily } from '@/shared/fonts/fontRegistry';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { resolvePresetText } from '@/shared/utils/effectiveStylePreset';
import { toStyle } from '@/shared/utils/toStyle';

export const useTitleFontInfo = () => {
  const base = useEditorStore(state => state.titleData);
  const presetId = useEditorStore(state => state.stylePresetId);
  const preset = presetId ? getStylePreset(presetId) : undefined;
  const scoped = useInvitationStyleContext();
  const titleData = useMemo(
    () =>
      scoped
        ? scoped.titleData
        : preset
          ? resolvePresetText(preset).titleData
          : base,
    [base, preset, scoped]
  );

  return useMemo(() => {
    const resolvedFontFamily = resolveFontFamily(titleData.font);

    return {
      font: titleData.font,
      resolvedFontFamily,
      mainStyle: toStyle(titleData, true),
      subStyle: toStyle(titleData, true, true),
    };
  }, [titleData]);
};
