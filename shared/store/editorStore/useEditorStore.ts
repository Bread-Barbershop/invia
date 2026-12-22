import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';

import { DEFAULT_SCROLL_ANIMATION } from '@/components/molecules/scroll-fade-in/animationConfig';
import { DEFAULT_BACKGROUND_TEXTURE } from '@/shared/data/backgroundTextures';
import { DEFAULT_INVITATION_SETTINGS } from '@/shared/data/defaultInvitationSettings';
import {
  BODY_BULK_DATA,
  DEFAULT_BACKGROUND_COLOR,
  TITLE_BULK_DATA,
} from '@/shared/data/sample/bulkData';
import { useEditorDirtyStore } from '@/shared/store/useEditorDirtyStore';
import { EditorState } from '@/shared/types/block';
import { createDefaultShareUrlState } from '@/shared/utils/shareUrlDefaults';

import { createBlockSlice } from './slices/blockSlice';
import { createBulkSlice } from './slices/bulkSlice';
import { createDriveSlice } from './slices/driveSlice';
import { createImageSlice } from './slices/imageSlice';
import { createShareUrlSlice } from './slices/shareUrlSlice';
import { createUISlice } from './slices/uiSlice';

export const useEditorStore = create<EditorState>()(
  devtools(
    subscribeWithSelector((...a) => {
      const [set] = a;
      return {
        ...createBlockSlice(...a),
        ...createImageSlice(...a),
        ...createUISlice(...a),
        ...createDriveSlice(...a),
        ...createBulkSlice(...a),
        ...createShareUrlSlice(...a),
        reset: () =>
          set({
            block: [],
            images: [],
            isEdit: false,
            globalStyleCategory: 'preset',
            selectedId: null,
            activeTab: null,
            drawingConfig: { width: 5, color: { h: 0, s: 0, v: 0, a: 1 } },
            shapeConfig: {
              strokeWidth: 2,
              strokeColor: { h: 0, s: 0, v: 0, a: 1 },
              fillColor: { h: 0, s: 0, v: 0, a: 0 },
            },
            invitationFolderId: '',
            invitationUuid: '',
            audioFolderId: '',
            imageFolderId: '',
            backgroundColor: DEFAULT_BACKGROUND_COLOR,
            backgroundTexture: DEFAULT_BACKGROUND_TEXTURE,
            sectionStyle: undefined,
            stylePresetId: undefined,
            titleData: TITLE_BULK_DATA,
            bodyData: BODY_BULK_DATA,
            ...DEFAULT_INVITATION_SETTINGS,
            scrollAnimation: DEFAULT_SCROLL_ANIMATION,
            invitationEffects: undefined,
            invitationEffectsReplay: 0,
            hasUnreplayedChanges: false,
            shareUrl: createDefaultShareUrlState(),
            hashFiles: [],
            cleanUpFiles: [],
            shareUrlTab: 'url',
            isDirty: false,
            editRevision: 0,
          }),
      };
    })
  )
);

export const selectUploadData = (state: EditorState) => ({
  images: state.images,
  block: state.block,
  invitationUuid: state.invitationUuid,
  imageFolderId: state.imageFolderId,
  audioFolderId: state.audioFolderId,
  backgroundColor: state.backgroundColor,
  backgroundTexture: state.backgroundTexture,
  sectionStyle: state.sectionStyle,
  stylePresetId: state.stylePresetId,
  titleData: state.titleData,
  bodyData: state.bodyData,
  isZoom: state.isZoom,
  allowLargeText: state.allowLargeText,
  invitationPrivacy: state.invitationPrivacy,
  scrollAnimation: state.scrollAnimation,
  invitationEffects: state.invitationEffects,
  shareUrl: state.shareUrl,
  editRevision: state.editRevision,
  setInvitationFolderId: state.setInvitationFolderId,
  setInvitationUuid: state.setInvitationUuid,
  setImageFolderId: state.setImageFolderId,
  setAudioFolderId: state.setAudioFolderId,
});

// 헤더·메뉴 같은 셸은 편집기 스토어 전체 대신 이 플래그만 구독한다.
useEditorDirtyStore.getState().setIsDirty(useEditorStore.getState().isDirty);
useEditorStore.subscribe(
  state => state.isDirty,
  isDirty => useEditorDirtyStore.getState().setIsDirty(isDirty)
);
