'use client';

import { createEditorDynamic } from '@/components/molecules/editor-error-boundary/createEditorDynamic';
import { useCompactEditorViewport } from '@/features/editor/CompactEditorContext';

const EditorSaveStatus = createEditorDynamic(
  () => import('./EditorSaveStatus'),
  {
    label: '저장 상태',
    title: '저장 상태를 불러오지 못했어요.',
    loading: null,
    // 헤더 높이를 유지하기 위해 오류 안내 상자 대신 작은 다시 시도 버튼만 보여 준다.
    fallback: retry => (
      <button
        type="button"
        onClick={retry}
        className="h-full cursor-pointer px-2 text-xs font-medium text-text-secondary underline underline-offset-2"
      >
        저장 상태 다시 불러오기
      </button>
    ),
  }
);

/**
 * 편집기 저장 상태 표시는 편집기 스토어(블록 레지스트리 포함)를 읽는다.
 * 셸(레이아웃) 청크가 편집기 무거운 모듈을 미리 끌어오지 않도록
 * 상태 표시만 따로 지연 로딩한다. 청크가 실패해도 헤더와 편집기는 그대로 남는다.
 */
export default function EditorSaveStatusLazy() {
  const compact = useCompactEditorViewport();
  return compact === false ? <EditorSaveStatus /> : null;
}
