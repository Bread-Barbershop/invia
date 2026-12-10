import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { BODY_BULK_DATA, TITLE_BULK_DATA } from '@/shared/data/sample/bulkData';
import { createPreviewSnapshot } from '@/features/invitation/preview/previewSnapshot';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';
import { INVITATION_OPENINGS } from '@/shared/utils/invitationOpenings';

import BodyEdit from './BodyEdit';
import BulkEdit from './BulkEdit';
import { InvitationReplayButton } from './InvitationReplayButton';
import TitleEdit from './TitleEdit';

jest.mock('@/shared/assets/icons/color.svg', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('@/shared/fonts/fontLoader', () => ({
  hasCustomFontFace: () => false,
  loadCustomFont: jest.fn().mockResolvedValue(undefined),
  preloadFontFamilyWeights: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@/components/molecules/text-editor/utils/tiptapJsonToHtml', () => {
  const actual = jest.requireActual<
    typeof import('@/components/molecules/text-editor/utils/tiptapJsonToHtml')
  >('@/components/molecules/text-editor/utils/tiptapJsonToHtml');

  return {
    ...actual,
    tiptapJsonToHtmlInBrowser: actual.tiptapJsonToHtmlUniversal,
  };
});

function expectFontPreviewBackground(backgroundColor: string) {
  for (const sample of ['제목입니다', '본문입니다']) {
    expect(screen.getByText(sample).closest('figure')).toHaveStyle({
      backgroundColor,
    });
  }
}

describe('일괄 편집 즉시 반영', () => {
  beforeEach(() => useEditorStore.getState().reset());

  it('프리셋을 해제하면 기본 스타일 편집을 다시 보여준다', () => {
    render(<BulkEdit />);
    fireEvent.click(
      screen.getByRole('button', { name: '오션 블루 분위기 적용' })
    );
    expect(
      screen.getByText(
        '기본 스타일을 직접 편집하려면 프리셋 없음을 선택해 주세요.'
      )
    ).toBeInTheDocument();
    expect(screen.queryByText('제목입니다')).not.toBeInTheDocument();
    expect(screen.getByText('초대장 연출')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '프리셋 없음' }));
    expect(screen.getByText('제목입니다')).toBeInTheDocument();
  });

  it('배경 편집 아래 초대장 연출을 키보드로 닫고 연출 설정을 다시 펼친다', async () => {
    const user = userEvent.setup();
    useEditorStore.getState().updateInvitationEffects({ confetti: true });
    render(<BulkEdit />);

    const backgroundHeading = screen.getByText('배경 편집');
    const effectsToggle = screen.getByRole('button', { name: '초대장 연출' });
    const effectsPanel = document.getElementById(
      effectsToggle.getAttribute('aria-controls')!
    );
    const category = screen.getByRole('combobox', { name: '오프닝 카테고리' });
    const opening = screen.getByRole('combobox', { name: '오프닝' });
    const ambient = screen.getByRole('combobox', { name: '배경 효과' });
    const scroll = screen.getByRole('combobox', { name: '스크롤 애니메이션' });

    expect(
      backgroundHeading.compareDocumentPosition(effectsToggle) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(opening).toBeVisible();
    expect(ambient).toBeVisible();
    expect(scroll).toBeVisible();
    expect(opening).toHaveTextContent(INVITATION_OPENINGS.direct.label);
    expect(
      screen.queryByRole('combobox', { name: '시그니처 조합' })
    ).not.toBeInTheDocument();
    expect(screen.queryByText('축하 효과')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '처음부터 보기' })
    ).not.toBeInTheDocument();

    expect(effectsToggle).toHaveAttribute('aria-expanded', 'true');
    expect(effectsPanel).toContainElement(category);
    expect(effectsPanel).toContainElement(opening);
    expect(effectsPanel).toContainElement(ambient);
    expect(effectsPanel).toContainElement(scroll);

    effectsToggle.focus();
    await user.keyboard(' ');
    expect(effectsToggle).toHaveAttribute('aria-expanded', 'false');
    expect(effectsPanel).toHaveAttribute('aria-hidden', 'true');
    expect(effectsPanel).toHaveAttribute('inert');
    expect(screen.queryByRole('combobox', { name: '오프닝' })).toBeNull();

    await user.keyboard('{Enter}');
    expect(effectsToggle).toHaveAttribute('aria-expanded', 'true');
    expect(effectsPanel).not.toHaveAttribute('inert');
    expect(screen.getByRole('combobox', { name: '오프닝' })).toBe(opening);
  });

  it('별도 블록을 추가하지 않고 오프닝을 하객 미리보기에 전달한다', () => {
    render(<BulkEdit />);
    fireEvent.click(screen.getByRole('combobox', { name: '오프닝' }));
    fireEvent.click(screen.getByRole('option', { name: '편지봉투 열기' }));

    const preview = createPreviewSnapshot('data:image/png;base64,test');
    expect(preview.snapshot.payload.bulkData.invitationEffects).toEqual({
      opening: 'envelope',
    });
    expect(preview.snapshot.payload.blocks).toHaveLength(0);
    preview.dispose();
  });

  it('리본 오프닝을 꾸미고 같은 설정으로 하객 미리보기를 시작한다', () => {
    render(
      <>
        <InvitationReplayButton />
        <BulkEdit />
      </>
    );
    const replayButton = screen.getByRole('button', { name: '처음부터 보기' });
    expect(replayButton).toBeDisabled();

    fireEvent.click(screen.getByRole('combobox', { name: '오프닝' }));
    fireEvent.click(screen.getByRole('option', { name: '리본 풀기' }));

    const ribbonColors = within(
      screen.getByRole('group', { name: '리본 색상' })
    );
    fireEvent.click(ribbonColors.getByRole('button', { name: '세이지' }));
    fireEvent.change(screen.getByRole('textbox', { name: '오프닝 문구' }), {
      target: { value: '함께 축하해 주세요' },
    });
    fireEvent.change(screen.getByRole('slider', { name: '오프닝 속도' }), {
      target: { value: '1.25' },
    });
    expect(replayButton).toBeEnabled();
    expect(replayButton).toHaveAttribute('data-replay-pending', 'true');
    fireEvent.click(replayButton);

    const preview = createPreviewSnapshot('data:image/png;base64,test');
    expect(preview.snapshot.payload.bulkData.invitationEffects).toEqual({
      opening: 'ribbon',
      openingColor: '#526b5e',
      openingMessage: '함께 축하해 주세요',
      openingSpeed: 1.25,
    });
    expect(useEditorStore.getState().invitationEffectsReplay).toBe(1);
    expect(replayButton).not.toHaveAttribute('data-replay-pending');
    preview.dispose();
  });

  it('종이 컨페티 배경 효과와 표시 범위를 미리보기에 전달한다', () => {
    render(<BulkEdit />);
    const effect = screen.getByRole('combobox', { name: '배경 효과' });
    expect(effect).toHaveTextContent('없음');
    expect(screen.queryByRole('combobox', { name: '표시 범위' })).toBeNull();

    fireEvent.click(effect);
    fireEvent.click(screen.getByRole('option', { name: '종이 컨페티' }));
    const scope = screen.getByRole('combobox', { name: '표시 범위' });
    expect(scope).toHaveTextContent('메인 포스터에만');
    fireEvent.click(scope);
    fireEvent.click(screen.getByRole('option', { name: '화면 전체에' }));

    const preview = createPreviewSnapshot('data:image/png;base64,test');
    expect(preview.snapshot.payload.bulkData.invitationEffects).toEqual({
      ambientEffect: 'confetti',
      ambientScope: 'screen',
    });
    preview.dispose();
  });

  it('저장된 기존 배경 효과 조합과 표시 범위를 표시한다', () => {
    const store = useEditorStore.getState();
    store.addBlock('wedding', 'visualEffects', 'old-confetti');
    store.updateBlock('old-confetti', { effect: 'confetti' });
    store.addBlock('wedding', 'visualEffects', 'old-petals');
    store.updateBlock('old-petals', { effect: 'petals' });
    store.updateInvitationEffects({ confetti: true, ambientEffect: 'blocks' });
    render(<BulkEdit />);
    const effect = screen.getByRole('combobox', { name: '배경 효과' });
    expect(effect).toHaveTextContent('기존 효과 조합');
    fireEvent.click(effect);
    expect(
      screen.getByRole('option', { name: '기존 효과 조합' })
    ).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByRole('combobox', { name: '표시 범위' })
    ).toHaveTextContent('화면 전체에');
  });

  it('배경색을 지정된 순서대로 표시하고 선택한 색상을 반영한다', () => {
    render(<BulkEdit />);

    const white = screen.getByRole('button', { name: '화이트' });
    const palette = within(white.parentElement!);
    const buttons = palette.getAllByRole('button');
    expect(buttons.map(button => button.textContent)).toEqual([
      '화이트',
      '아이보리',
      '로즈',
      '세이지',
      '라일락',
      '베이지',
      '피치',
      '버터',
      '블루',
      '네이비',
      '블랙',
      '직접 선택',
    ]);
    expect(white).toHaveAttribute('aria-pressed', 'true');

    const blue = palette.getByRole('button', { name: '블루' });
    fireEvent.click(blue);

    expect(blue).toHaveAttribute('aria-pressed', 'true');
    expect(white).toHaveAttribute('aria-pressed', 'false');
    expect(useEditorStore.getState().backgroundColor).toBe('#D7E3F4');

    for (const preset of buttons.slice(0, -1)) {
      fireEvent.click(preset);
      const swatch = preset.querySelector('span')!;
      expectFontPreviewBackground(swatch.style.backgroundColor);
    }
  });

  it('어두운 배경의 기본 글자색을 밝게 바꾸고 밝은 배경에서 원래 색을 복원한다', () => {
    render(<BulkEdit />);

    fireEvent.click(screen.getByRole('button', { name: '네이비' }));
    expect(useEditorStore.getState()).toMatchObject({
      backgroundColor: '#536780',
      titleData: { color: '#FFFAF2' },
      bodyData: { color: '#E2E6ED' },
    });
    fireEvent.keyDown(
      screen.getByRole('combobox', { name: '본문 글자 크기' }),
      {
        key: 'ArrowUp',
      }
    );
    fireEvent.click(screen.getByRole('button', { name: '블랙' }));
    expect(useEditorStore.getState()).toMatchObject({
      backgroundColor: '#54565C',
      titleData: { color: '#FFFAF2' },
      bodyData: { color: '#E2E6ED', fontSize: '15px' },
    });

    fireEvent.click(screen.getByRole('button', { name: '버터' }));
    expect(useEditorStore.getState()).toMatchObject({
      backgroundColor: '#FFF1B8',
      titleData: { color: TITLE_BULK_DATA.color },
      bodyData: { color: BODY_BULK_DATA.color, fontSize: '15px' },
    });
    expectFontPreviewBackground('rgb(255, 241, 184)');
  });

  it('제목과 본문 편집에서 직접 선택한 글자색을 어두운 배경에서도 유지한다', () => {
    render(<BulkEdit />);
    const [titleColor, bodyColor] = screen.getAllByRole('button', {
      name: '글자 색',
    });

    fireEvent.click(titleColor);
    fireEvent.change(screen.getByRole('textbox', { name: '색상 코드(HEX)' }), {
      target: { value: '#070849' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: '색상 코드(HEX)' }), {
      target: { value: TITLE_BULK_DATA.color },
    });
    fireEvent.click(bodyColor);
    fireEvent.change(screen.getByRole('textbox', { name: '색상 코드(HEX)' }), {
      target: { value: '#660020' },
    });
    fireEvent.click(screen.getByRole('button', { name: '네이비' }));

    expect(useEditorStore.getState()).toMatchObject({
      titleData: {
        color: TITLE_BULK_DATA.color.toLowerCase(),
        colorMode: 'custom',
      },
      bodyData: { color: '#660020', colorMode: 'custom' },
    });
  });

  it('직접 선택에서 저장한 배경색과 투명도를 편집하고 Esc로 닫는다', () => {
    act(() =>
      useEditorStore.getState().setBackgroundColor('rgba(16, 32, 48, 0.5)')
    );
    render(<BulkEdit />);
    const trigger = screen.getByRole('button', { name: '직접 선택' });

    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: '배경색 직접 선택' });
    const input = within(dialog).getByRole('textbox', {
      name: '색상 코드(HEX)',
    });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('#102030');
    expect(within(dialog).getByText('투명도 50%')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: '#223344' } });
    expect(useEditorStore.getState().backgroundColor).toBe(
      'rgba(34, 51, 68, 0.5)'
    );
    expectFontPreviewBackground('rgba(34, 51, 68, 0.5)');
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('본문 크기 선택기의 ArrowUp 변경을 본문 설정과 리치 텍스트 블록에 즉시 반영한다', () => {
    const block = {
      id: 'bulk-body-block',
      type: 'wedding',
      component: 'afterParty',
      props: {
        messageJson: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Sample message' }],
            },
          ],
        },
        messageHtml: '<p>Sample message</p>',
      },
    } as unknown as EditorBlock;

    act(() => useEditorStore.setState({ block: [block] }));
    render(
      <BodyEdit
        activeColorPickerId={null}
        onActiveColorPickerChange={() => {}}
      />
    );

    fireEvent.keyDown(
      screen.getByRole('combobox', { name: '본문 글자 크기' }),
      {
        key: 'ArrowUp',
      }
    );

    const state = useEditorStore.getState();
    expect(state.bodyData.fontSize).toBe('15px');
    const props = state.block[0].props as {
      messageJson: {
        content: { content: { marks: { attrs: { fontSize: string } }[] }[] }[];
      };
      messageHtml: string;
    };
    expect(
      props.messageJson.content[0].content[0].marks[0].attrs.fontSize
    ).toBe('15px');
    expect(props.messageHtml).toContain('15px');
  });

  it('현재 본문 크기를 다시 선택하면 블록의 기존 서식을 본문 설정으로 덮어쓴다', () => {
    const block = {
      id: 'bulk-body-reselect-block',
      type: 'wedding',
      component: 'afterParty',
      props: {
        messageJson: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'Sample message',
                  marks: [
                    {
                      type: 'textStyle',
                      attrs: {
                        fontSize: '24px',
                        fontFamily: 'LINESeedKR',
                        fontWeight: '400',
                        color: '#000000',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        messageHtml:
          '<p><span style="font-size: 24px; font-family: LINESeedKR; font-weight: 400; color: #000000">Sample message</span></p>',
      },
    } as unknown as EditorBlock;

    act(() => useEditorStore.setState({ block: [block] }));
    render(
      <BodyEdit
        activeColorPickerId={null}
        onActiveColorPickerChange={() => {}}
      />
    );

    fireEvent.click(screen.getByRole('combobox', { name: '본문 글자 크기' }));
    fireEvent.click(screen.getByRole('option', { name: '14' }));

    const updatedProps = useEditorStore.getState().block[0].props as {
      messageJson: {
        content: { content: { marks: { attrs: { fontSize: string } }[] }[] }[];
      };
      messageHtml: string;
    };
    expect(
      updatedProps.messageJson.content[0].content[0].marks[0].attrs.fontSize
    ).toBe('14px');
    expect(updatedProps.messageHtml).toContain('font-size: 14px');
  });

  it('제목 크기 선택기가 포커스된 상태에서 ArrowUp을 즉시 저장한다', () => {
    render(
      <TitleEdit
        activeColorPickerId={null}
        onActiveColorPickerChange={() => {}}
      />
    );

    fireEvent.keyDown(
      screen.getByRole('combobox', { name: '제목 글자 크기' }),
      {
        key: 'ArrowUp',
      }
    );

    expect(useEditorStore.getState().titleData.fontSize).toBe('21px');
  });

  it('초대장 연출 섹션은 위쪽 구분선만 두고 카드 하단 구분선이나 여분 패딩 없이 마감한다', () => {
    render(<BulkEdit />);

    const effectsToggle = screen.getByRole('button', { name: '초대장 연출' });
    const effectsSection = effectsToggle.parentElement!;

    expect(effectsSection).toHaveClass('border-t', 'border-border-divider');
    expect(effectsSection).not.toHaveClass('border-b');
    expect(effectsToggle).toHaveClass('focus-visible:outline-primary');
    expect(
      screen.getByRole('region', { name: '전체 스타일 편집' })
    ).toHaveClass('pb-0');
  });
});
