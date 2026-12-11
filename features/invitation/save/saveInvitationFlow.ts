import type {
  EditorBlock,
  PersistedEditorBlock,
  ShareUrlState,
} from '@/shared/types/block';
import type {
  BgmData,
  BulkJson,
  InvitationPayload,
  InvitationThumbnail,
  MainPosterData,
  UploadTask,
} from '@/shared/types/invitationSave';
import { normalizeInvitationEffects } from '@/shared/utils/invitationEffects';
import { withoutLegacyInvitationSettingsBlocks } from '@/shared/utils/invitationSettingsBlocks';
import {
  readShareTitleInputs,
  resolveInvitationShareTitles,
  resolveShareDescription,
} from '@/shared/utils/shareUrlDefaults';

import { createGuestRenderHints } from './createGuestRenderHints';
import {
  DriveNetworkError,
  DRIVE_NETWORK_USER_MESSAGE,
  fetchWithDriveNetworkError,
  isDriveNetworkError,
} from './driveNetworkError';
import {
  getPreparedInvitation,
  invalidatePreparedInvitation,
  isPreparedTokenValid,
  normalizeExpiresAt,
  runPrepareOnce,
  setPreparedInvitation,
  updatePreparedAccessToken,
  type PreparedInvitationSave,
} from './prepareCache';
import { retryFailedOnce } from './retryFailedOnce';
import { retryPatchFailedOnce } from './retryPatchFailedOnce';
import { getSavedAudioFileId, rememberSavedAudioFile } from './savedAudioFiles';
import { shouldPrepareFallback } from './saveFallback';
import { saveThumbnail } from './saveThumbnail';
import { updateFileToDrive } from './updateFileToDrive';
import {
  uploadAllSettled,
  type UploadFail,
  type UploadOk,
} from './uploadAllSettled';

export const INVITATION_SAVE_AUTH_REQUIRED_CODE =
  'invitation_save_auth_required';

// 비로그인 상태나 세션이 끊긴 상태에서 저장을 누르면 prepare 단계가 401로 막힌다.
// 이 경우는 단순 실패가 아니라 로그인 안내가 필요하므로 일반 저장 오류와 구분한다.
export class InvitationSaveAuthRequiredError extends Error {
  readonly code = INVITATION_SAVE_AUTH_REQUIRED_CODE;

  constructor(message = '저장을 위해 로그인이 필요합니다.') {
    super(message);
    this.name = 'InvitationSaveAuthRequiredError';
  }
}

export function isInvitationSaveAuthRequiredError(
  error: unknown
): error is InvitationSaveAuthRequiredError {
  return (
    error instanceof InvitationSaveAuthRequiredError ||
    (typeof error === 'object' &&
      error !== null &&
      (error as { code?: unknown }).code === INVITATION_SAVE_AUTH_REQUIRED_CODE)
  );
}

type SaveInvitationPrepareResponse = {
  workspaceFolderId: string;
  invitationFolderId: string;
  invitationUuid: string;
  audienceSlug?: string;
  dataJsonFileId: string;
  imageFolderId: string;
  audioFolderId: string;
  accessToken: string;
  expiresAt: string | number;
  meta?: unknown;
};

type BatchResult = { ok: UploadOk[]; fail: UploadFail[] };

export type SaveProgressStep =
  | 'preparing'
  | 'uploadingPhotos'
  | 'uploadingAudio'
  | 'savingInvitation';

export type PhotoUploadProgress = {
  completed: number;
  total: number;
  retrying: boolean;
};

type OnSaveProgress = (
  step: SaveProgressStep,
  photos?: PhotoUploadProgress
) => void;

type SaveInvitationFlowParams = {
  bulkData: BulkJson;
  images: UploadTask[];
  audio: File | null;
  data: PersistedEditorBlock[];
  shareUrl: ShareUrlState;
  bgmData: BgmData;
  invitationUuid?: string;
  preserveVisibility?: boolean;
  mainPoster: MainPosterData;
  invitationThumbnail: InvitationThumbnail;
  uploadImages?: UploadTask[];
  onProgress?: OnSaveProgress;
};

