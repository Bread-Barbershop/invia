import { create } from 'zustand';

export type StarterBlockSetInsertion = {
  /** 어떤 세트를 넣었는지. */
  setId: string;
  /** 안내 문구에 쓰는 세트 이름. */
  label: string;
  /** 방금 캔버스에 들어간 블록 id 목록. */
  blockIds: string[];
};

interface StarterBlockSetState {
  /** 마지막으로 스타터 세트를 넣은 기록. 되돌리기 안내에 쓴다. */
  lastInsertion: StarterBlockSetInsertion | null;
  rememberInsertion: (insertion: StarterBlockSetInsertion) => void;
  clearInsertion: () => void;
}

/**
 * 스타터 세트를 방금 넣었다는 사실을 잠시 기억해, 캔버스 아래 '실행 취소' 안내를 띄운다.
 * 편집기 상태(useEditorStore)와 분리해 두어, 블록 데이터에는 아무것도 남기지 않는다.
 */
export const useStarterBlockSetStore = create<StarterBlockSetState>(set => ({
  lastInsertion: null,
  rememberInsertion: insertion => set({ lastInsertion: insertion }),
  clearInsertion: () => set({ lastInsertion: null }),
}));
