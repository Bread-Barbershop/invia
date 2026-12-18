import { useCallback } from 'react';
import { useShallow } from 'zustand/shallow';

import { resolveScrollAnimation } from '@/components/molecules/scroll-fade-in/animationConfig';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import { normalizeInvitationPrivacy } from '@/features/invitation/privacy/settings';
import { collectFontFamilies } from '@/features/invitation/save/createGuestRenderHints';
import { DEFAULT_INVITATION_SETTINGS } from '@/shared/data/defaultInvitationSettings';
import { resolveSectionStyle } from '@/shared/data/sectionStyles';
import { resolveStylePresetId } from '@/shared/data/stylePresets';
import { preloadFontFamilyWeights } from '@/shared/fonts/fontLoader';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { extractFileGroups } from '@/shared/utils/extractFileGroups';
import { getFileKey } from '@/shared/utils/fileUtils';
import {
  DEFAULT_INVITATION_BGM,
  normalizeEditorInvitationBgm,
} from '@/shared/utils/invitationBgm';
import { normalizeInvitationEffects } from '@/shared/utils/invitationEffects';
import { withoutLegacyInvitationSettingsBlocks } from '@/shared/utils/invitationSettingsBlocks';
import { hydrateShareUrlState } from '@/shared/utils/shareUrlDefaults';

import { SavedData } from '../types/savedata';

