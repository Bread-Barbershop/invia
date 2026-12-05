import {
  hideCustomShareText,
  hideOpeningPosterArtwork,
  type InvitationPrivacyField,
} from '@/features/invitation/privacy/settings';
import {
  POSTER_CANVAS_HEIGHT,
  POSTER_CANVAS_WIDTH,
} from '@/shared/constants/posterCanvas';
import {
  OPENING_TEMPLATE_TEXT_IDS,
  openingTemplateTextId,
  type OpeningTemplateTextKind,
} from '@/shared/data/invitationTemplates/openingTemplateText';
import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';
import type { InvitationType } from '@/shared/types/block';

import { parseStrictDate } from './dateValidation';
import {
  normalizeOpeningEventType,
  normalizeOpeningPosterCrop,
  INVITATION_OPENINGS,
  POSTAL_OPENING_OCCASIONS,
  type AdvancedOpening,
  type OpeningPosterCrop,
} from './invitationOpenings';
import { isJsonRecord } from './json';
import { resolveDriveImageSource } from './media/driveImageUtils';
import {
  normalizeOpeningCustomization,
  openingCustomizationCapabilities,
  type OpeningCustomization,
  type OpeningPhotoSelection,
} from './openingCustomization';

export {
  normalizeOpeningPosterCrop,
  type OpeningPosterCrop,
} from './invitationOpenings';

type OpeningBlock = {
  id?: string;
  component: string;
  type?: string;
  props: unknown;
  privacyPlaceholder?: string;
  privacyMediaHidden?: boolean;
};

