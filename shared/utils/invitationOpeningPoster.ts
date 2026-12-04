import {
  hideCustomShareText,
  type InvitationPrivacyField,
} from '@/features/invitation/privacy/settings';
import {
  POSTER_CANVAS_HEIGHT,
  POSTER_CANVAS_WIDTH,
} from '@/shared/constants/posterCanvas';
import {
  OPENING_TEMPLATE_TEXT_IDS,
  openingTemplateTextId,
} from '@/shared/data/invitationTemplates/openingTemplateText';
import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';

import { parseStrictDate } from './dateValidation';
import { isJsonRecord } from './json';
import { resolveDriveImageSource } from './media/driveImageUtils';

import type { KnotOpening } from './invitationOpenings';

type OpeningBlock = {
  component: string;
  type?: string;
  props: unknown;
  privacyPlaceholder?: string;
  privacyMediaHidden?: boolean;
};

export type OpeningPosterDesign = {
  posterTitle?: string;
  posterOccasion?: string;
  posterDate?: string;
  posterPhotoCrop?: OpeningPosterCrop;
};

type OpeningPosterData = {
  blocks: readonly OpeningBlock[];
  activePrivacyFields?: readonly InvitationPrivacyField[];
};

function visibleBlocks(blocks: readonly OpeningBlock[]) {
  return blocks.filter(
    block => !block.privacyPlaceholder && isBlockEnabled(block.component)
  );
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export function openingPosterMetadata(
  { blocks, activePrivacyFields }: OpeningPosterData,
  kind: KnotOpening,
  design?: OpeningPosterDesign
) {
  const privacy = new Set(activePrivacyFields);
  if (privacy.has('poster')) return {};

  const visible = visibleBlocks(blocks);
  const hideNames = hideCustomShareText(privacy);
  let name = '';
  let date = '';
  for (const { component, props } of visible) {
    if (!isJsonRecord(props)) continue;
    if (!name && !hideNames) {
      if (kind === 'ribbon' && component === 'coupleIntroduction') {
        const names =
          props.brideFirst === true
            ? [props.bride, props.groom]
            : [props.groom, props.bride];
        name = names.map(text).filter(Boolean).join(' · ');
      }
      if (kind === 'gift' && component === 'myChild') {
        name = text(props.name);
      }
    }

    if (date || privacy.has('birthday')) continue;
    const candidate =
      component === 'calendar'
        ? text(props.date)
        : component === 'countdown'
          ? text(props.eventDateTime).slice(0, 10)
          : '';
    if (parseStrictDate(candidate)) date = candidate.replaceAll('-', '. ');
  }

  const type = visible.find(
    block => block.type && block.type !== 'common'
  )?.type;
  let defaultTitle = '초대합니다';
  if (kind === 'gift' && type === 'firstBirthday') defaultTitle = '첫돌 잔치';
  if (kind === 'gift' && type === 'birthday') defaultTitle = '생일 파티';
  if (kind === 'ribbon' && type === 'wedding')
    defaultTitle = '결혼식에 초대합니다';
  const authored = !hideNames ? design : undefined;
  return {
    posterTitle:
      name.slice(0, 64) ||
      authored?.posterTitle ||
      (kind === 'ribbon' && !authored?.posterOccasion
        ? defaultTitle
        : undefined),
    posterOccasion:
      authored?.posterOccasion || (kind === 'gift' ? defaultTitle : undefined),
    posterDate: date || authored?.posterDate,
  };
}

export function openingPhotoSource(
  { blocks, activePrivacyFields }: OpeningPosterData,
  kind: KnotOpening
): string | File | undefined {
  if (
    kind !== 'gift' ||
    activePrivacyFields?.includes('poster') ||
    activePrivacyFields?.includes('media')
  )
    return undefined;
  for (const { component, props, privacyMediaHidden } of visibleBlocks(
    blocks
  )) {
    if (component !== 'myChild' || privacyMediaHidden || !isJsonRecord(props))
      continue;
    const source = Array.isArray(props.image) ? props.image[0] : undefined;
    if (typeof source === 'string' && source.trim()) return source.trim();
    if (typeof File !== 'undefined' && source instanceof File) return source;
  }
}

export type OpeningPosterCrop = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function openingPosterPhotoCrop(objects: readonly unknown[]) {
  let best: OpeningPosterCrop | undefined;
  let bestOrder = Infinity;
  for (const object of objects) {
    if (!isJsonRecord(object) || !isJsonRecord(object.slot)) continue;
    const {
      type,
      visible,
      opacity,
      slot,
      slotFrameAngle,
      slotFrameWidth: width,
      slotFrameHeight: height,
      slotFrameLeft: centerX,
      slotFrameTop: centerY,
    } = object;
    if (
      text(type).toLowerCase() !== 'image' ||
      visible === false ||
      opacity === 0 ||
      slot.filled !== true ||
      slot.aspectMode !== 'cover' ||
      slotFrameAngle !== 0 ||
      typeof width !== 'number' ||
      typeof height !== 'number' ||
      typeof centerX !== 'number' ||
      typeof centerY !== 'number' ||
      ![width, height, centerX, centerY].every(Number.isFinite) ||
      width <= 0 ||
      height <= 0
    )
      continue;
    // Fabric serializes the slot center in poster-canvas coordinates.
    const x = centerX - width / 2;
    const y = centerY - height / 2;
    if (
      x < 0 ||
      y < 0 ||
      x + width > POSTER_CANVAS_WIDTH ||
      y + height > POSTER_CANVAS_HEIGHT
    )
      continue;

    const order =
      typeof slot.order === 'number' && Number.isFinite(slot.order)
        ? slot.order
        : Infinity;
    if (best && order >= bestOrder) continue;
    bestOrder = order;
    best = {
      x: x / POSTER_CANVAS_WIDTH,
      y: y / POSTER_CANVAS_HEIGHT,
      width: width / POSTER_CANVAS_WIDTH,
      height: height / POSTER_CANVAS_HEIGHT,
    };
  }
  return best;
}

function openingText(value: unknown) {
  return text(value).replace(/\s+/g, ' ').slice(0, 64);
}

export function projectOpeningPosterDesign(
  objects: readonly unknown[],
  kind: KnotOpening
): OpeningPosterDesign {
  const ids = OPENING_TEMPLATE_TEXT_IDS[kind];
  const visibleText = new Map<string, string>();
  for (const object of objects) {
    if (
      !isJsonRecord(object) ||
      !/^textbox$/i.test(text(object.type)) ||
      object.visible === false ||
      object.opacity === 0
    )
      continue;
    const id = openingTemplateTextId(object.id, object.name);
    const copy = openingText(object.text);
    if (id && copy) visibleText.set(id, copy);
  }
  return {
    posterTitle: visibleText.get(ids.posterTitle),
    posterOccasion: visibleText.get(ids.posterOccasion),
    posterDate: visibleText.get(ids.posterDate),
    posterPhotoCrop:
      kind === 'gift' ? openingPosterPhotoCrop(objects) : undefined,
  };
}

export function normalizeOpeningPosterDesign(
  value: unknown
): OpeningPosterDesign | undefined {
  if (!isJsonRecord(value)) return;
  const posterTitle = openingText(value.posterTitle) || undefined;
  const posterOccasion = openingText(value.posterOccasion) || undefined;
  const posterDate = openingText(value.posterDate) || undefined;
  let posterPhotoCrop: OpeningPosterCrop | undefined;
  if (isJsonRecord(value.posterPhotoCrop)) {
    const { x, y, width, height } = value.posterPhotoCrop;
    if (
      typeof x === 'number' &&
      typeof y === 'number' &&
      typeof width === 'number' &&
      typeof height === 'number' &&
      [x, y, width, height].every(Number.isFinite) &&
      x >= 0 &&
      y >= 0 &&
      width > 0 &&
      height > 0 &&
      x + width <= 1 &&
      y + height <= 1
    ) {
      posterPhotoCrop = { x, y, width, height };
    }
  }
  if (posterTitle || posterOccasion || posterDate || posterPhotoCrop)
    return { posterTitle, posterOccasion, posterDate, posterPhotoCrop };
}

export function resolveSavedOpeningPoster(
  payload: OpeningPosterData & {
    mainPoster: { thumbnailFileId?: string; objects?: readonly unknown[] };
  },
  kind: KnotOpening,
  resolveOptions?: Parameters<typeof resolveDriveImageSource>[1],
  draftDesign?: OpeningPosterDesign
) {
  const privacy = new Set(payload.activePrivacyFields);
  if (privacy.has('poster')) return {};
  const hideOpeningPoster =
    privacy.has('media') || hideCustomShareText(privacy);
  const thumbnail = hideOpeningPoster
    ? undefined
    : payload.mainPoster.thumbnailFileId;
  const design =
    draftDesign ??
    projectOpeningPosterDesign(payload.mainPoster.objects ?? [], kind);
  const posterPhotoCrop =
    kind === 'gift' && thumbnail ? design.posterPhotoCrop : undefined;
  const photo = posterPhotoCrop ? undefined : openingPhotoSource(payload, kind);
  return {
    ...openingPosterMetadata(payload, kind, design),
    posterUrl: thumbnail
      ? resolveDriveImageSource(thumbnail, resolveOptions)
      : undefined,
    posterPhotoCrop,
    photoUrl:
      typeof photo === 'string'
        ? resolveDriveImageSource(photo, resolveOptions)
        : undefined,
  };
}