type SaveInvitationFlowResult = {
  success: boolean;
  // 저장에 실패했을 때 UI가 원인에 맞는 안내를 보여줄 수 있도록 남기는 정보.
  failure?: SaveFailureInfo;
  invitationUuid: string;
  audienceSlug?: string;
  guestUrl: string;
  results: {
    images: BatchResult;
    audio: BatchResult;
    data: BatchResult;
  };
  files: {
    dataJsonFileId: string;
    thumbnailFileId?: string;
  };
  folders: {
    workspaceFolderId: string;
    invitationFolderId: string;
    imageFolderId: string;
    audioFolderId: string;
  };
  debug: {
    refreshedToken: boolean;
    usedAccessToken: string;
  };
  visibility: {
    attempted: boolean;
    ok: boolean;
    published: boolean;
    ready?: boolean;
    error?: string;
    status?: number;
  };
};

type StepResult = {
  final: BatchResult;
  usedAccessToken: string;
};

type TokenState = {
  currentToken: string;
  currentExpiresAt: number;
  refreshedToken: boolean;
  refreshAccessToken: () => Promise<string>;
};

type SaveFailureStage =
  | 'prepare'
  | 'upload_images'
  | 'upload_audio'
  | 'save_thumbnail'
  | 'save_data_json'
  | 'save_share_meta'
  | 'publish_visibility';

export type SaveFailureInfo = {
  // 일시적 네트워크 끊김인지, 그 밖의 저장 오류인지 구분한다.
  kind: 'network' | 'unknown';
  stage: SaveFailureStage;
  // 사용자에게 그대로 보여줄 수 있는 안내 문구.
  message: string;
};

// 네트워크 문제가 아닌 저장 실패의 기본 안내 문구.
export const SAVE_FAILURE_FALLBACK_MESSAGE =
  '파일 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.';

type SaveDiagnostics = {
  currentStage: SaveFailureStage;
};

type UploadResult = {
  imagesStep: StepResult;
  audioStep: StepResult;
  fileToId: Map<File, string>;
  audioFileId: string | null;
};

type CommitResult = {
  dataStep: StepResult;
  thumbnailSaveFailed: boolean;
  thumbnailSaveError?: unknown;
  metaSaveFailed: boolean;
  metaSaveError?: unknown;
  thumbnailFileId?: string;
  guestUrl: string;
};

type VisibilityResponsePayload = {
  ok?: boolean;
  published?: boolean;
  ready?: boolean;
  guestUrl?: string;
  dataJsonFileId?: string;
  error?: string;
  status?: number;
};

type ShareUrlSaveResponsePayload = {
  ok?: boolean;
  data?: {
    invitationUrl?: string;
  } | null;
  guestUrl?: string | null;
};

function toClientGuestUrl(url: string) {
  if (url.startsWith('http')) return url;
  if (typeof window === 'undefined') return url;

  const path = url.startsWith('/') ? url : `/${url}`;
  return `${window.location.origin}${path}`;
}

function toError(error: unknown, fallbackMessage: string): Error {
  if (error instanceof Error) return error;
  if (typeof error === 'string' && error) return new Error(error);
  return new Error(fallbackMessage);
}

function getHttpStatus(error: unknown): number | undefined {
  if (error instanceof Error) {
    const match = error.message.match(/:\s*(\d{3})$/);
    if (match?.[1]) return Number(match[1]);
  }

  const candidate = error as { status?: unknown; code?: unknown };
  const status = candidate?.status ?? candidate?.code;
  return typeof status === 'number' ? status : undefined;
}

function captureSaveFailure(params: {
  error: unknown;
  failedStages: SaveFailureStage[];
  failureKind?: SaveFailureInfo['kind'];
  imageFailureCount?: number;
  audioFailureCount?: number;
  dataFailureCount?: number;
  tokenRefreshed?: boolean;
  usedPrepareFallback?: boolean;
  visibilityStatus?: number;
}) {
  const error = toError(params.error, 'Invitation save failed');

  console.error('[invitation-save] failed', {
    message: error.message,
    operation: 'invitation_save',
    failedStages: params.failedStages,
    failureKind: params.failureKind ?? 'unknown',
    imageFailureCount: params.imageFailureCount ?? 0,
    audioFailureCount: params.audioFailureCount ?? 0,
    dataFailureCount: params.dataFailureCount ?? 0,
    tokenRefreshed: Boolean(params.tokenRefreshed),
    usedPrepareFallback: Boolean(params.usedPrepareFallback),
    visibilityStatus: params.visibilityStatus,
    httpStatus: getHttpStatus(error),
  });
}

type InitialVisibilityResult = SaveInvitationFlowResult['visibility'];

function toPreparedInvitationSave(
  response: SaveInvitationPrepareResponse
): PreparedInvitationSave {
  return {
    ...response,
    expiresAt: normalizeExpiresAt(response.expiresAt),
  };
}

