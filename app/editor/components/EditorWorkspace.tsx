'use client';

import type { EditorDraftKey } from '@/features/editor/draft/editorDraft';
import { FabricProvider } from '@/widgets/mainPoster/context/FabricContext';

import MainContentsArea from './MainContentsArea';

import type { SavedData } from '../[id]/types/savedata';

/**
 * 편집기 본체(패널·미리보기·포스터 캔버스)를 한 덩어리로 묶어
 * 라우트 진입 시점에 지연 로딩한다. 진입 화면은 먼저 그리고,
 * 무거운 편집 도구 청크는 초대장 데이터가 준비된 뒤에 내려받는다.
 */
function EditorWorkspace({
  savedData,
  draftKey,
}: {
  savedData: SavedData | null;
  draftKey: EditorDraftKey;
}) {
  return (
    <FabricProvider initialData={savedData?.mainPoster}>
      <MainContentsArea savedData={savedData} draftKey={draftKey} />
    </FabricProvider>
  );
}

export default EditorWorkspace;
