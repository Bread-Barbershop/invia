import type { EditorDraftSnapshot } from '@/features/editor/draft/editorDraft';
import {
  DEFAULT_INVITATION_BGM,
  normalizeEditorInvitationBgm,
} from '@/shared/utils/invitationBgm';
import { normalizeInvitationEffects } from '@/shared/utils/invitationEffects';
import { withoutLegacyInvitationSettingsBlocks } from '@/shared/utils/invitationSettingsBlocks';
import { hydrateShareUrlState } from '@/shared/utils/shareUrlDefaults';

import type { SavedData } from '../[id]/types/savedata';

// 저장 직전에 로그인으로 막힌 초안을 에디터가 읽는 SavedData 형태로 되살린다.
export function toEditorDraftSavedData(draft: EditorDraftSnapshot): SavedData {
  return {
    bulkData: {
      backgroundColor: draft.bulkData.backgroundColor,
      backgroundTexture: draft.bulkData.backgroundTexture,
      sectionStyle: draft.bulkData.sectionStyle,
      stylePresetId: draft.bulkData.stylePresetId,
      titleData: draft.bulkData.titleData,
      bodyData: draft.bulkData.bodyData,
      isZoom: draft.bulkData.isZoom,
      allowLargeText: draft.bulkData.allowLargeText,
      invitationPrivacy: draft.bulkData.invitationPrivacy,
      scrollAnimation: draft.bulkData.scrollAnimation,
      invitationEffects: normalizeInvitationEffects(
        draft.bulkData.invitationEffects,
        draft.blocks
      ),
    },
    blocks: withoutLegacyInvitationSettingsBlocks(draft.blocks),
    mainPoster: JSON.stringify(draft.mainPoster),
    bgm: {
      bgmInfo:
        normalizeEditorInvitationBgm(draft.bgm, draft.blocks) ??
        DEFAULT_INVITATION_BGM,
      bgmFile: draft.audioFile,
    },
    shareUrl: hydrateShareUrlState(draft.shareUrl),
    imageFolderId: '',
    audioFolderId: '',
    invitationImage: draft.images,
  };
}
