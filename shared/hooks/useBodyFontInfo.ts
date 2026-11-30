'use client';

import { useMemo } from 'react';

import { BODY_BULK_DATA } from '@/shared/data/sample/bulkData';
import { getStylePreset } from '@/shared/data/stylePresets';
import { resolveFontFamily } from '@/shared/fonts/fontRegistry';
import { useInvitationStyleContext } from '@/shared/hooks/InvitationStyleContext';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { resolvePresetText } from '@/shared/utils/effectiveStylePreset';
import { usesAutomaticBulkColor } from '@/shared/utils/invitationBackgroundColor';
import { toStyle } from '@/shared/utils/toStyle';

export const useBodyFontInfo = () => {
  const base = useEditorStore(state => state.bodyData);
  const presetId = useEditorStore(state => state.stylePresetId);
  const preset = presetId ? getStylePreset(presetId) : undefined;
  const scoped = useInvitationStyleContext();
  const bodyData = useMemo(
    () =>
      scoped
        ? scoped.bodyData
        : preset
          ? resolvePresetText(preset).bodyData
          : base,
    [base, preset, scoped]
  );

  return useMemo(() => {
    const style = toStyle(bodyData, false);
    const resolvedFontFamily = resolveFontFamily(bodyData.font);

    return {
      font: bodyData.font,
      resolvedFontFamily,
      fontFamily: style.fontFamily || undefined,
      fontWeight: style.fontWeight || undefined,
      fontStyle: style.fontStyle || undefined,
      textDecoration: style.textDecoration || undefined,
      fontSize: style.fontSize || undefined,
      color: style.color || undefined,
      isColorAutomatic: usesAutomaticBulkColor(bodyData, BODY_BULK_DATA.color),
      textAlign: style.textAlign || undefined,
    };
  }, [bodyData]);
};