async function requestPrepare(
  invitationUuid: string | undefined
): Promise<PreparedInvitationSave> {
  const prepRes = await fetchWithDriveNetworkError('/api/drive/saveInvitation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ invitationUuid }),
  });

  if (prepRes.status === 401) {
    throw new InvitationSaveAuthRequiredError();
  }

  if (!prepRes.ok) {
    throw new Error(`saveInvitation prepare failed: ${prepRes.status}`);
  }

  return toPreparedInvitationSave(
    (await prepRes.json()) as SaveInvitationPrepareResponse
  );
}

// prepare: 저장에 필요한 Drive 폴더, data.json, access token을 준비한다.
// 캐시된 Drive 구조가 있으면 재사용하고, token만 만료되었으면 token만 갱신한다.
async function prepare(
  invitationUuid: string | undefined
): Promise<PreparedInvitationSave> {
  const cached = getPreparedInvitation(invitationUuid);

  if (cached) {
    return isPreparedTokenValid(cached)
      ? cached
      : await getFreshPreparedAccessToken(cached);
  }

  return runPrepareOnce({
    invitationUuid,
    run: () => requestPrepare(invitationUuid),
  });
}

// upload/commit 단계에서 같은 토큰 상태를 공유한다.
// 401 재시도 중 토큰이 갱신되면 이후 단계도 갱신된 토큰을 사용한다.
function createTokenState(prep: PreparedInvitationSave): TokenState {
  const token: TokenState = {
    currentToken: prep.accessToken,
    currentExpiresAt: prep.expiresAt,
    refreshedToken: false,
    refreshAccessToken: async () => {
      const r = await fetchWithDriveNetworkError('/api/drive/getToken', {
        method: 'POST',
      });
      if (r.status === 401) throw new InvitationSaveAuthRequiredError();
      if (!r.ok) throw new Error(`refresh-token failed: ${r.status}`);
      const j = await r.json();

      token.currentToken = j.accessToken as string;
      token.currentExpiresAt = normalizeExpiresAt(
        j.expiresAt as string | number
      );
      token.refreshedToken = true;
      updatePreparedAccessToken({
        invitationUuid: prep.invitationUuid,
        accessToken: token.currentToken,
        expiresAt: token.currentExpiresAt,
      });

      return token.currentToken;
    },
  };

  return token;
}

// upload: 현재 저장에 필요한 이미지와 오디오 파일을 Drive에 업로드한다.
async function upload(params: {
  prep: PreparedInvitationSave;
  images: UploadTask[];
  audio: File | null;
  token: TokenState;
  diagnostics: SaveDiagnostics;
  onProgress?: OnSaveProgress;
  retryingPhotos?: boolean;
  previousImagesInFolder?: BatchResult;
}): Promise<UploadResult> {
  const { prep, images, audio, token, diagnostics, onProgress } = params;

  // 공통 업로드 실행기: 1차 업로드 후 실패한 파일만 1회 재시도한다.
  const runUploadStep = async (step: {
    folderId: string;
    originFile: (UploadTask | File)[];
    concurrency?: number;
    onFileUploaded?: () => void;
    onRetryUpload?: () => void;
  }): Promise<StepResult> => {
    if (step.originFile.length === 0) {
      return {
        final: { ok: [], fail: [] },
        usedAccessToken: token.currentToken,
      };
    }

    const firstAttempt = await uploadAllSettled({
      originFile: step.originFile,
      folderId: step.folderId,
      accessToken: token.currentToken,
      concurrency: step.concurrency,
      onFileUploaded: step.onFileUploaded,
    });

    const retryAttempt = firstAttempt.fail.length
      ? await retryFailedOnce({
          failures: firstAttempt.fail,
          folderId: step.folderId,
          accessToken: token.currentToken,
          concurrency: step.concurrency,
          onFileUploaded: step.onFileUploaded,
          onRetryUpload: step.onRetryUpload,
          refreshAccessToken: () => {
            onProgress?.('preparing');
            return token.refreshAccessToken();
          },
        })
      : {
          ok: [],
          fail: [],
          refreshedToken: false,
          usedAccessToken: token.currentToken,
        };

    if (retryAttempt.refreshedToken) {
      token.currentToken = retryAttempt.usedAccessToken;
    }

    return {
      final: {
        ok: [...firstAttempt.ok, ...retryAttempt.ok],
        fail: retryAttempt.fail,
      },
      usedAccessToken: token.currentToken,
    };
  };

  const previousImages = params.previousImagesInFolder;
  const pendingImages = previousImages
    ? previousImages.fail.map(failure => failure.file)
    : images;
  let completedPhotos = previousImages?.ok.length ?? 0;
  let retryingPhotos = params.retryingPhotos ?? false;
  const reportPhotos = () =>
    onProgress?.('uploadingPhotos', {
      completed: completedPhotos,
      total: images.length,
      retrying: retryingPhotos,
    });
  diagnostics.currentStage = 'upload_images';
  if (pendingImages.length > 0) reportPhotos();
  const imagesStep = await runUploadStep({
    originFile: pendingImages,
    folderId: prep.imageFolderId,
    concurrency: 5,
    onFileUploaded: () => {
      completedPhotos += 1;
      reportPhotos();
    },
    onRetryUpload: () => {
      retryingPhotos = true;
      reportPhotos();
    },
  });

  if (previousImages) {
    imagesStep.final.ok = [...previousImages.ok, ...imagesStep.final.ok];
  }
  const fileToId = new Map<File, string>();
  imagesStep.final.ok.forEach(ok => {
    fileToId.set(ok.file, ok.fileId);
    // 업로드된 File 객체에 driveFileId 속성 설정 (commit에서 사용)
    Object.defineProperty(ok.file, 'driveFileId', {
      value: ok.fileId,
      writable: false,
      configurable: true,
      enumerable: false,
    });
  });

  diagnostics.currentStage = 'upload_audio';
  const savedAudioFileId = getSavedAudioFileId(audio, prep.audioFolderId);
  const audioToUpload = audio && !savedAudioFileId ? audio : null;
  const reportAudio = () => onProgress?.('uploadingAudio');
  if (audioToUpload) reportAudio();
  const audioStep = await runUploadStep({
    originFile: audioToUpload ? [{ id: 'bgm', file: audioToUpload }] : [],
    folderId: prep.audioFolderId,
    onRetryUpload: reportAudio,
  });
  const uploadedAudio = audioStep.final.ok[0];
  if (uploadedAudio) {
    rememberSavedAudioFile(
      uploadedAudio.file,
      prep.audioFolderId,
      uploadedAudio.fileId
    );
  }

  return {
    imagesStep,
    audioStep,
    fileToId,
    audioFileId: uploadedAudio?.fileId ?? savedAudioFileId,
  };
}

