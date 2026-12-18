import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import { buildShowcaseCardLabel } from '@/shared/data/showcaseCardLabel';
import { SHOWCASE_CATEGORY_LABELS } from '@/shared/data/showcaseInvitations';

export const showcaseItems = INVITATION_TEMPLATES.map(template => ({
  id: template.id,
  image: template.posterImage,
  alt: buildShowcaseCardLabel(
    template.name,
    SHOWCASE_CATEGORY_LABELS[template.type]
  ),
}));

export function getShuffledShowcaseItems() {
  const shuffledItems = [...showcaseItems];

  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffledItems[index], shuffledItems[randomIndex]] = [
      shuffledItems[randomIndex],
      shuffledItems[index],
    ];
  }

  return shuffledItems;
}
