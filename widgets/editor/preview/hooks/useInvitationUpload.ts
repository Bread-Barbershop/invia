import { useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { qrDownloadName } from '@/components/molecules/link-share/qrDownloadName';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import {
  clearEditorDraft,
  saveEditorDraft,
  type EditorDraftInput,
  type EditorDraftKey,
} from '@/features/editor/draft/editorDraft';
import {
  isDriveNetworkError,
  DriveNetworkError,
} from '@/features/invitation/save/driveNetworkError';
import {
  isInvitationSaveAuthRequiredError,
  saveInvitationFlow,
  type PhotoUploadProgress,
  type SaveFailureInfo,
  type SaveProgressStep,
} from '@/features/invitation/save/saveInvitationFlow';
import type { DashboardPendingInvitation } from '@/shared/constants/dashboardPendingInvitation';
import { useToast } from '@/shared/hooks/useToast';
import {
  selectUploadData,
  useEditorStore,
} from '@/shared/store/editorStore/useEditorStore';
import { getFileKey } from '@/shared/utils/fileUtils';
import { normalizeInvitationEffects } from '@/shared/utils/invitationEffects';
import {
  customShareTitle,
  titleFromSavedInvitation,
} from '@/shared/utils/invitationTitle';
import {
  hasPendingPhotoReplacement,
  PENDING_PHOTO_REPLACEMENT_MESSAGE,
} from '@/shared/utils/pendingPhotoReplacement';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

import { useSavingInputGuard } from './useSavingInputGuard';

const SAVE_PROGRESS_MESSAGES: Record<SaveProgressStep, string> = {
  preparing: '초대장을 저장할 준비를 하고 있어요.',
  uploadingPhotos: '사진을 업로드하는 중이에요.',
  uploadingAudio: '배경음악을 업로드하는 중이에요.',
  savingInvitation: '마지막으로 초대장을 저장하는 중이에요.',
};

type SavedEditorInvitation = DashboardPendingInvitation & {
  audienceSlug?: string;
  qrDownloadName: string;
};

type UploadOptions = { preserveVisibility?: boolean };

function draftContent(
  editorData: ReturnType<typeof selectUploadData>,
  bgm: ReturnType<typeof useBgmStore.getState>,
  mainPoster: EditorDraftInput['mainPoster']
) {
  const {
    selectedBgmId,
    isLoop,
    volume,
    userFile,
    userFileName,
    userDuration,
  } = bgm;
  // Bundled sample URLs and existing URL references stay in block props.
  // Only actual files belong in the upload queue, including mixed galleries.
  const allTasks = editorData.images.flatMap(item =>
    item.file
      .filter((file): file is File => file instanceof File)
      .map(file => ({ id: item.id, file }))
  );
  const bgmData = {
    selectedBgmId: selectedBgmId ?? null,
    isLoop,
    volume,
    userBgmTitle: userFileName ?? null,
    userBgmDuration: userDuration ?? null,
    userBgmFileId: null,
  };

  const bulkData = {
    backgroundColor: editorData.backgroundColor,
    backgroundTexture: editorData.backgroundTexture,
    sectionStyle: editorData.sectionStyle,
    stylePresetId: editorData.stylePresetId,
    titleData: editorData.titleData,
    bodyData: editorData.bodyData,
    isZoom: editorData.isZoom,
    allowLargeText: editorData.allowLargeText,
    // 빈 종료일은 저장된 일정에서 자동으로 계산한다.
    invitationPrivacy: editorData.invitationPrivacy,
    scrollAnimation: editorData.scrollAnimation,
    invitationEffects: normalizeInvitationEffects(editorData.invitationEffects),
  };

  return {
    bulkData,
    blocks: editorData.block,
    images: allTasks,
    shareUrl: editorData.shareUrl,
    bgm: bgmData,
    audioFile: userFile,
    mainPoster,
  };
}

export const useInvitationUpload = (
  audienceName?: string,
  draftKey?: EditorDraftKey
) => {
  const { setHashFiles, setCleanUpFiles, clearHashFiles, clearCleanUpFiles } =
    useEditorStore(
      useShallow(state => ({
        setHashFiles: state.setHashFiles,
        setCleanUpFiles: state.setCleanUpFiles,
        clearHashFiles: state.clearHashFiles,
        clearCleanUpFiles: state.clearCleanUpFiles,
      }))
    );

  const { exportIntersectedJSON, exportCanvasPreview } = useFabricContext();

  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState<{
    step: SaveProgressStep;
    photos?: PhotoUploadProgress;
  }>({ step: 'preparing' });
  const isSaveLoadingRef = useRef(false);
  const [isFail, setIsFail] = useState(false);
  const [failureKind, setFailureKind] = useState<
    SaveFailureInfo['kind'] | null
  >(null);
  const [isAuthRequired, setIsAuthRequired] = useState(false);
  const [isDraftPersisted, setIsDraftPersisted] = useState(false);
  const [isCleaningUp, setIsCleaningUp] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  // 저장이 진행되는 동안에는 저장을 시작한 경로(버튼·하객별 구분 등)와 무관하게
  // 편집기 입력·단축키를 막는다.
  useSavingInputGuard(isLoading);
  const [pendingInvitation, setPendingInvitation] =
    useState<SavedEditorInvitation | null>(null);
  const { info, success, error: showError } = useToast();

  const applySaveResult = async (
    saveResult: Awaited<ReturnType<typeof saveInvitationFlow>>,
    allTasks: { id: string; file: File | string }[],
    editorData: ReturnType<typeof selectUploadData>
  ) => {
    if (!saveResult.success) {
      console.error('[applySaveResult] 저장 실패:', saveResult.results);
      if (saveResult.failure?.kind === 'network') {
        throw new DriveNetworkError(saveResult.failure.message);
      }
      throw new Error(saveResult.failure?.message ?? 'Invitation save failed.');
    }

    editorData.setInvitationUuid(saveResult.invitationUuid);
    editorData.setImageFolderId(saveResult.folders.imageFolderId);
    editorData.setAudioFolderId(saveResult.folders.audioFolderId);
    editorData.setInvitationFolderId(saveResult.folders.invitationFolderId);
    const savedInvitation: SavedEditorInvitation = {
      qrDownloadName: qrDownloadName(
        customShareTitle(editorData.shareUrl?.title) ||
          titleFromSavedInvitation({
            shareUrl: editorData.shareUrl,
            blocks: editorData.block,
          }),
        audienceName || saveResult.audienceSlug
      ),
      invitationFolderId: saveResult.folders.invitationFolderId,
      invitationUuid: saveResult.invitationUuid,
      audienceSlug: saveResult.audienceSlug,
      dataJsonFileId: saveResult.files.dataJsonFileId,
      guestUrl: saveResult.guestUrl,
      thumbnailFileId: saveResult.files.thumbnailFileId,
      published: saveResult.visibility.published,
      ready: saveResult.visibility.ready,
      createdAt: new Date().toISOString(),
    };

    // 성공한 File 객체들에 driveFileId 속성 심기 (다음 저장 시 참조용)
    saveResult.results.images.ok.forEach(ok => {
      Object.defineProperty(ok.file, 'driveFileId', {
        value: ok.fileId,
        writable: false,
        configurable: true,
        enumerable: false,
      });
    });

    // 성공한 파일들의 fileKey -> fileId 매핑 (비동기 처리)
    // newTasks의 파일들만 업로드되었으므로, allTasks에서 찾아야 함
    const successfulFilesMap = new Map(
      saveResult.results.images.ok.map(ok => [ok.file, ok.fileId])
    );

    clearHashFiles();

    // allTasks의 모든 File 객체에 대해 hashFiles 업데이트
    // 성공한 것: 새로운 fileId
    // 업로드되지 않은 것: driveFileId 속성 또는 이전 캐시에서 찾기
    for (const { file, id: imageId } of allTasks) {
      if (file instanceof File) {
        const fileKey = await getFileKey(file, imageId);
        // 이번 업로드에서 성공한 파일인가?
        const newFileId = successfulFilesMap.get(file);
        if (newFileId) {
          setHashFiles(`${fileKey}::${newFileId}`);
        } else {
          // 이전에 업로드된 파일인가? (driveFileId 속성 확인)
          const oldFileId = (file as any).driveFileId;
          if (oldFileId) {
            setHashFiles(`${fileKey}::${oldFileId}`);
          }
        }
      }
    }

    setPendingInvitation(savedInvitation);
    return savedInvitation;
  };

  const performCleanup = async (fileIds: string[]) => {
    if (fileIds.length === 0) {
      return;
    }

    setIsCleaningUp(true);
    info('파일 정리 중...');

    try {
      const deleteFolder = (id: string) =>
        fetch('/api/drive/deleteInvitation', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ folderId: id }),
        });

      const attempt = async (ids: string[]) => {
        const results = await Promise.allSettled(ids.map(deleteFolder));
        return ids.filter((id, idx) => {
          const result = results[idx];
          return result.status === 'rejected' || !result.value.ok;
        });
      };

      let failedIds = await attempt(fileIds);
      if (failedIds.length > 0) {
        console.warn('[cleanup] 실패 항목 재시도:', failedIds);
        failedIds = await attempt(failedIds);
      }

      if (failedIds.length > 0) {
        console.error('[cleanup] 재시도 후에도 삭제 실패:', failedIds);
        showError('파일 정리에 실패했습니다.');
      } else {
        success('파일 정리가 완료되었습니다.');
      }
    } catch (error) {
      console.error('[cleanup] DELETE 중 오류:', error);
    } finally {
      clearCleanUpFiles();
      setIsCleaningUp(false);
    }
  };

  const localWrite = useRef<Promise<boolean> | null>(null);
  async function keepDraft() {
    const current = useEditorStore.getState();
    if (
      !draftKey ||
      current.invitationUuid ||
      isSaveLoadingRef.current ||
      hasPendingPhotoReplacement() ||
      current.isApplyingPosterTemplate
    )
      return false;
    const mainPoster = exportIntersectedJSON();
    if (!mainPoster) return false;
    const snapshot = draftContent(
      selectUploadData(current),
      useBgmStore.getState(),
      mainPoster
    );
    const write = saveEditorDraft(draftKey, snapshot).catch(() => false);
    localWrite.current = write;
    return write;
  }

  const handleUpload = async ({ preserveVisibility }: UploadOptions = {}) => {
    if (hasPendingPhotoReplacement()) {
      info(PENDING_PHOTO_REPLACEMENT_MESSAGE);
      return null;
    }
    if (isSaveLoadingRef.current || isCleaningUp) return null;

    // 저장을 시작하는 순간의 최신 스토어 상태를 하나의 스냅샷으로 읽는다.
    // 저장 전 표지 검토에서 변경을 적용한 직후에도 최신 데이터·BGM·편집 리비전이
    // 같은 회차로 저장되도록 렌더 시점 클로저 대신 getState()를 사용한다.
    const editorState = useEditorStore.getState();
    const editorData = selectUploadData(editorState);
    const bgmState = useBgmStore.getState();
    const {
      selectedBgmId,
      isLoop,
      volume,
      userFile,
      userFileName,
      userDuration,
    } = bgmState;
    const hashFilesAtStart = editorState.hashFiles;

    // 이 저장에 담긴 내용의 변경 버전. 저장이 끝날 때까지 이 값이 그대로여야 저장됨으로 표시한다.
    const revisionAtStart = editorData.editRevision;
    const newInvitationDraftKey = editorData.invitationUuid
      ? undefined
      : draftKey;
    let draftInput: EditorDraftInput | null = null;

    try {
      isSaveLoadingRef.current = true;
      setProgress({ step: 'preparing' });
      setIsLoading(true);
      setIsFail(false);
      setFailureKind(null);
      setIsAuthRequired(false);
      setIsDraftPersisted(false);
      setHasUnsavedChanges(false);
      setPendingInvitation(null);

      const mainPoster = exportIntersectedJSON() ?? {
        version: '7.1.0',
        objects: [],
      };
      draftInput = draftContent(editorData, bgmState, mainPoster);
      const { images: allTasks, bulkData, bgm: bgmData } = draftInput;
      if (localWrite.current) await localWrite.current;
      // 이전 hashFiles의 fileId들을 캡처
      const oldHashFileIds = new Set(
        hashFilesAtStart.map(h => h.split('::')[1]).filter(Boolean)
      );

      // hashFiles를 빠른 조회를 위해 Map으로 변환: fileKey -> driveFileId
      const hashFileMap = new Map(
        hashFilesAtStart.map(h => {
          const [key, driveFileId] = h.split('::');
          return [key, driveFileId];
        })
      );

      // 드라이브에 이미 존재하는 파일은 업로드 제외
      const newTasks: typeof allTasks = [];
      for (const task of allTasks) {
        // imageId(task.id)와 파일을 함께 사용하여 같은 파일도 이미지별로 구분
        const fileKey = await getFileKey(task.file, task.id);
        const existingFileId = hashFileMap.get(fileKey);
        if (existingFileId) {
          // 새 File 인스턴스에 driveFileId 주입 → replaceFiles에서 교체 가능해짐
          Object.defineProperty(task.file, 'driveFileId', {
            value: existingFileId,
            writable: true,
            configurable: true,
            enumerable: false,
          });
        } else {
          newTasks.push(task);
        }
      }
      const invitationThumbnail = exportCanvasPreview() ?? {
        name: 'invitation-thumbnail.webp',
        mimeType: 'image/webp',
        dataUrl: '',
        width: 0,
        height: 0,
        createdAt: '',
      };

      const invitationUuid = editorData.invitationUuid || undefined;
      const saveResult = await saveInvitationFlow({
        bulkData,
        images: allTasks,
        uploadImages: newTasks,
        audio: userFile,
        data: editorData.block,
        shareUrl: editorData.shareUrl,
        bgmData,
        mainPoster,
        invitationThumbnail,
        invitationUuid,
        preserveVisibility,
        onProgress: (step, photos) => setProgress({ step, photos }),
      });
      const savedInvitation = await applySaveResult(
        saveResult,
        allTasks,
        editorData
      );
      // 저장을 시작한 시점의 변경 버전과 지금 버전이 같은 경우에만 저장됨으로 바꾼다.
      // 저장 중에 BGM·본문·사진·블록·공유 설정이 바뀌었다면 그 변경은 아직 저장되지 않았다.
      const currentEditor = useEditorStore.getState();
      const currentBgm = useBgmStore.getState();
      const hasChangesAfterSaveStarted =
        currentEditor.editRevision !== revisionAtStart ||
        currentBgm.userFile !== userFile ||
        currentBgm.selectedBgmId !== selectedBgmId ||
        currentBgm.isLoop !== isLoop ||
        currentBgm.volume !== volume ||
        currentBgm.userFileName !== userFileName ||
        currentBgm.userDuration !== userDuration;
      if (!hasChangesAfterSaveStarted) {
        currentEditor.setIsDirty(false);
        // 모든 변경이 저장된 경우에만 이 기기의 초안을 지운다. 저장 중 추가 편집이
        // 있었다면 초안을 남겨 다음에 이어서 복구할 수 있게 한다.
        if (newInvitationDraftKey)
          await clearEditorDraft(newInvitationDraftKey);
      }
      setHasUnsavedChanges(hasChangesAfterSaveStarted);

      if (invitationUuid) {
        // 저장 직후 복제하거나 편집기를 전환할 때는 파일 정리까지 마친다.
        const newHashFileIds = new Set(
          useEditorStore
            .getState()
            .hashFiles.map(h => h.split('::')[1])
            .filter(Boolean)
        );

        const toCleanIds = [...oldHashFileIds].filter(
          id => !newHashFileIds.has(id)
        );
        toCleanIds.forEach(id => setCleanUpFiles(id));
        const cleanup = performCleanup(toCleanIds);
        if (preserveVisibility) await cleanup;
      }

      return {
        ...savedInvitation,
        hasUnsavedChanges: hasChangesAfterSaveStarted,
      };
    } catch (error) {
      console.error('[uploadFlow] 저장 중 오류 발생:', error);

      if (isInvitationSaveAuthRequiredError(error)) {
        if (newInvitationDraftKey && draftInput) {
          const persisted = await saveEditorDraft(
            newInvitationDraftKey,
            draftInput
          );
          setIsDraftPersisted(persisted);
        }
        setIsAuthRequired(true);
        return null;
      }

      setFailureKind(isDriveNetworkError(error) ? 'network' : 'unknown');
      setIsFail(true);
      return null;
    } finally {
      isSaveLoadingRef.current = false;
      setIsLoading(false);
    }
  };

  return {
    handleUpload,
    keepDraft: draftKey ? keepDraft : undefined,
    isLoading,
    isFail,
    failureKind,
    isAuthRequired,
    isDraftPersisted,
    isCleaningUp,
    pendingInvitation,
    hasUnsavedChanges,
    photoProgress: progress.photos,
    loadingMessage: progress.photos?.retrying
      ? '사진을 다시 업로드하는 중이에요.'
      : SAVE_PROGRESS_MESSAGES[progress.step],
  };
};
