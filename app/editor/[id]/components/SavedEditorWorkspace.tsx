'use client';

import { EditorBgmPlayerProvider } from '@/components/organisms/bgm/context/EditorBgmPlayerContext';
import EditorStage from '@/widgets/editor/EditorStage';
import { FabricProvider } from '@/widgets/mainPoster/context/FabricContext';

import type { RefObject } from 'react';

/**
 * 저장된 초대장 편집 화면의 본체. 데이터 준비가 끝난 뒤에만 내려받아
 * 라우트 진입 청크에서 편집기 무거운 모듈을 분리한다.
 */
function SavedEditorWorkspace({
  initialPoster,
  audienceName,
  toolbarRef,
}: {
  initialPoster: string;
  audienceName?: string;
  toolbarRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <FabricProvider initialData={initialPoster}>
      <EditorBgmPlayerProvider>
        <EditorStage toolbarRef={toolbarRef} audienceName={audienceName} />
      </EditorBgmPlayerProvider>
    </FabricProvider>
  );
}

export default SavedEditorWorkspace;
