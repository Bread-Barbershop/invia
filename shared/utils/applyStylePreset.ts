import {
  resolveStylePresetData,
  type StylePreset,
  type StylePresetState,
} from '@/shared/data/stylePresets';
import { resolveFontFamily } from '@/shared/fonts/fontRegistry';
import type { EditorBlock } from '@/shared/types/block';
import { applyBulkBodyStyleToBlocks } from '@/shared/utils/applyBulkBodyStyle';
import { resolveInvitationTextColors } from '@/shared/utils/invitationBackgroundColor';

export type StylePresetApplication = StylePresetState & {
  block: EditorBlock[];
};

/**
 * 프리셋을 지금 초대장에 적용했을 때의 상태를 계산한다.
 *
 * - 'automatic' 글자색을 쓰는 프리셋(어두운 배경)은 배경 대비 규칙을 그대로 통과시켜
 *   글자색과 카드 색이 함께 어두워지게 한다.
 * - 본문 글꼴은 일괄 편집(BodyEdit)과 같은 방식으로 각 블록의 리치 텍스트에도 반영한다.
 */
export function buildStylePresetState(
  preset: StylePreset,
  blocks: EditorBlock[]
): StylePresetApplication {
  const resolved = resolveStylePresetData(preset);
  const { titleData, bodyData } = resolveInvitationTextColors(
    preset.backgroundColor,
    resolved.titleData,
    resolved.bodyData
  );

  return {
    titleData,
    bodyData,
    backgroundColor: preset.backgroundColor,
    backgroundTexture: { ...preset.backgroundTexture },
    sectionStyle: preset.sectionStyle,
    block: applyBulkBodyStyleToBlocks(blocks, {
      fontSize: bodyData.fontSize,
      fontFamily: resolveFontFamily(bodyData.font),
      fontWeight: bodyData.fontWeight,
      color: bodyData.color,
    }),
  };
}
