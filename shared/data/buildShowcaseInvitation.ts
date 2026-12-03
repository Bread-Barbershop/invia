import { buildShowcaseMotion } from './buildShowcaseMotion';
import { buildShowcaseSection } from './buildShowcaseSection';

import type { ShowcaseInvitation } from './showcaseInvitations';

export function buildShowcaseInvitation(design: ShowcaseInvitation) {
  const [backgroundColor, accent, text] = design.palette;
  const motion = buildShowcaseMotion(design);
  const blocks = design.sections.map((section, index) => {
    const block = buildShowcaseSection(design, section, index);
    const entranceEffect = motion.blockEntrances[block.component];
    // 배경 전체 모션 위에 사진·인터뷰 같은 주요 섹션만 결을 더한다.
    return entranceEffect
      ? { ...block, props: { ...block.props, entranceEffect } }
      : block;
  });

  return {
    blocks,
    bulkData: {
      sectionStyle: design.sectionStyle,
      backgroundColor,
      titleData: {
        font: design.font,
        fontSize: design.largePrint ? '32px' : '22px',
        fontWeight: design.type === 'seminar' ? '700' : '500',
        color: accent,
        isDefault: false,
      },
      bodyData: {
        font: design.bodyFont ?? 'SUIT',
        fontSize: design.largePrint ? '24px' : '14px',
        fontWeight: '400',
        color: text,
        isDefault: false,
      },
      isZoom: false,
      scrollAnimation: motion.scrollAnimation,
      ...(motion.invitationEffects && {
        invitationEffects: motion.invitationEffects,
      }),
    },
  };
}
