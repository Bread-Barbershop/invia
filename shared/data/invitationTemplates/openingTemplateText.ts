import type { InvitationType } from '@/shared/types/block';

type OpeningTextRoles = {
  eventType: InvitationType;
  posterTitle?: string;
  posterOccasion?: string;
  posterDate?: string;
  posterNames?: readonly string[];
};

export type OpeningTemplateTextKind =
  | 'gift'
  | 'ribbon'
  | 'handwriting'
  | 'polaroid'
  | 'dreamBlur'
  | 'birthdayPost';

export const OPENING_TEMPLATE_TEXT_IDS: Record<
  OpeningTemplateTextKind,
  OpeningTextRoles
> = {
  gift: {
    eventType: 'firstBirthday',
    posterTitle: 'firstBirthday_03-8',
    posterOccasion: 'firstBirthday_03-9',
    posterDate: 'firstBirthday_03-17',
  },
  ribbon: {
    eventType: 'wedding',
    posterTitle: 'wedding_15-2',
    posterOccasion: 'wedding_15-1',
    posterDate: 'wedding_15-5',
  },
  handwriting: {
    eventType: 'wedding',
    posterOccasion: 'text-1781770854585',
    posterDate: 'text-1781771141547',
    posterNames: ['text-1781771498353', 'wedding_02_kor-bride'],
  },
  polaroid: {
    eventType: 'wedding',
    posterOccasion: 'text-1781770126074',
    posterDate: 'text-1781770371293',
    posterNames: ['text-1781770219122', 'wedding_01-bride'],
  },
  dreamBlur: {
    eventType: 'wedding',
    posterTitle: 'text-1781574740181',
    posterOccasion: 'text-1781574611981',
    posterDate: 'text-1781574795570',
  },
  birthdayPost: {
    eventType: 'firstBirthday',
    posterTitle: 'firstBirthday_09-98',
    posterOccasion: 'firstBirthday_09-34',
    posterDate: 'firstBirthday_09-99',
  },
};

const OPENING_TEXT_OBJECT_IDS = new Set<string>(
  Object.values(OPENING_TEMPLATE_TEXT_IDS).flatMap(
    ({ posterTitle, posterOccasion, posterDate, posterNames }) =>
      [posterTitle, posterOccasion, posterDate, ...(posterNames ?? [])].filter(
        (id): id is string => id !== undefined
      )
  )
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
