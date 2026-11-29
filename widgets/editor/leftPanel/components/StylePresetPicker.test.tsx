import { fireEvent, render, screen } from '@testing-library/react';

import { STYLE_PRESETS, getStylePreset } from '@/shared/data/stylePresets';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { StylePresetPicker } from './StylePresetPicker';

jest.mock('@/shared/fonts/fontLoader', () => ({
  hasCustomFontFace: () => false,
  loadCustomFont: jest.fn().mockResolvedValue(undefined),
  loadFontPreview: jest.fn(),
}));

describe('분위기 프리셋 선택', () => {
  beforeEach(() => useEditorStore.getState().reset());

  it('프리셋 6종을 안내 문구와 함께 보여준다', () => {
    render(<StylePresetPicker />);

    const group = screen.getByRole('group', { name: '분위기 프리셋' });
    expect(
      screen.getByText('글꼴·글자색·배경·카드 스타일이 함께 바뀌어요.')
    ).toBeInTheDocument();
    expect(group).toBeInTheDocument();

    STYLE_PRESETS.forEach(preset => {
      expect(
        screen.getByRole('button', {
          name: `${preset.label} 분위기 적용`,
        })
      ).toBeInTheDocument();
    });
    expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(
      STYLE_PRESETS.length
    );
  });

  it('프리셋을 누르면 제목·본문·배경·질감·카드 스타일이 한 번에 바뀐다', () => {
    render(<StylePresetPicker />);
    const midnight = getStylePreset('midnight')!;

    fireEvent.click(
      screen.getByRole('button', { name: '미드나잇 분위기 적용' })
    );

    const state = useEditorStore.getState();
    expect(state.backgroundColor).toBe(midnight.backgroundColor);
    expect(state.titleData.font).toBe(midnight.titleData.font);
    expect(state.titleData.color).toBe(midnight.titleData.color);
    expect(state.bodyData.font).toBe(midnight.bodyData.font);
    expect(state.backgroundTexture).toEqual(midnight.backgroundTexture);
    expect(state.sectionStyle).toBe(midnight.sectionStyle);
    expect(
      screen.getByRole('button', { name: '미드나잇 분위기 적용' })
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('적용한 프리셋을 눌린 상태로 표시하고 안내를 읽어 준다', () => {
    render(<StylePresetPicker />);

    fireEvent.click(
      screen.getByRole('button', { name: '로즈 가든 분위기 적용' })
    );

    expect(
      screen.getByRole('button', { name: '로즈 가든 분위기 적용' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(
      '로즈 가든 분위기를 적용했어요.'
    );
  });

  it('되돌리기를 누르면 적용 전 스타일로 돌아간다', () => {
    const before = useEditorStore.getState();
    const originalTitle = before.titleData;
    const originalBody = before.bodyData;
    const originalColor = before.backgroundColor;

    render(<StylePresetPicker />);
    fireEvent.click(
      screen.getByRole('button', { name: '포레스트 분위기 적용' })
    );

    fireEvent.click(screen.getByRole('button', { name: '되돌리기' }));

    const state = useEditorStore.getState();
    expect(state.titleData).toEqual(originalTitle);
    expect(state.bodyData).toEqual(originalBody);
    expect(state.backgroundColor).toBe(originalColor);
    expect(
      screen.queryByRole('button', { name: '되돌리기' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      '적용하기 전 스타일로 되돌렸어요.'
    );
  });

  it('직접 스타일을 바꾸면 프리셋 눌림 표시가 풀린다', () => {
    render(<StylePresetPicker />);
    fireEvent.click(
      screen.getByRole('button', { name: '모던 화이트 분위기 적용' })
    );

    expect(
      screen.getByRole('button', { name: '모던 화이트 분위기 적용' })
    ).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(
      screen.getByRole('button', { name: '로즈 가든 분위기 적용' })
    );

    expect(
      screen.getByRole('button', { name: '모던 화이트 분위기 적용' })
    ).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByRole('button', { name: '로즈 가든 분위기 적용' })
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
