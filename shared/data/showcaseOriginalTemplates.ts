import { SHOWCASE_INVITATIONS } from './showcaseInvitations';

export type ShowcaseOriginalTemplate = {
  jsonUrl: string;
  thumbnailUrl: string;
  fontFamilies: readonly string[];
};

// Original poster metadata lives beside each showcase design declaration.
export const SHOWCASE_ORIGINAL_TEMPLATES: Record<
  string,
  ShowcaseOriginalTemplate
> = Object.fromEntries(
  SHOWCASE_INVITATIONS.map(({ id, poster }) => [
    id,
    {
      jsonUrl: `/templates/json/${poster.filename}.v1.json`,
      thumbnailUrl: `/showcase/${id}/poster`,
      fontFamilies: poster.fontFamilies,
    },
  ] as const)
);

export function getShowcaseOriginalTemplate(id: string) {
  return SHOWCASE_ORIGINAL_TEMPLATES[id];
}
