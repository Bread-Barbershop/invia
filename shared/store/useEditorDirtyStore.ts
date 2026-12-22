import { create } from 'zustand';

type EditorDirtyState = {
  isDirty: boolean;
  setIsDirty: (isDirty: boolean) => void;
};

/**
 * 편집기 밖(헤더·메뉴)에서도 저장되지 않은 변경 여부만 가볍게 읽기 위한 스토어.
 * 편집기 스토어(useEditorStore) 전체를 셸 청크로 끌어오지 않도록 분리했다.
 * useEditorStore가 변경될 때마다 이 값을 맞춰 준다.
 */
export const useEditorDirtyStore = create<EditorDirtyState>(set => ({
  isDirty: false,
  setIsDirty: isDirty => set({ isDirty }),
}));