export const useInitData = ({
  savedData,
  uuid,
  invitationFolderId,
}: {
  savedData: SavedData | null;
  uuid: string;
  invitationFolderId: string;
}) => {
  const {
    bulkData,
    blocks,
    bgm,
    shareUrl,
    imageFolderId,
    audioFolderId,
    invitationImage,
  } = savedData || {};

  const { resetBgm, setSelectedBgmId, setIsLoop, setUserFile, setVolume } =
    useBgmStore(
      useShallow(state => ({
        resetBgm: state.reset,
        setSelectedBgmId: state.setSelectedBgmId,
        setIsLoop: state.setIsLoop,
        setUserFile: state.setUserFile,
        setVolume: state.setVolume,
      }))
    );

  const {
    setBlock,
    updateImage,
    selectedBlock,
    setInvitationFolderId,
    setInvitationUuid,
    setImageFolderId,
    setAudioFolderId,
    setBodyData,
    setTitleData,
    setBackgroundColor,
    setBackgroundTexture,
    setSectionStyle,
    setStylePresetId,
    setIsZoom,
    setAllowLargeText,
    setInvitationPrivacy,
    setScrollAnimation,
    setInvitationEffects,
    setShareUrl,
    setHashFiles,
    clearHashFiles,
    clearCleanUpFiles,
  } = useEditorStore(
    useShallow(state => ({
      setBlock: state.setBlock,
      updateImage: state.updateImage,
      selectedBlock: state.selectedBlock,
      setInvitationFolderId: state.setInvitationFolderId,
      setInvitationUuid: state.setInvitationUuid,
      setImageFolderId: state.setImageFolderId,
      setAudioFolderId: state.setAudioFolderId,
      setBodyData: state.setBodyData,
      setTitleData: state.setTitleData,
      setBackgroundColor: state.setBackgroundColor,
      setBackgroundTexture: state.setBackgroundTexture,
      setSectionStyle: state.setSectionStyle,
      setStylePresetId: state.setStylePresetId,
      setIsZoom: state.setIsZoom,
      setAllowLargeText: state.setAllowLargeText,
      setInvitationPrivacy: state.setInvitationPrivacy,
      setScrollAnimation: state.setScrollAnimation,
      setInvitationEffects: state.setInvitationEffects,
      setShareUrl: state.setShareUrl,
      setHashFiles: state.setHashFiles,
      clearHashFiles: state.clearHashFiles,
      clearCleanUpFiles: state.clearCleanUpFiles,
    }))
  );

  const initEditStore = useCallback(async (signal?: AbortSignal) => {
    const fontsReady = Promise.all(
      Array.from(collectFontFamilies([bulkData, blocks]), family =>
        preloadFontFamilyWeights(family)
      )
    );
    // 새 데이터 로딩 전 이전 해시 캐시 이력 초기화
    clearHashFiles();
    clearCleanUpFiles();

    if (blocks) {
      const contentBlocks = withoutLegacyInvitationSettingsBlocks(blocks);
      setBlock(contentBlocks);

      const imageMap = extractFileGroups(contentBlocks, invitationImage ?? []);
      if (imageMap) {
        for (const [imageId, value] of imageMap.entries()) {
          // value.file이 단일 File인 경우도 배열로 통일하여 에러 방지
          const files = Array.isArray(value.file) ? value.file : [value.file];

          for (const file of files) {
            if (file instanceof File) {
              // imageId와 파일을 함께 사용하여 같은 파일도 이미지별로 구분
              const fileKey = await getFileKey(file, imageId);
              if (signal?.aborted) return;
              const driveFileId = (file as any).driveFileId;
              if (driveFileId) {
                setHashFiles(`${fileKey}::${driveFileId}`);
              }
            }
          }
          updateImage(value.id, files);
        }
      }
    }
    if (imageFolderId) {
      setImageFolderId(imageFolderId);
    }
    if (audioFolderId) {
      setAudioFolderId(audioFolderId);
    }
    if (shareUrl) {
      setShareUrl(hydrateShareUrlState(shareUrl));
      const shareFiles = [
        ...(shareUrl.images ?? []),
        ...(shareUrl.urlImage ?? []),
      ].filter((f): f is File => f instanceof File);

      if (shareFiles.length > 0) {
        updateImage('shareUrl', shareFiles);
      }
    }
    await fontsReady;
    if (signal?.aborted) return;

    selectedBlock('mainPoster');
    if (uuid) {
      setInvitationUuid(uuid);
    }
    if (invitationFolderId) {
      setInvitationFolderId(invitationFolderId);
    }
  }, [
    blocks,
    bulkData,
    imageFolderId,
    audioFolderId,
    uuid,
    invitationFolderId,
    shareUrl,
    setBlock,
    updateImage,
    setImageFolderId,
    setAudioFolderId,
    setInvitationUuid,
    selectedBlock,
    setInvitationFolderId,
    invitationImage,
    setShareUrl,
    setHashFiles,
    clearHashFiles,
    clearCleanUpFiles,
  ]);

  const initBgmStore = useCallback(() => {
    resetBgm();

    const bgmInfo =
      normalizeEditorInvitationBgm(bgm?.bgmInfo ?? undefined, blocks) ??
      DEFAULT_INVITATION_BGM;
    if (bgm?.bgmFile) {
      setUserFile(
        bgm.bgmFile,
        bgmInfo.userBgmTitle || bgm.bgmFile.name,
        bgmInfo.userBgmDuration || ''
      );
    }
    setIsLoop(bgmInfo.isLoop);
    setSelectedBgmId(bgmInfo.selectedBgmId);
    setVolume(bgmInfo.volume);
  }, [bgm, blocks, resetBgm, setUserFile, setIsLoop, setSelectedBgmId, setVolume]);

  const initBulkData = useCallback(() => {
    setStylePresetId(resolveStylePresetId(bulkData?.stylePresetId));
    setBackgroundTexture(bulkData?.backgroundTexture);
    setIsZoom(
      bulkData ? bulkData.isZoom === true : DEFAULT_INVITATION_SETTINGS.isZoom
    );
    setAllowLargeText(bulkData?.allowLargeText !== false);
    setInvitationPrivacy(
      bulkData
        ? normalizeInvitationPrivacy(bulkData.invitationPrivacy)
        : DEFAULT_INVITATION_SETTINGS.invitationPrivacy
    );
    setInvitationEffects(
      normalizeInvitationEffects(bulkData?.invitationEffects, blocks)
    );
    if (bulkData) {
      setBodyData(bulkData.bodyData);
      setTitleData(bulkData.titleData);
      setBackgroundColor(bulkData.backgroundColor);
      setSectionStyle(resolveSectionStyle(bulkData.sectionStyle));
      setScrollAnimation(resolveScrollAnimation(bulkData.scrollAnimation));
    }
  }, [
    blocks,
    bulkData,
    setBodyData,
    setTitleData,
    setBackgroundColor,
    setBackgroundTexture,
    setIsZoom,
    setAllowLargeText,
    setInvitationPrivacy,
    setScrollAnimation,
    setInvitationEffects,
    setSectionStyle,
    setStylePresetId,
  ]);
  return {
    initEditStore,
    initBgmStore,
    initBulkData,
  };
};