// commit: 업로드 결과를 현재 에디터 데이터에 반영하고 data.json을 최종 업데이트한다.
// 현재는 기존 동작 유지를 위해 공유 데이터와 썸네일 저장도 이 단계에서 함께 처리한다.
async function commit(params: {
  prep: PreparedInvitationSave;
  token: TokenState;
  uploadResult: UploadResult;
  bulkData: BulkJson;
  images: UploadTask[];
  uploadImages?: UploadTask[];
  data: PersistedEditorBlock[];
  shareUrl: ShareUrlState;
  bgmData: BgmData;
  mainPoster: MainPosterData;
  invitationThumbnail: InvitationThumbnail;
  diagnostics: SaveDiagnostics;
  checkExistingThumbnail: boolean;
  onProgress?: OnSaveProgress;
}): Promise<CommitResult> {
  const {
    prep,
    token,
    uploadResult,
    bulkData,
    images,
    uploadImages,
    data,
    shareUrl,
    bgmData,
    mainPoster,
    invitationThumbnail,
    diagnostics,
    onProgress,
  } = params;
  const { fileToId, audioFileId } = uploadResult;

  onProgress?.('savingInvitation');
  // uploadImages의 imageId -> File 매핑 (중복 이미지 처리용)
  const uploadImagesByImageId = new Map(
    (uploadImages ?? []).map(task => [task.id, task.file as File])
  );

  const invitationUrl = `${window.location.origin}/guest/${prep.dataJsonFileId}`;
  let finalGuestUrl = invitationUrl;

  // 제목 입력값은 그대로 저장하고, 공유할 때 빈 제목을 보정한다.
  const normalizedShareUrl: ShareUrlState = {
    ...shareUrl,
    ...readShareTitleInputs(shareUrl),
    description: resolveShareDescription(shareUrl.description), // 카카오톡 공유 설명
    urlDescription: resolveShareDescription(shareUrl.urlDescription), // 썸네일 (메타데이터) 공유 설명
  };

  // images의 File 객체들을 위해 imageId -> fileId 매핑 생성
  // (중복 이미지의 경우 imageId를 기반으로 찾음)
  const imageIdToFileId = new Map<string, string>();
  images.forEach(task => {
    if (task.file instanceof File) {
      // 1차: uploadImages에 있는 같은 File을 찾기
      const uploadedFile = uploadImagesByImageId.get(task.id);
      if (uploadedFile && fileToId.has(uploadedFile)) {
        imageIdToFileId.set(task.id, fileToId.get(uploadedFile)!);
      } else if (fileToId.has(task.file)) {
        // 2차: fileToId에 직접 있는지 확인
        imageIdToFileId.set(task.id, fileToId.get(task.file)!);
      } else if ((task.file as any).driveFileId) {
        // 3차: 기존 driveFileId 속성 사용
        imageIdToFileId.set(task.id, (task.file as any).driveFileId);
      } else {
        console.warn(
          `File not uploaded and no driveFileId for image ${task.id}: ${task.file.name}`
        );
      }
    }
  });

  // 에디터 상태 안에 남아 있는 File 객체를 Drive fileId로 치환한다.
  // 문제: 중복 이미지의 경우 File 객체 참조가 다를 수 있으므로,
  // replaceFiles에서는 fileToId에 없는 File도 발생 가능
  // 해결: 발생하면 driveFileId 속성을 확인하고, 없으면 경고만 출력하고 진행
  const replaceFiles = (obj: unknown): unknown => {
    if (obj instanceof File) {
      const fileId = fileToId.get(obj) ?? (obj as any).driveFileId;
      if (!fileId) {
        console.warn('File not uploaded and no driveFileId found:', obj.name);
        // 에러 대신 더 이상 진행하지 않음 (다시 시도할 기회 없음)
        // 대신 imageId 기반 매핑에서 찾을 수 있도록 위에서 처리
        throw new Error(`not Found Image FileId: ${obj.name}`);
      }
      return fileId;
    }
    if (Array.isArray(obj)) {
      return obj.map(replaceFiles);
    }
    if (obj !== null && typeof obj === 'object') {
      const newObj: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(obj)) {
        newObj[key] = replaceFiles(value);
      }
      return newObj;
    }
    return obj;
  };
  const replacedShareUrl = replaceFiles(normalizedShareUrl) as ShareUrlState;

  // block props 내부의 File도 같은 기준으로 치환해 data.json에 직렬화 가능한 값만 남긴다.
  const newData = withoutLegacyInvitationSettingsBlocks(data).map(item => ({
    ...item,
    props: replaceFiles(item.props) as typeof item.props,
  }));

  const isUserBgmSelected = bgmData.selectedBgmId === 'user-bgm';

  const finalBgm: BgmData = {
    ...bgmData,
    userBgmFileId: isUserBgmSelected
      ? (audioFileId ?? bgmData.userBgmFileId ?? null)
      : null,
  };

  let thumbnailFileId: string | undefined = undefined;
  let thumbnailSaveFailed = false;
  let thumbnailSaveError: unknown;

  // 초대장 썸네일 데이터 먼저 저장하여 URL(fileId) 확보
  if (invitationThumbnail && invitationThumbnail.dataUrl) {
    diagnostics.currentStage = 'save_thumbnail';
    try {
      thumbnailFileId = await saveThumbnail(
        prep.invitationFolderId,
        invitationThumbnail,
        params.checkExistingThumbnail
      );
    } catch (error) {
      thumbnailSaveFailed = true;
      thumbnailSaveError = error;
      console.error('초대장 썸네일 데이터 저장 실패:', error);
    }
  }

  const finalMainPoster: MainPosterData = {
    ...mainPoster,
    thumbnailFileId: thumbnailFileId ?? mainPoster.thumbnailFileId,
  };
  // 게스트 페이지가 첫 렌더에 필요한 폰트/이미지 후보를 빠르게 알 수 있도록 저장 payload에 힌트를 함께 넣는다.
  const renderHints = createGuestRenderHints({
    bulkData,
    blocks: newData,
    shareUrl: replacedShareUrl,
    mainPoster: finalMainPoster,
  });

  const payload: InvitationPayload = {
    bulkData: {
      ...bulkData,
      invitationEffects: normalizeInvitationEffects(
        bulkData.invitationEffects,
        data
      ),
    },
    blocks: newData,
    shareUrl: replacedShareUrl,
    bgm: finalBgm,
    mainPoster: finalMainPoster,
    invitationImage: replaceFiles(images) as typeof images,
    renderHints,
  };

  const dataFile = new File([JSON.stringify(payload)], 'data.json', {
    type: 'application/json',
  });

  diagnostics.currentStage = 'save_data_json';
  // data.json PATCH가 저장 완료의 핵심 단계다. 실패하면 401/5xx에 한해 1회 재시도한다.
  const dataFirstAttempt: BatchResult = await (async () => {
    try {
      const result = await updateFileToDrive(
        dataFile,
        prep.dataJsonFileId,
        token.currentToken
      );
      return {
        ok: [{ file: dataFile, ...result } satisfies UploadOk],
        fail: [],
      };
    } catch (error) {
      return { ok: [], fail: [{ file: dataFile, error }] };
    }
  })();

  const dataRetryAttempt = await retryPatchFailedOnce({
    failures: dataFirstAttempt.fail,
    fileId: prep.dataJsonFileId,
    accessToken: token.currentToken,
    refreshAccessToken: token.refreshAccessToken,
  });

  if (dataRetryAttempt.refreshedToken) {
    token.currentToken = dataRetryAttempt.usedAccessToken;
  }

  const dataStep: StepResult = {
    final: {
      ok: [...dataFirstAttempt.ok, ...dataRetryAttempt.ok],
      fail: dataRetryAttempt.fail,
    },
    usedAccessToken: token.currentToken,
  };

  // 공유 데이터 저장 실패는 기존 정책대로 전체 저장 실패로 보지 않는다.
  let metaSaveFailed = false;
  let metaSaveError: unknown;

  try {
    diagnostics.currentStage = 'save_share_meta';
    const primaryImage =
      replacedShareUrl.images?.[0] ?? replacedShareUrl.urlImage?.[0];

    const imageFileId =
      typeof primaryImage === 'string'
        ? primaryImage.trim() || undefined
        : primaryImage instanceof File
          ? fileToId.get(primaryImage)
          : undefined;

    const placeBlock = data.find(
      (item): item is EditorBlock<'place'> => item.component === 'place'
    );
    const hasValidLocation = Boolean(
      placeBlock &&
      typeof placeBlock.props.lat === 'number' &&
      typeof placeBlock.props.lng === 'number'
    );
    const showLocationButton =
      hasValidLocation && normalizedShareUrl.showLocationButton;

    const shareRes = await fetchWithDriveNetworkError('/api/drive/shareUrl', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invitationFolderId: prep.invitationFolderId,
        dataJsonFileId: prep.dataJsonFileId,
        shareData: {
          title: resolveInvitationShareTitles(normalizedShareUrl).kakaoTitle,
          titleInput: normalizedShareUrl.title,
          description: normalizedShareUrl.description,
          imageFileId,
          showLocationButton,
          invitationUrl,
          locationInfo: showLocationButton
            ? normalizedShareUrl.locationInfo
            : undefined,
        },
      }),
    });
    if (!shareRes.ok) {
      throw new Error(`shareUrl save failed: ${shareRes.status}`);
    }
    const sharePayload = (await shareRes
      .json()
      .catch(() => null)) as ShareUrlSaveResponsePayload | null;

    // 서버가 짧은 URL을 발급한 경우 저장 결과와 대시보드 handoff에도 같은 URL을 사용한다.
    finalGuestUrl = toClientGuestUrl(
      sharePayload?.guestUrl ??
        sharePayload?.data?.invitationUrl ??
        finalGuestUrl
    );
  } catch (error) {
    metaSaveFailed = true;
    metaSaveError = error;
    console.error('Share data save failed:', error);
  }

  return {
    dataStep,
    thumbnailSaveFailed,
    thumbnailSaveError,
    metaSaveFailed,
    metaSaveError,
    thumbnailFileId: finalMainPoster.thumbnailFileId,
    guestUrl: finalGuestUrl,
  };
}

