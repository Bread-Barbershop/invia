'use client';

import dynamic from 'next/dynamic';

const EditorSaveStatus = dynamic(() => import('./EditorSaveStatus'), {
  ssr: false,
  loading: () => null,
});

/**
 * 편집기 저장 상태 표시는 편집기 스토어(블록 레지스트리 포함)를 읽는다.
 * 셸(레이아웃) 청크가 편집기 무거운 모듈을 미리 끌어오지 않도록
 * 상태 표시만 따로 지연 로딩한다.
 */
export default function EditorSaveStatusLazy() {
  return <EditorSaveStatus />;
}
