import {
  SHOWCASE_CATEGORY_LABELS,
  SHOWCASE_INVITATIONS,
} from '../showcaseInvitations';
import { getShowcaseOriginalTemplate } from '../showcaseOriginalTemplates';

import type { InvitationTemplate } from './types';

export const INVITATION_TEMPLATES: InvitationTemplate[] =
  SHOWCASE_INVITATIONS.map(design => {
    const original = getShowcaseOriginalTemplate(design.id);
    if (!original) throw new Error(`Missing original template: ${design.id}`);
    return {
      id: design.id,
      type: design.type,
      name: design.name,
      eyebrow: design.eyebrow,
      description: design.description,
      tags: [
        SHOWCASE_CATEGORY_LABELS[design.type],
        ...(design.tags ?? []),
        '사진·문구 편집 가능',
      ],
      searchKeywords: [
        ...(design.venue ? [design.venue] : []),
        ...(design.sections.some(section => section.component === 'divider')
          ? ['세로선', '세로 구분선']
          : []),
      ],
      colors: {
        background: design.palette[0],
        accent: design.palette[1],
        text: design.palette[2],
      },
      poster: { width: 375, height: 812 },
      posterImage: original.thumbnailUrl,
      posterJsonUrl: original.jsonUrl,
      fontFamilies: original.fontFamilies,
      blockTypes: design.sections
        .map(section => section.component)
        .filter(component => component !== 'divider'),
    };
  });

export function getInvitationTemplates(type: string) {
  return INVITATION_TEMPLATES.filter(
    template => type === 'all' || template.type === type
  );
}