async function getFreshPreparedAccessToken(
  prepared: PreparedInvitationSave
): Promise<PreparedInvitationSave> {
  const r = await fetchWithDriveNetworkError('/api/drive/getToken', {
    method: 'POST',
  });
  if (r.status === 401) throw new InvitationSaveAuthRequiredError();
  if (!r.ok) throw new Error(`refresh-token failed: ${r.status}`);
  const j = await r.json();

  return (
    updatePreparedAccessToken({
      invitationUuid: prepared.invitationUuid,
      accessToken: j.accessToken as string,
      expiresAt: j.expiresAt as string | number,
    }) ?? {
      ...prepared,
      accessToken: j.accessToken as string,
      expiresAt: normalizeExpiresAt(j.expiresAt as string | number),
    }
  );
}

async function prepareFallback(invitationUuid: string) {
  invalidatePreparedInvitation(invitationUuid);
  return runPrepareOnce({
    invitationUuid,
    run: () => requestPrepare(invitationUuid),
  });
}

async function requestInitialPublicVisibility(
  invitationFolderId: string
): Promise<{ visibility: InitialVisibilityResult; error?: unknown }> {
  try {
    const res = await fetchWithDriveNetworkError(
      '/api/drive/invitationVisibility',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationFolderId,
          visible: true,
          preserveAudienceScope: true,
        }),
      }
    );
    const payload = (await res
      .json()
      .catch(() => ({}))) as VisibilityResponsePayload;

    if (!res.ok || payload.ok === false) {
      return {
        visibility: {
          attempted: true,
          ok: false,
          published: false,
          ready: false,
          error: payload.error ?? `visibility_publish_failed:${res.status}`,
          status: payload.status ?? res.status,
        },
      };
    }

    return {
      visibility: {
        attempted: true,
        ok: true,
        published: payload.published ?? true,
        ready: payload.ready,
        status: payload.status ?? res.status,
      },
    };
  } catch (error) {
    return {
      visibility: {
        attempted: true,
        ok: false,
        published: false,
        ready: false,
        error: error instanceof Error ? error.message : String(error),
      },
      error,
    };
  }
}

