import {
  parseGuestPayload,
  type NormalizedGuestPayload,
} from '@/app/guest/[id]/validation/parseGuestPayload';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import {
  getActivePrivacyFields,
  hideCustomShareText,
  hideOpeningPosterArtwork,
  normalizeInvitationPrivacy,
  redactOpeningCustomization,
} from '@/features/invitation/privacy/settings';
import { getSavedAudioFileId } from '@/features/invitation/save/savedAudioFiles';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { normalizeInvitationEffects } from '@/shared/utils/invitationEffects';
import {
  normalizeOpeningPosterDesign,
  projectOpeningPosterDesign,
  type OpeningPosterDesign,
} from '@/shared/utils/invitationOpeningPoster';
import { isAdvancedOpening } from '@/shared/utils/invitationOpenings';
import { withoutLegacyInvitationSettingsBlocks } from '@/shared/utils/invitationSettingsBlocks';

export const INVITATION_PREVIEW_PATH = '/preview/invitation';
export const PREVIEW_MESSAGE = {
  ready: 'invia:draft-preview-ready',
  snapshot: 'invia:draft-preview-snapshot',
  rendered: 'invia:draft-preview-rendered',
  close: 'invia:draft-preview-close',
} as const;

/**
 * 미리보기 iframe 핸드셰이크는 한 번의 메시지로 끝나지 않는다.
 * iframe 문서가 캐시에서 즉시 뜨면 `ready`가 부모의 리스너보다 먼저 도착해
 * snapshot을 영영 받지 못하고 45초를 기다리게 되므로, 받을 때까지 다시 알린다.
 */
export const PREVIEW_HANDSHAKE = {
  /** snapshot을 받을 때까지 ready를 다시 보내는 간격(ms). */
  readyRetryMs: 300,
  /** ready 재전송을 그만두는 시점(ms). 이후에는 부모의 안내·재시도에 맡긴다. */
  readyRetryLimitMs: 20_000,
} as const;

export type PreviewSnapshot = {
  payload: NormalizedGuestPayload;
  previewFolderId: string;
  localAudioSrc: string | null;
  openingDesign?: OpeningPosterDesign;
};

function publicPreviewDesign(
  value: unknown,
  fields: ReturnType<typeof getActivePrivacyFields>
) {
  if (fields.has('poster')) return;
  const design = normalizeOpeningPosterDesign(value);
  if (!design) return;
  if (hideCustomShareText(fields)) {
    return design.posterEventType
      ? { posterEventType: design.posterEventType }
      : undefined;
  }
  if (hideOpeningPosterArtwork(fields)) delete design.posterPhotoCrop;
  return normalizeOpeningPosterDesign(design);
}

export function parsePreviewSnapshot(input: unknown): PreviewSnapshot | null {
  if (!input || typeof input !== 'object') return null;
  const value = input as Record<string, unknown>;
  // The sender already resolved privacy against the editor's original blocks.
  const parsed = parseGuestPayload(value.payload, { inferPrivacyDate: false });
  if (!parsed.ok || typeof value.previewFolderId !== 'string') return null;
  const audio =
    typeof value.localAudioSrc === 'string' &&
    value.localAudioSrc.startsWith('blob:')
      ? value.localAudioSrc
      : null;
  const fields = getActivePrivacyFields(
    parsed.payload.bulkData.invitationPrivacy,
    Date.now()
  );
  const openingDesign = publicPreviewDesign(value.openingDesign, fields);
  return {
    payload: parsed.payload,
    ...(openingDesign && { openingDesign }),
    previewFolderId: value.previewFolderId,
    localAudioSrc: audio,
  };
}

/** A disposable browser-only snapshot. Never saves, publishes, or changes editor data. */
export function createPreviewSnapshot(
  posterDataUrl: string,
  posterObjects?: readonly unknown[],
  openingTemplateType?: unknown
) {
  const editor = useEditorStore.getState();
  const bgm = useBgmStore.getState();
  const effects = normalizeInvitationEffects(
    editor.invitationEffects,
    editor.block
  );
  const invitationPrivacy = normalizeInvitationPrivacy(
    editor.invitationPrivacy,
    editor.block
  );
  const activeFields = getActivePrivacyFields(invitationPrivacy, Date.now());
  const hideStampCrop =
    effects?.opening === 'birthdayPost' &&
    effects.openingStampCrop &&
    hideOpeningPosterArtwork(activeFields);
  const openingCustomization = redactOpeningCustomization(
    effects?.openingCustomization,
    activeFields
  );
  const objectUrls = new Map<Blob, string>();
  const dispose = () => {
    objectUrls.forEach(url => URL.revokeObjectURL(url));
    objectUrls.clear();
  };
  const objectUrlFor = (file: Blob) => {
    const existing = objectUrls.get(file);
    if (existing) return existing;
    const url = URL.createObjectURL(file);
    objectUrls.set(file, url);
    return url;
  };
  const resolveFiles = (value: unknown): unknown => {
    if (value instanceof Blob) return objectUrlFor(value);
    if (Array.isArray(value)) return value.map(resolveFiles);
    if (value && typeof value === 'object')
      return Object.fromEntries(
        Object.entries(value).map(([key, child]) => [key, resolveFiles(child)])
      );
    return value;
  };

  try {
    const parsed = parseGuestPayload({
      blocks: resolveFiles(withoutLegacyInvitationSettingsBlocks(editor.block)),
      bulkData: {
        backgroundColor: editor.backgroundColor,
        backgroundTexture: editor.backgroundTexture,
        sectionStyle: editor.sectionStyle,
        stylePresetId: editor.stylePresetId,
        titleData: { ...editor.titleData },
        bodyData: { ...editor.bodyData },
        isZoom: editor.isZoom,
        allowLargeText: editor.allowLargeText,
        invitationPrivacy,
        scrollAnimation: editor.scrollAnimation,
        invitationEffects:
          hideStampCrop ||
          openingCustomization !== effects?.openingCustomization
            ? {
                ...effects,
                openingStampCrop: hideStampCrop
                  ? undefined
                  : effects?.openingStampCrop,
                openingCustomization,
              }
            : effects,
      },
      mainPoster: { version: '1', objects: [], thumbnailFileId: posterDataUrl },
      bgm: {
        selectedBgmId: bgm.selectedBgmId,
        isLoop: bgm.isLoop,
        volume: bgm.volume,
        userBgmTitle: bgm.userFileName,
        userBgmDuration: bgm.userDuration,
        userBgmFileId: getSavedAudioFileId(bgm.userFile, editor.audioFolderId),
      },
    });
    if (!parsed.ok) throw new Error('Could not prepare invitation preview');
    const opening = parsed.payload.bulkData.invitationEffects?.opening;
    const openingDesign =
      isAdvancedOpening(opening) && posterObjects
        ? publicPreviewDesign(
            projectOpeningPosterDesign(
              posterObjects,
              opening,
              openingTemplateType
            ),
            activeFields
          )
        : undefined;
    const snapshot: PreviewSnapshot = {
      ...(openingDesign && { openingDesign }),
      payload: parsed.payload,
      previewFolderId: editor.invitationFolderId,
      localAudioSrc:
        bgm.selectedBgmId === 'user-bgm' && bgm.userFile
          ? objectUrlFor(bgm.userFile)
          : null,
    };
    return { snapshot, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
