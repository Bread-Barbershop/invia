import { buildShowcaseMotion } from './buildShowcaseMotion';
import { buildShowcaseSection } from './buildShowcaseSection';
import { scheduleShowcase, showcaseEventDate } from './showcaseSchedule';

import type { ShowcaseInvitation } from './showcaseInvitations';

export function buildShowcaseInvitation(
  source: ShowcaseInvitation,
  eventDate: string = showcaseEventDate()
) {
  const design = scheduleShowcase(source, eventDate);
  const [backgroundColor, accent, text] = design.palette;
  // Keep the template's designed season and motion stable as its demo date moves.
  const motion = buildShowcaseMotion(source);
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
        fontSize: '22px',
        fontWeight: design.type === 'seminar' ? '700' : '500',
        color: accent,
        isDefault: false,
      },
      bodyData: {
        font: design.bodyFont ?? 'SUIT',
        fontSize: design.bodyFontSize ?? '14px',
        fontWeight: '400',
        color: text,
        ...(design.automaticBodyColor && { colorMode: 'automatic' as const }),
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
