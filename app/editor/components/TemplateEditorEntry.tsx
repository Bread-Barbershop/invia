'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';
import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { ScreenTransitionLoader } from '@/components/molecules/screen-transition-loader';
import {
  loadEditorDraft,
  type EditorDraftKey,
  type EditorDraftSnapshot,
} from '@/features/editor/draft/editorDraft';
import EditorDraftRecoveryDialog from '@/features/editor/draft/EditorDraftRecoveryDialog';
import DrivePermissionRequiredModal from '@/features/session/components/DrivePermissionRequiredModal';
import LoginModal from '@/features/session/components/LoginModal';
import PrivacyNoticeModal from '@/features/session/components/PrivacyNoticeModal';
import { useAuthGate } from '@/features/session/hooks/useAuthGate';
import homeBackgroundImage from '@/shared/assets/images/home/home-background.webp';
import { DEFAULT_BACKGROUND_TEXTURE } from '@/shared/data/backgroundTextures';
import { DEFAULT_INVITATION_SETTINGS } from '@/shared/data/defaultInvitationSettings';
import { createInvitationTemplate } from '@/shared/data/invitationTemplates';
import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';
import type { PersistedEditorBlock } from '@/shared/types/block';
import { createDefaultShareUrlState } from '@/shared/utils/shareUrlDefaults';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

import { toEditorDraftSavedData } from './draftSavedData';

import type { SavedData } from '../[id]/types/savedata';
import type { ReactNode } from 'react';

const EditorWorkspace = createEditorDynamic(() => import('./EditorWorkspace'), {
  label: '편집기',
  title: '편집기를 불러오지 못했어요.',
  loading: <ScreenTransitionLoader label="에디터를 준비하는 중" />,
});

export async function prepareTemplateEditorData(
  templateId: string
): Promise<SavedData> {
  const prepared = await createInvitationTemplate(templateId);
  // 표지 문구는 저장 전 검토에서 사용자가 선택한 경우에만 본문과 맞춘다.
  // 생성 시점 본문은 템플릿 기본값이라 여기서 맞추면 이후 사용자 입력과 다시 어긋난다.
  return {
    blocks: prepared.blocks as PersistedEditorBlock[],
    bulkData: {
      backgroundColor: prepared.backgroundColor,
      backgroundTexture: DEFAULT_BACKGROUND_TEXTURE,
      sectionStyle: prepared.sectionStyle,
      titleData: prepared.titleData,
      bodyData: prepared.bodyData,
      ...DEFAULT_INVITATION_SETTINGS,
      scrollAnimation: prepared.scrollAnimation,
      ...(prepared.invitationEffects && {
        invitationEffects: prepared.invitationEffects,
      }),
    },
    mainPoster: JSON.stringify(prepared.posterJson),
    bgm: { bgmInfo: prepared.bgm, bgmFile: null },
    shareUrl: createDefaultShareUrlState(),
    imageFolderId: '',
    audioFolderId: '',
    invitationImage: [],
  };
}

// 편집기 셸은 단색 배경이고 작은 화면에서는 본문 높이가 내용만큼만 잡힌다.
// 작성 전 안내 화면은 홈과 같은 배경을 깔고 남는 높이의 가운데에 놓는다.
function EntryScreen({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full px-5 py-6 min-[1340px]:min-h-[calc(100dvh-96px)]">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${homeBackgroundImage.src})` }}
      />
      {children}
    </div>
  );
}

