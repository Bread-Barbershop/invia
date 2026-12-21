'use client';

import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { EditorDynamicLoading, EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import LoadingSpinner from '@/shared/assets/icons/loadingSpinner.svg';
import { usePreventBack } from '@/shared/hooks/usePreventBack';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { useEditorDirtyTracker } from '../../hooks/useEditorDirtyTracker';
import { useInitData } from '../hooks/useInitData';
import { useSavedData } from '../hooks/useSavedData';

interface Props {
  folderId: string;
  uuid: string;
}

const SavedEditorWorkspace = dynamic(() => import('./SavedEditorWorkspace'), {
  ssr: false,
  loading: loadingProps => (
    <EditorDynamicLoading
      {...loadingProps}
      label="편집기"
      loading={<EditorLoading />}
    />
  ),
});

function EditorUpdate({ folderId, uuid }: Props) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const { savedData, loading, error } = useSavedData(folderId, uuid);
  const { initEditStore, initBgmStore, initBulkData } = useInitData({
    savedData,
    uuid,
    invitationFolderId: folderId,
  });

  const [isStoreReady, setIsStoreReady] = useState(false);

  const reset = useEditorStore(state => state.reset);
  const resetBgm = useBgmStore(state => state.reset);

  useEffect(() => {
    return () => {
      reset();
      resetBgm();
    };
  }, [reset, resetBgm]);

  useEffect(() => {
    if (!savedData) return;

    const controller = new AbortController();
    void (async () => {
      initBulkData();
      await initEditStore(controller.signal);
      if (controller.signal.aborted) return;

      initBgmStore();
      setIsStoreReady(true);
    })();

    return () => controller.abort();
  }, [savedData, initEditStore, initBgmStore, initBulkData]);

  useEditorDirtyTracker(isStoreReady);
  usePreventBack();
  if (error) notFound();
  if (loading || !savedData || !isStoreReady) {
    return <EditorLoading />;
  }

  return (
    <EditorErrorBoundary
      label="편집기"
      title="편집기를 불러오지 못했어요."
      resetKey={`${folderId}:${uuid}`}
      className="min-h-[240px] w-full"
    >
      <SavedEditorWorkspace
        initialPoster={savedData.mainPoster}
        audienceName={savedData.audienceName}
        toolbarRef={toolbarRef}
      />
    </EditorErrorBoundary>
  );
}

function EditorLoading() {
  return (
    <div className="w-full h-full flex justify-center items-center bg-[#E7E9EB]">
      <div className="flex flex-col items-center gap-4 text-text-primary">
        <LoadingSpinner className="w-20 h-20 animate-spin" />
        <p className="text-sm">편집기를 준비하는 중...</p>
      </div>
    </div>
  );
}

export default EditorUpdate;
