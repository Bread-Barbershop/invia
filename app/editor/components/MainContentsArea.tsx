'use client';

import { useEffect, useRef, useState } from 'react';

import {
  EditorErrorBoundary,
  EditorErrorNotice,
} from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { ScreenTransitionLoader } from '@/components/molecules/screen-transition-loader';
import { EditorBgmPlayerProvider } from '@/components/organisms/bgm/context/EditorBgmPlayerContext';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import type { EditorDraftKey } from '@/features/editor/draft/editorDraft';
import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';
import { usePreventBack } from '@/shared/hooks/usePreventBack';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';
import LeftPanel from '@/widgets/editor/leftPanel/LeftPanel';
import MenuPanel from '@/widgets/editor/menuPanel/OrderPanel';
import Preview from '@/widgets/editor/preview/Preview';
import RightPanel from '@/widgets/editor/rightPanel/RightPanel';

import { useInitData } from '../[id]/hooks/useInitData';
import { useEditorDirtyTracker } from '../hooks/useEditorDirtyTracker';

import type { SavedData } from '../[id]/types/savedata';

function MainContentsArea({
  savedData,
  draftKey,
}: {
  savedData?: SavedData | null;
  draftKey: EditorDraftKey;
}) {
  usePreventBack();
  const toolbarRef = useRef<HTMLDivElement>(null);
  // 템플릿·샘플·복원 초안은 스토어 초기화가 끝나기 전에는 편집기 패널을
  // 마운트하지 않는다. 초기화 도중의 편집·저장으로 데이터가 어긋나는 것을 막는다.
  const [isStoreReady, setIsStoreReady] = useState(!savedData);
  const [isDirtyTrackerEnabled, setIsDirtyTrackerEnabled] = useState(!savedData);
  const [initError, setInitError] = useState(false);
  const [initAttempt, setInitAttempt] = useState(0);
  const reset = useEditorStore(state => state.reset);
  const resetBgm = useBgmStore(state => state.reset);
  const showEntryCalloutsFor = useEditorCalloutStore(
    state => state.showEntryCalloutsFor
  );
  const hideAllCallouts = useEditorCalloutStore(state => state.hideAllCallouts);
  const { initEditStore, initBgmStore, initBulkData } = useInitData({
    savedData: savedData ?? null,
    uuid: '',
    invitationFolderId: '',
  });

  useEditorDirtyTracker(isDirtyTrackerEnabled);

  useEffect(() => {
    resetBgm();

    return () => {
      reset();
      resetBgm();
      hideAllCallouts();
    };
  }, [hideAllCallouts, reset, resetBgm]);

  useEffect(() => {
    if (!isStoreReady) return;
    if (window.innerWidth >= DESKTOP_CONTENT_MIN_WIDTH) {
      // 안내가 늘어난 만큼 진입 시에는 핵심 3곳만 잠깐 보여 주고,
      // 나머지는 ? 버튼의 단계별 투어에서 읽어 준다.
      showEntryCalloutsFor();
    }
  }, [isStoreReady, showEntryCalloutsFor]);

  useEffect(() => {
    if (!savedData) return;

    let cancelled = false;

    void (async () => {
      try {
        initBulkData();
        await initEditStore();
        if (cancelled) return;
        initBgmStore();
        setIsStoreReady(true);
        setIsDirtyTrackerEnabled(true);
      } catch (error) {
        console.error('[editor] 초기 데이터 준비 실패:', error);
        if (!cancelled) setInitError(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [savedData, initEditStore, initBgmStore, initBulkData, initAttempt]);

  if (!isStoreReady) {
    return initError ? (
      <div className="flex h-full w-full items-center justify-center">
        <EditorErrorNotice
          title="편집기를 준비하지 못했어요."
          description="초대장 데이터를 불러오지 못했어요. 다시 시도해 주세요."
          onRetry={() => setInitAttempt(attempt => attempt + 1)}
        />
      </div>
    ) : (
      <ScreenTransitionLoader label="에디터를 준비하는 중" />
    );
  }

  return (
    <EditorBgmPlayerProvider>
      <div className="min-w-[1340px] h-full flex justify-between items-center">
        <EditorErrorBoundary
          label="왼쪽 편집 패널"
          title="왼쪽 편집 패널을 불러오지 못했어요."
          className="ml-5 w-93.75 shrink-0"
        >
          <LeftPanel />
        </EditorErrorBoundary>
        <div className="flex gap-[clamp(20px,calc(20px+(32-20)*((100vw-1340px)/(1920-1340))),32px)] items-center">
          <div className="pl-[clamp(0px,calc(144*((100vw-1340px)/(1920-1340))),144px)]">
            <Preview toolbarRef={toolbarRef} />
          </div>
          <EditorErrorBoundary
            label="저장·공유 메뉴"
            title="저장·공유 메뉴를 불러오지 못했어요."
            className="w-28 shrink-0"
          >
            <MenuPanel toolbarRef={toolbarRef} draftKey={draftKey} />
          </EditorErrorBoundary>
        </div>

        <EditorErrorBoundary
          label="우측 설정 패널"
          title="우측 설정 패널을 불러오지 못했어요."
          className="mr-5 w-93.75 shrink-0"
        >
          <RightPanel />
        </EditorErrorBoundary>
      </div>
    </EditorBgmPlayerProvider>
  );
}

export default MainContentsArea;