export default function TemplateEditorEntry({
  templateId,
  initialIsLoggedIn,
}: {
  templateId: string;
  initialIsLoggedIn: boolean;
}) {
  const template = INVITATION_TEMPLATES.find(item => item.id === templateId);
  const draftKey: EditorDraftKey = `template:${templateId}`;
  const router = useRouter();
  const auth = useAuthGate({ initialIsLoggedIn, stayOnSessionExpiry: true });
  const [readyTemplateId, setReadyTemplateId] = useState<string | null>(null);
  const [isInitialAuthPending, setIsInitialAuthPending] =
    useState(initialIsLoggedIn);
  const [preparedData, setPreparedData] = useState<{
    templateId: string;
    data: SavedData;
  } | null>(null);
  const [templateLoadError, setTemplateLoadError] = useState<{
    templateId: string;
    attempt: number;
  } | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [pendingDraft, setPendingDraft] = useState<EditorDraftSnapshot | null>(
    null
  );
  const startedTemplateIdRef = useRef<string | null>(null);
  const savedData =
    preparedData?.templateId === templateId ? preparedData.data : null;
  const beginEditing = useCallback(() => {
    setReadyTemplateId(templateId);
    // Refresh server session props (including the header) while retaining this draft.
    router.refresh();
  }, [router, templateId]);

  useEffect(() => {
    let isCurrent = true;

    if (!template) return;

    async function loadInitialData() {
      const draft = await loadEditorDraft(draftKey);
      // 초안이 있으면 사용자가 고를 때까지 기다린다.
      if (draft) {
        if (isCurrent) setPendingDraft(draft);
        return null;
      }
      return prepareTemplateEditorData(templateId);
    }

    void loadInitialData().then(
      data => {
        if (isCurrent && data) setPreparedData({ templateId, data });
      },
      () => {
        if (isCurrent)
          setTemplateLoadError({ templateId, attempt: loadAttempt });
      }
    );

    return () => {
      isCurrent = false;
    };
  }, [draftKey, loadAttempt, template, templateId]);

  const startFreshTemplate = useCallback(async () => {
    setPendingDraft(null);
    try {
      const data = await prepareTemplateEditorData(templateId);
      setPreparedData({ templateId, data });
    } catch {
      setTemplateLoadError({ templateId, attempt: loadAttempt });
    }
  }, [loadAttempt, templateId]);

  const handleResumeDraft = useCallback(() => {
    if (!pendingDraft) return;

    setPreparedData({
      templateId,
      data: toEditorDraftSavedData(pendingDraft),
    });
    setPendingDraft(null);
  }, [pendingDraft, templateId]);

  useEffect(() => {
    if (!template || !savedData || startedTemplateIdRef.current === templateId)
      return;
    startedTemplateIdRef.current = templateId;
    // 좁은 화면에서는 선택한 디자인을 먼저 확인하고 로그인 버튼으로 인증을 시작한다.
    if (
      !initialIsLoggedIn &&
      !auth.isLoggedIn &&
      window.matchMedia?.('(max-width: 767px)').matches
    ) {
      return;
    }
    const authRun = auth.runAfterAuth(beginEditing);
    if (authRun) {
      void authRun.finally(() => setIsInitialAuthPending(false));
    }
  }, [auth, beginEditing, savedData, template, templateId, initialIsLoggedIn]);

  if (!template)
    return (
      <EntryScreen>
        <div className="m-auto rounded-3xl bg-white p-10 text-center shadow-xl ring-1 ring-black/5">
          <h1 className="text-xl font-semibold">이 템플릿을 찾을 수 없어요.</h1>
          <Link href="/" className="mt-5 inline-block underline">
            홈에서 다른 디자인 고르기
          </Link>
        </div>
      </EntryScreen>
    );

  if (
    templateLoadError?.templateId === templateId &&
    templateLoadError.attempt === loadAttempt
  )
    return (
      <EntryScreen>
        <section className="m-auto rounded-3xl bg-white p-10 text-center shadow-xl ring-1 ring-black/5">
          <h1 className="text-xl font-semibold">템플릿을 불러오지 못했어요.</h1>
          <p className="mt-3 text-sm text-text-secondary">
            잠시 후 다시 시도해 주세요.
          </p>
          <button
            type="button"
            onClick={() => setLoadAttempt(attempt => attempt + 1)}
            className="mt-6 rounded-full bg-bg-plain px-6 py-3 text-sm font-semibold text-white"
          >
            다시 불러오기
          </button>
        </section>
      </EntryScreen>
    );

  if (pendingDraft)
    return (
      <div className="flex h-full w-full items-center justify-center bg-bg-workspace">
        <EditorDraftRecoveryDialog
          draft={pendingDraft}
          draftKey={draftKey}
          isLoggedIn={auth.isLoggedIn}
          onResume={handleResumeDraft}
          onDraftChange={setPendingDraft}
          onDiscard={() => void startFreshTemplate()}
        />
      </div>
    );

  if (readyTemplateId === templateId && savedData)
    return (
      <div className="flex h-full w-full flex-col justify-center overflow-x-auto overflow-y-hidden bg-bg-workspace">
        <EditorErrorBoundary
          label="편집기"
          title="편집기를 불러오지 못했어요."
          resetKey={templateId}
          className="min-h-[240px] w-full"
        >
          <EditorWorkspace
            savedData={savedData}
            draftKey={draftKey}
            hasTemplate
          />
        </EditorErrorBoundary>
      </div>
    );

  const showTransitionLoader =
    !savedData || auth.isBusy || isInitialAuthPending;

  return (
    <>
      {showTransitionLoader ? (
        <ScreenTransitionLoader label="초대장을 준비하는 중" />
      ) : (
        <EntryScreen>
          <section
            className="m-auto flex w-full max-w-[760px] flex-col items-center gap-6 rounded-3xl bg-white px-6 py-8 text-center shadow-xl ring-1 ring-black/5 md:flex-row md:gap-16 md:px-14 md:py-12 md:text-left"
            aria-label="선택한 템플릿으로 제작하기"
          >
            <div className="aspect-[200/433] w-[min(42vw,16dvh)] md:w-[min(220px,26dvh)] shrink-0 overflow-hidden rounded-lg shadow-lg">
              <InvitationTemplatePoster template={template} sizes="220px" />
            </div>
            <div className="min-w-0 flex-1 break-keep">
              <p className="text-xs text-text-secondary">선택한 템플릿</p>
              <h1 className="mt-3 text-2xl md:text-3xl font-semibold text-text-plain">
                {template.name}
              </h1>
              <p className="mt-4 text-sm leading-6 text-text-secondary">
                로그인하면 이 디자인으로 바로 시작해요.
                <span className="block text-balance">
                  사진과 문구를 바꾸면 같은 디자인으로 완성할 수 있어요.
                </span>
              </p>
              <button
                type="button"
                disabled={auth.isBusy || auth.isLoginPending}
                onClick={() => auth.runAfterAuth(beginEditing)}
                className="max-md:mx-auto mt-7 flex h-12 w-full max-w-[320px] items-center justify-center rounded-full bg-bg-plain px-6 font-semibold text-white hover:bg-[#202020] disabled:opacity-50"
              >
                로그인하고 시작하기
              </button>
              <Link
                href="/gallery"
                className="mt-4 block text-xs text-text-secondary underline underline-offset-4"
              >
                다른 디자인 살펴보기
              </Link>
            </div>
          </section>
        </EntryScreen>
      )}
      <LoginModal
        open={auth.isLoginOpen}
        isLoading={auth.isLoginPending}
        onClose={auth.closeLogin}
        onGoogleLogin={auth.loginWithGoogle}
      />
      <PrivacyNoticeModal
        open={auth.isPrivacyNoticeOpen}
        onClose={auth.closePrivacyNotice}
        onConfirm={auth.confirmPrivacyNotice}
      />
      <DrivePermissionRequiredModal
        open={auth.isDrivePermissionRequiredOpen}
        isLoading={auth.isLoginPending}
        onClose={auth.closeDrivePermissionRequired}
        onRetry={auth.retryDrivePermission}
      />
    </>
  );
}