// saveInvitationFlow: 저장 버튼에서 호출되는 최상위 오케스트레이션 함수다.
// prepare -> upload -> commit 순서로 실행하고, 기존 UI가 기대하는 결과 형태를 그대로 반환한다.
async function runSaveInvitationFlow(
  params: SaveInvitationFlowParams,
  diagnostics: SaveDiagnostics
): Promise<SaveInvitationFlowResult> {
  const { images, invitationUuid } = params;
  const audio =
    params.bgmData.selectedBgmId === 'user-bgm' ? params.audio : null;

  let usedPrepareFallback = false;

  params.onProgress?.('preparing');
  diagnostics.currentStage = 'prepare';
  let prep = await prepare(invitationUuid);
  let token = createTokenState(prep);
  let uploadResult = await upload({
    prep,
    images: params.uploadImages ?? images,
    audio,
    token,
    diagnostics,
    onProgress: params.onProgress,
  });
  // 폴더 오류로 파일 ID를 받지 못했다면 초대장 데이터를 만들기 전에 재전송한다.
  let commitResult: CommitResult | undefined;
  if (
    !shouldPrepareFallback(uploadResult.imagesStep.final.fail) &&
    !shouldPrepareFallback(uploadResult.audioStep.final.fail)
  ) {
    commitResult = await commit({
      ...params,
      prep,
      checkExistingThumbnail: Boolean(invitationUuid),
      token,
      uploadResult,
      diagnostics,
    });
  }

  if (!commitResult || shouldPrepareFallback(commitResult.dataStep.final.fail)) {
    usedPrepareFallback = true;
    params.onProgress?.('preparing');
    diagnostics.currentStage = 'prepare';
    const previousImageFolderId = prep.imageFolderId;
    prep = await prepareFallback(prep.invitationUuid);
    token = createTokenState(prep);
    uploadResult = await upload({
      prep,
      retryingPhotos: true,
      previousImagesInFolder:
        prep.imageFolderId === previousImageFolderId
          ? uploadResult.imagesStep.final
          : undefined,
      images: params.uploadImages ?? images,
      audio,
      token,
      diagnostics,
      onProgress: params.onProgress,
    });
    commitResult = await commit({
      ...params,
      prep,
      checkExistingThumbnail: true,
      token,
      uploadResult,
      diagnostics,
    });
  }

  const saveFailedBeforeVisibility =
    uploadResult.imagesStep.final.fail.length +
    uploadResult.audioStep.final.fail.length +
    commitResult.dataStep.final.fail.length +
    (commitResult.thumbnailSaveFailed ? 1 : 0) +
    (commitResult.metaSaveFailed ? 1 : 0);
  diagnostics.currentStage = 'publish_visibility';
  const visibilityOutcome =
    saveFailedBeforeVisibility === 0 && !params.preserveVisibility
      ? await requestInitialPublicVisibility(prep.invitationFolderId)
      : {
          visibility: {
            attempted: false,
            ok: false,
            published: false,
            ready: false,
          },
        };
  const { visibility } = visibilityOutcome;

  setPreparedInvitation({
    ...prep,
    accessToken: token.currentToken,
    expiresAt: token.currentExpiresAt,
  });

  // 저장 필수 단계 또는 초기 공개 권한 처리 실패가 있으면 success=false다.
  const totalFailed =
    saveFailedBeforeVisibility +
    (visibility.attempted && !visibility.ok ? 1 : 0);

  const result: SaveInvitationFlowResult = {
    success: totalFailed === 0,
    invitationUuid: prep.invitationUuid,
    audienceSlug: prep.audienceSlug,
    guestUrl: commitResult.guestUrl,
    results: {
      images: uploadResult.imagesStep.final,
      audio: uploadResult.audioStep.final,
      data: commitResult.dataStep.final,
    },
    files: {
      dataJsonFileId: prep.dataJsonFileId,
      thumbnailFileId: commitResult.thumbnailFileId,
    },
    folders: {
      workspaceFolderId: prep.workspaceFolderId,
      invitationFolderId: prep.invitationFolderId,
      imageFolderId: prep.imageFolderId,
      audioFolderId: prep.audioFolderId,
    },
    debug: {
      refreshedToken: token.refreshedToken,
      usedAccessToken: token.currentToken,
    },
    visibility,
  };

  if (!result.success) {
    const failedStages: SaveFailureStage[] = [];
    const firstFailure =
      uploadResult.imagesStep.final.fail[0]?.error ??
      uploadResult.audioStep.final.fail[0]?.error ??
      commitResult.dataStep.final.fail[0]?.error ??
      commitResult.thumbnailSaveError ??
      commitResult.metaSaveError ??
      visibilityOutcome.error ??
      visibility.error;

    if (uploadResult.imagesStep.final.fail.length) {
      failedStages.push('upload_images');
    }
    if (uploadResult.audioStep.final.fail.length) {
      failedStages.push('upload_audio');
    }
    if (commitResult.dataStep.final.fail.length) {
      failedStages.push('save_data_json');
    }
    if (commitResult.thumbnailSaveFailed) {
      failedStages.push('save_thumbnail');
    }
    if (commitResult.metaSaveFailed) {
      failedStages.push('save_share_meta');
    }
    if (visibility.attempted && !visibility.ok) {
      failedStages.push('publish_visibility');
    }

    // 네트워크가 끊겨 실패한 경우와 그 밖의 저장 오류를 구분해 둔다.
    const failureKind: SaveFailureInfo['kind'] = isDriveNetworkError(
      firstFailure
    )
      ? 'network'
      : 'unknown';

    captureSaveFailure({
      error: firstFailure,
      failedStages,
      failureKind,
      imageFailureCount: uploadResult.imagesStep.final.fail.length,
      audioFailureCount: uploadResult.audioStep.final.fail.length,
      dataFailureCount: commitResult.dataStep.final.fail.length,
      tokenRefreshed: token.refreshedToken,
      usedPrepareFallback,
      visibilityStatus: visibility.status,
    });

    result.failure = {
      kind: failureKind,
      stage: failedStages[0] ?? diagnostics.currentStage,
      message:
        failureKind === 'network'
          ? DRIVE_NETWORK_USER_MESSAGE
          : SAVE_FAILURE_FALLBACK_MESSAGE,
    };

    if (failureKind === 'network') {
      // 오프라인/일시 차단으로 저장하지 못한 경우는 사용자가 바로 다시 시도할 수 있도록
      // 원인을 남기고, 무해한 실패임을 콘솔에도 남긴다.
      console.warn(
        '[saveInvitationFlow] 네트워크 문제로 저장하지 못했습니다.',
        firstFailure
      );
    }
  }

  return result;
}

export async function saveInvitationFlow(
  params: SaveInvitationFlowParams
): Promise<SaveInvitationFlowResult> {
  const diagnostics: SaveDiagnostics = { currentStage: 'prepare' };

  try {
    return await runSaveInvitationFlow(params, diagnostics);
  } catch (error) {
    // fetch 직접 호출 경계에서 DriveNetworkError로 정규화된 오류만 네트워크 장애로 분류한다.
    const networkFailure = isDriveNetworkError(error);

    captureSaveFailure({
      error,
      failedStages: [diagnostics.currentStage],
      failureKind: networkFailure ? 'network' : 'unknown',
    });

    // 어떤 단계에서든 401로 끝나면 로그인 안내로 이어진다.
    if (!isInvitationSaveAuthRequiredError(error) && getHttpStatus(error) === 401) {
      throw new InvitationSaveAuthRequiredError();
    }

    // 내부용 메시지가 붙은 DriveNetworkError는 사용자 안내 문구로 통일해 올린다.
    if (networkFailure && error.message !== DRIVE_NETWORK_USER_MESSAGE) {
      throw new DriveNetworkError(DRIVE_NETWORK_USER_MESSAGE, {
        cause: error,
      });
    }

    throw error;
  }
}