export type OpeningPosterDesign = {
  posterTitle?: string;
  posterNames?: readonly string[];
  posterOccasion?: string;
  posterDate?: string;
  posterEventType?: InvitationType;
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

function inferVisibleEventType(
  visible: readonly OpeningBlock[],
  designType?: InvitationType
) {
  const typed = visible.map(block => normalizeOpeningEventType(block.type));
  const firstType = typed.find(type => type && type !== 'etc');
  if (firstType) return firstType;
  if (designType) return designType;
  return visible.some(block => block.component === 'coupleIntroduction')
    ? 'wedding'
    : undefined;
}

export function openingEventType(
  blocks: readonly OpeningBlock[],
  designType?: InvitationType
) {
  return inferVisibleEventType(visibleBlocks(blocks), designType);
}

function supportsEventMetadata(kind: AdvancedOpening) {
  return kind === 'birthdayPost' || 'description' in INVITATION_OPENINGS[kind];
}

export function openingPosterMetadata(
  { blocks, activePrivacyFields }: OpeningPosterData,
  kind: AdvancedOpening,
  design?: OpeningPosterDesign
): OpeningPosterDesign {
  const privacy = new Set(activePrivacyFields);
  if (privacy.has('poster')) return {};

  const visible = visibleBlocks(blocks);
  const hideNames = hideCustomShareText(privacy);
  const type = inferVisibleEventType(visible, design?.posterEventType);
  const postal = supportsEventMetadata(kind);
  const childOpening = kind === 'gift';
  const useCouple =
    !childOpening && (!postal || type === undefined || type === 'wedding');
  const useChild =
    childOpening ||
    (postal &&
      (type === 'firstBirthday' || type === 'birthday' || type === undefined));
  let names: string[] = [];
  let organizer = '';
  let date = '';
  for (const { component, props } of visible) {
    if (!isJsonRecord(props)) continue;
    if (!names.length && !hideNames) {
      if (useCouple && component === 'coupleIntroduction') {
        const couple =
          props.brideFirst === true
            ? [props.bride, props.groom]
            : [props.groom, props.bride];
        names = couple.map(openingText).filter(Boolean);
      }
      if (useChild && component === 'myChild') {
        const child = openingText(props.name);
        if (child) names = [child];
      }
      if (postal && !organizer && component === 'organizerInformation')
        organizer = openingText(props.organizer);
    }

    if (date || privacy.has('birthday')) continue;
    const candidate =
      component === 'calendar' &&
      (!postal ||
        props.showStringDate !== false ||
        props.showCalendar !== false ||
        props.showDday !== false)
        ? text(props.date)
        : component === 'countdown'
          ? text(props.eventDateTime).slice(0, 10)
          : '';
    if (parseStrictDate(candidate)) date = candidate.replaceAll('-', '. ');
  }

  let defaultTitle = '초대합니다';
  if (childOpening && type === 'firstBirthday') defaultTitle = '첫돌 잔치';
  if (childOpening && type === 'birthday') defaultTitle = '생일 파티';
  if (!childOpening && type === 'wedding') defaultTitle = '결혼식에 초대합니다';
  const doesPosterMatchEvent =
    !postal ||
    !type ||
    !design?.posterEventType ||
    design.posterEventType === type;
  const authored = !hideNames && doesPosterMatchEvent ? design : undefined;
  const posterNames = names.length ? names : authored?.posterNames;
  const postalOccasion = type
    ? POSTAL_OPENING_OCCASIONS[type]
    : POSTAL_OPENING_OCCASIONS.etc;
  return {
    posterTitle:
      posterNames?.join(' · ').slice(0, 64) ||
      authored?.posterTitle ||
      organizer ||
      (!postal && !childOpening && !authored?.posterOccasion
        ? defaultTitle
        : undefined),
    ...(posterNames && { posterNames }),
    ...(postal && type && { posterEventType: type }),
    posterOccasion:
      authored?.posterOccasion ||
      (postal ? postalOccasion : childOpening ? defaultTitle : undefined),
    posterDate: date || authored?.posterDate,
  };
}

export function openingPhotoSource(
  { blocks, activePrivacyFields }: OpeningPosterData,
  kind: AdvancedOpening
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

type OpeningPhoto = { selection: OpeningPhotoSelection; source: string | File };

export function openingGalleryPhotos({
  blocks,
  activePrivacyFields,
}: OpeningPosterData): OpeningPhoto[] {
  if (hideOpeningPosterArtwork(new Set(activePrivacyFields))) return [];
  const results: OpeningPhoto[] = [];
  for (const { id, component, props, privacyMediaHidden } of visibleBlocks(
    blocks
  )) {
    if (!id || privacyMediaHidden || !isJsonRecord(props)) continue;
    const images =
      component === 'gallery'
        ? props.images
        : component === 'picture'
          ? props.image
          : undefined;
    if (!Array.isArray(images)) continue;
    images.slice(0, 500).forEach((image, index) => {
      const source = typeof image === 'string' ? image.trim() : image;
      if (
        (typeof source === 'string' &&
          source &&
          !/^(?:javascript|vbscript):/i.test(source)) ||
        (typeof File !== 'undefined' && source instanceof File)
      ) {
        results.push({ selection: { blockId: id, index }, source });
      }
    });
  }
  return results;
}

export function resolveOpeningPhotoSources(
  data: OpeningPosterData,
  kind: AdvancedOpening,
  customization?: OpeningCustomization,
  coverCrop?: OpeningPosterCrop
) {
  const allowed = !hideOpeningPosterArtwork(new Set(data.activePrivacyFields));
  const source = customization?.photoSource;
  if (
    !allowed ||
    source === 'none' ||
    !openingCustomizationCapabilities(kind).photos
  )
    return {};
  const preferGallery = source === 'gallery';
  const collage = kind === 'memoryCollage';
  const galleryFallback =
    !source && !coverCrop && (kind === 'polaroid' || kind === 'filmProjector');
  const options =
    preferGallery || galleryFallback || (collage && source !== 'cover')
      ? openingGalleryPhotos(data)
      : [];
  const selected = customization?.photoSelection;
  const chosen =
    selected &&
    options.find(
      ({ selection }) =>
        selection.blockId === selected.blockId &&
        selection.index === selected.index
    );
  const primary =
    preferGallery || galleryFallback
      ? (chosen || options[0])?.source
      : !coverCrop && !source
        ? openingPhotoSource(data, kind)
        : undefined;
  const extras = collage
    ? [...new Set(options.map(photo => photo.source))]
        .filter(photo => photo !== primary)
        .slice(0, 3)
    : undefined;
  return { primary, extras };
}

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
  kind: AdvancedOpening,
  templateType?: unknown
): OpeningPosterDesign {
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
  const read = (id: string | undefined) =>
    id ? visibleText.get(id) : undefined;
  const candidates = (
    Object.keys(OPENING_TEMPLATE_TEXT_IDS) as OpeningTemplateTextKind[]
  ).filter(
    option =>
      option !== kind &&
      (supportsEventMetadata(kind) ||
        (OPENING_TEMPLATE_TEXT_IDS[option].eventType === 'firstBirthday') ===
          (kind === 'gift'))
  );
  const posterTemplateType = normalizeOpeningEventType(templateType);
  const ordered = Object.hasOwn(OPENING_TEMPLATE_TEXT_IDS, kind)
    ? [kind as OpeningTemplateTextKind, ...candidates]
    : candidates;
  const textDesign = ordered
    .map(option => {
      const ids = OPENING_TEMPLATE_TEXT_IDS[option];
      const names = ids.posterNames
        ?.map(id => read(id))
        .filter(name => name !== undefined);
      const design = {
        posterTitle: read(ids.posterTitle),
        posterOccasion: read(ids.posterOccasion),
        posterDate: read(ids.posterDate),
        posterNames: names?.length ? names : undefined,
      };
      return Object.values(design).some(Boolean)
        ? { design, eventType: ids.eventType }
        : undefined;
    })
    .find(Boolean);
  return {
    ...textDesign?.design,
    ...(supportsEventMetadata(kind) && {
      posterEventType: posterTemplateType ?? textDesign?.eventType,
    }),
    posterPhotoCrop:
      kind === 'ribbon' ? undefined : openingPosterPhotoCrop(objects),
  };
}

export function normalizeOpeningPosterDesign(
  value: unknown
): OpeningPosterDesign | undefined {
  if (!isJsonRecord(value)) return;
  const posterTitle = openingText(value.posterTitle) || undefined;
  const posterNames = Array.isArray(value.posterNames)
    ? value.posterNames.slice(0, 2).map(openingText).filter(Boolean)
    : [];
  const posterOccasion = openingText(value.posterOccasion) || undefined;
  const posterDate = openingText(value.posterDate) || undefined;
  const posterEventType = normalizeOpeningEventType(value.posterEventType);
  const posterPhotoCrop = normalizeOpeningPosterCrop(value.posterPhotoCrop);
  if (
    posterTitle ||
    posterNames.length ||
    posterOccasion ||
    posterDate ||
    posterEventType ||
    posterPhotoCrop
  )
    return {
      posterTitle,
      ...(posterNames.length && { posterNames }),
      posterOccasion,
      posterDate,
      posterEventType,
      posterPhotoCrop,
    };
}

export function resolveSavedOpeningPoster(
  payload: OpeningPosterData & {
    bulkData?: {
      invitationEffects?: {
        openingStampCrop?: OpeningPosterCrop;
        openingCustomization?: OpeningCustomization;
      };
    };
    mainPoster: {
      thumbnailFileId?: string;
      objects?: readonly unknown[];
      openingTemplateType?: InvitationType;
    };
  },
  kind: AdvancedOpening,
  resolveOptions?: Parameters<typeof resolveDriveImageSource>[1],
  draftDesign?: OpeningPosterDesign
) {
  const privacy = new Set(payload.activePrivacyFields);
  if (privacy.has('poster')) return {};
  const thumbnail = hideOpeningPosterArtwork(privacy)
    ? undefined
    : payload.mainPoster.thumbnailFileId;
  const design =
    draftDesign ??
    projectOpeningPosterDesign(
      payload.mainPoster.objects ?? [],
      kind,
      payload.mainPoster.openingTemplateType
    );
  const customization = normalizeOpeningCustomization(
    payload.bulkData?.invitationEffects?.openingCustomization,
    kind
  );
  const posterPhotoCrop = thumbnail
    ? ((customization?.photoSource !== 'gallery'
        ? customization?.photoCrop
        : undefined) ?? design.posterPhotoCrop)
    : undefined;
  const { primary, extras } = resolveOpeningPhotoSources(
    payload,
    kind,
    customization,
    posterPhotoCrop
  );
  const photoUrls = extras?.flatMap(photo =>
    typeof photo === 'string'
      ? [resolveDriveImageSource(photo, resolveOptions)]
      : []
  );
  return {
    ...openingPosterMetadata(payload, kind, design),
    posterUrl: thumbnail
      ? resolveDriveImageSource(thumbnail, resolveOptions)
      : undefined,
    posterPhotoCrop,
    stampCrop:
      kind === 'birthdayPost' && thumbnail
        ? normalizeOpeningPosterCrop(
            payload.bulkData?.invitationEffects?.openingStampCrop
          )
        : undefined,
    photoUrl:
      typeof primary === 'string'
        ? resolveDriveImageSource(primary, resolveOptions)
        : undefined,
    ...(photoUrls?.length && { photoUrls }),
  };
}
