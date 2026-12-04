import type { NormalizedGuestPayload } from '@/app/guest/[id]/validation/parseGuestPayload';
import {
  hideCustomShareText,
  hideOpeningPosterArtwork,
} from '@/features/invitation/privacy/settings';
import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';
import type { ShowcaseInvitation } from '@/shared/data/showcaseInvitations';
import { showcaseOpeningSample } from '@/shared/data/showcaseOpeningSamples';
import { showcaseStampCrop } from '@/shared/data/showcaseOpeningStampCrops';
import {
  openingPosterMetadata,
  projectOpeningPosterDesign,
  type OpeningPosterDesign,
} from '@/shared/utils/invitationOpeningPoster';
import type { OpeningPosterCrop } from '@/shared/utils/invitationOpenings';
import { isJsonRecord } from '@/shared/utils/json';

export type ReadingPosterDetails = {
  tone?: 'sky';
  title?: string;
  occasion?: string;
  date?: string;
  venue?: string;
  recipient?: string;
  message?: string;
  sender?: string;
  photoCrop?: OpeningPosterCrop;
};

function visibleText(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, 180) : '';
}

export function guestReadingPoster(
  payload: NormalizedGuestPayload,
  draftDesign?: OpeningPosterDesign
): ReadingPosterDetails | undefined {
  const privacy = new Set(payload.activePrivacyFields);
  if (privacy.has('poster')) return;

  const design =
    draftDesign ??
    projectOpeningPosterDesign(
      payload.mainPoster.objects,
      'birthdayPost',
      payload.mainPoster.openingTemplateType
    );
  const metadata = openingPosterMetadata(payload, 'birthdayPost', design);
  const blocks = payload.blocks.filter(
    block => !block.privacyPlaceholder && isBlockEnabled(block.component)
  );
  const place = blocks.find(block => block.component === 'place')?.props;
  const greeting = blocks.find(block => block.component === 'greeting')?.props;
  const hideText = hideCustomShareText(privacy);
  const title =
    metadata.posterTitle ||
    (!hideText && isJsonRecord(greeting) ? visibleText(greeting.title) : '');
  const occasion = hideText ? undefined : design.posterOccasion;
  const date = metadata.posterDate;
  const venue =
    !privacy.has('location') && isJsonRecord(place)
      ? visibleText(place.placeName)
      : undefined;
  if (!title && !occasion && !date && !venue) return;
  return {
    title: title || undefined,
    occasion,
    date,
    venue,
    photoCrop: hideOpeningPosterArtwork(privacy)
      ? undefined
      : design.posterPhotoCrop,
  };
}

export function showcaseReadingPoster(
  design: ShowcaseInvitation
): ReadingPosterDetails | undefined {
  const sample = showcaseOpeningSample(design.id);
  if (design.id === 'showcase-2') {
    return {
      tone: 'sky',
      title: sample.posterNames?.join(' · '),
      occasion: sample.posterOccasion,
      date: sample.posterDate,
      message: '사랑으로 가득 찬 이 순간을 함께 나눠주세요.',
      photoCrop: {
        x: 20 / 375,
        y: 410 / 812,
        width: 335 / 375,
        height: 280 / 812,
      },
    };
  }
  if (design.id === 'showcase-31') {
    return {
      title: '첫돌 우체국',
      date: `${design.date.replaceAll('-', '.')} · ${design.time}`,
      venue: design.venue,
      recipient: '민준이를 사랑해 주신 분께',
      message: '작은 손으로 꾹 눌러 쓴 첫 생일 초대장을 보냅니다.',
      sender: '민준이네 가족',
      photoCrop: showcaseStampCrop(design.id),
    };
  }
  const greeting = design.sections.find(
    section => section.component === 'greeting'
  );
  const hasDate = design.sections.some(
    section => section.component === 'calendar'
  );
  const hasVenue = design.sections.some(
    section => section.component === 'place'
  );
  if (
    !sample.posterNames?.length &&
    !sample.posterTitle &&
    !sample.posterOccasion &&
    !sample.posterDate &&
    !greeting &&
    !hasDate &&
    !hasVenue
  )
    return;
  const title =
    sample.posterTitle ||
    sample.posterNames?.join(' · ') ||
    (greeting ? (greeting.title ?? design.heading) : undefined);
  return {
    title,
    occasion:
      sample.posterOccasion === title ? undefined : sample.posterOccasion,
    date:
      sample.posterDate ??
      (hasDate
        ? `${design.date.replaceAll('-', '.')} · ${design.time}`
        : undefined),
    venue: hasVenue ? design.venue : undefined,
    photoCrop: sample.posterPhotoCrop ?? showcaseStampCrop(design.id),
  };
}

export function readingFontSize(size: string, floor: number) {
  const pixels = /^([\d.]+)px$/.exec(size)?.[1];
  return `${Math.max(floor, pixels ? Math.round(Number(pixels) * 1.2) : floor)}px`;
}
