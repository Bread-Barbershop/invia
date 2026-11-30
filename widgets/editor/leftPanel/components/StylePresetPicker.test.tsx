import { fireEvent, render, screen, within } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { StylePresetPicker } from './StylePresetPicker';

jest.mock('@/shared/fonts/fontLoader', () => ({
  hasCustomFontFace: () => false,
  loadCustomFont: jest.fn(),
}));

describe('분위기 프리셋 선택', () => {
  beforeEach(() => useEditorStore.getState().reset());

  it('없음과 여덟 분위기를 세 열에 표시한다', () => {
    render(<StylePresetPicker />);
    const group = screen.getByRole('group', { name: '분위기 프리셋' });
    expect(within(group).getAllByRole('button')).toHaveLength(9);
    expect(
      within(group).getByRole('button', { name: '프리셋 없음' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(group).getByRole('button', { name: '오션 블루 분위기 적용' })
    ).toBeInTheDocument();
    expect(
      within(group).getByRole('button', { name: '딥 플럼 분위기 적용' })
    ).toBeInTheDocument();
  });

  it('전환하거나 없음을 선택해도 이후 편집한 블록과 원본 스타일을 보존한다', () => {
    const original = useEditorStore.getState();
    render(<StylePresetPicker />);
    fireEvent.click(
      screen.getByRole('button', { name: '미드나잇 분위기 적용' })
    );
    const editedBlock = [
      { id: 'new', component: 'picture', props: { photo: 'kept' } },
    ];
    useEditorStore.setState({ block: editedBlock as never });
    fireEvent.click(
      screen.getByRole('button', { name: '로즈 가든 분위기 적용' })
    );
    fireEvent.click(screen.getByRole('button', { name: '프리셋 없음' }));
    const state = useEditorStore.getState();
    expect(state.stylePresetId).toBeUndefined();
    expect(state.block).toEqual(editedBlock);
    expect(state.titleData).toEqual(original.titleData);
    expect(state.bodyData).toEqual(original.bodyData);
    expect(state.backgroundColor).toBe(original.backgroundColor);
  });
});
