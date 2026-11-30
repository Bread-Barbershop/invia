import { render, screen } from '@testing-library/react';

import { MiddlePreviewWrapper } from '@/components/organisms/wrapper/MiddlePreviewWrapper';
import { getStylePreset } from '@/shared/data/stylePresets';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { resolvePresetText } from '@/shared/utils/effectiveStylePreset';
import { InvitationStyleProvider } from './InvitationStyleContext';
import { useBodyFontInfo } from './useBodyFontInfo';
import { useTitleFontInfo } from './useTitleFontInfo';

function Styles({ name }: { name: string }) {
  const title = useTitleFontInfo();
  const body = useBodyFontInfo();
  return (
    <output aria-label={name}>
      {title.mainStyle.color}/{body.color}
    </output>
  );
}

describe('하객 스타일 범위', () => {
  beforeEach(() => useEditorStore.getState().reset());
  it('하객 스타일과 편집기 스타일을 분리하고 편집 상태를 변경하지 않는다', () => {
    const editor = useEditorStore.getState();
    editor.setStylePresetId('ocean');
    const before = useEditorStore.getState();
    const plum = resolvePresetText(getStylePreset('plum')!);
    render(
      <>
        <Styles name="편집기" />
        <InvitationStyleProvider {...plum}>
          <Styles name="하객" />
        </InvitationStyleProvider>
      </>
    );
    expect(screen.getByLabelText('편집기')).toHaveTextContent(
      '#24465E/#304D5C'
    );
    expect(screen.getByLabelText('하객')).toHaveTextContent('#FFF4FA/#F4E8F1');
    expect(useEditorStore.getState()).toBe(before);
  });

  it('본문 크기를 맞추는 블록은 하객 문서의 글자 크기를 따른다', () => {
    const preset = resolvePresetText(getStylePreset('plum')!);
    const { container } = render(
      <InvitationStyleProvider
        {...preset}
        bodyData={{ ...preset.bodyData, fontSize: '19px' }}
      >
        <MiddlePreviewWrapper className="" noTitle matchBodyFontSize>
          내용
        </MiddlePreviewWrapper>
      </InvitationStyleProvider>
    );
    expect(container.querySelector('[style]')).toHaveStyle('--text-sm: 19px');
  });
});
