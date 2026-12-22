'use client';

import type { EditorDraftKey } from '@/features/editor/draft/editorDraft';
import { FabricProvider } from '@/widgets/mainPoster/context/FabricContext';

import EditorEntryAnalytics from './EditorEntryAnalytics';
import MainContentsArea from './MainContentsArea';

import type { SavedData } from '../[id]/types/savedata';

/**
 * 편집기 본체(패널·미리보기·포스터 캔버스)를 한 덩어리로 묶어
 * 라우트 진입 시점에 지연 로딩한다. 진입 화면은 먼저 그리고,
 * 무거운 편집 도구 청크는 초대장 데이터가 준비된 뒤에 내려받는다.
 *
 * `editor_entry` 계측도 이 안에서만 실행해, 청크를 내려받는 동안이나
 * 청크 로딩에 실패한 화면은 편집기가 열린 것으로 세지 않는다.
 */
function EditorWorkspace({
  savedData,
  draftKey,
  hasTemplate,
}: {
  savedData: SavedData | null;
  draftKey: EditorDraftKey;
  hasTemplate: boolean;
}) {
  return (
    <FabricProvider initialData={savedData?.mainPoster}>
      <EditorEntryAnalytics hasTemplate={hasTemplate} />
      <MainContentsArea savedData={savedData} draftKey={draftKey} />
    </FabricProvider>
  );
}

export default EditorWorkspace;
