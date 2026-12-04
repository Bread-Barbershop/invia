export const OPENING_TEMPLATE_TEXT_IDS = {
  gift: {
    posterTitle: 'firstBirthday_03-8',
    posterOccasion: 'firstBirthday_03-9',
    posterDate: 'firstBirthday_03-17',
  },
  ribbon: {
    posterTitle: 'wedding_15-2',
    posterOccasion: 'wedding_15-1',
    posterDate: 'wedding_15-5',
  },
} as const;

const OPENING_TEXT_OBJECT_IDS = new Set<string>(
  Object.values(OPENING_TEMPLATE_TEXT_IDS).flatMap(ids => Object.values(ids))
);
const OPENING_TEXT_NAME_PREFIX = 'invitation-opening:';

export function openingTemplateTextName(id: string) {
  return OPENING_TEXT_OBJECT_IDS.has(id)
    ? `${OPENING_TEXT_NAME_PREFIX}${id}`
    : undefined;
}

export function openingTemplateTextId(id: unknown, name: unknown) {
  const originalId =
    typeof name === 'string' && name.startsWith(OPENING_TEXT_NAME_PREFIX)
      ? name.slice(OPENING_TEXT_NAME_PREFIX.length)
      : id;
  return typeof originalId === 'string' &&
    OPENING_TEXT_OBJECT_IDS.has(originalId)
    ? originalId
    : undefined;
}
