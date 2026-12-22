import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { createPreviewSnapshot } from '@/features/invitation/preview/previewSnapshot';
import { BODY_BULK_DATA, TITLE_BULK_DATA } from '@/shared/data/sample/bulkData';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';
import { normalizeInvitationEffects } from '@/shared/utils/invitationEffects';

import RightPanel from '../../rightPanel/RightPanel';
import LeftPanel from '../LeftPanel';

jest.mock('@/shared/assets/icons/sectionArrow.svg', () => () => null);
jest.mock('@/widgets/mainPoster/components/MainPoster', () => ({
  MainPoster: () => null,
}));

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

function openGlobalStyle() {
  render(
    <>
      <LeftPanel />
      <RightPanel />
    </>
  );
  fireEvent.click(screen.getByRole('button', { name: '전체 스타일' }));
}

function inspector() {
  return within(
    screen.getByRole('complementary', { name: '전체 스타일 상세 설정' })
  );
}

function category(name: string) {
  return within(
    screen.getByRole('navigation', { name: '전체 스타일 항목' })
  ).getByRole('button', { name });
}

function selectCategory(name: string) {
  fireEvent.click(category(name));
  return inspector();
}

function expectFontPreviewBackground(backgroundColor: string) {
  for (const sample of ['제목입니다', '본문입니다']) {
    expect(inspector().getByText(sample).closest('figure')).toHaveStyle({
      backgroundColor,
    });
  }
}

describe('일괄 편집 즉시 반영', () => {
  beforeEach(() => useEditorStore.getState().reset());

  it('프리셋을 해제하면 기본 스타일 편집을 다시 보여준다', async () => {
    openGlobalStyle();
    fireEvent.click(
      await screen.findByRole('button', { name: '오션 블루 분위기 적용' })
    );
    expect(category('분위기 프리셋')).toHaveAccessibleDescription('오션 블루');
    const fonts = selectCategory('글꼴');
    expect(
      fonts.getByText(/기본 스타일을 직접 편집하려면/)
    ).toBeInTheDocument();
    expect(
      fonts.getByRole('combobox', { name: '제목 글자 크기' })
    ).toBeDisabled();
    expect(category('초대장 연출')).toBeEnabled();
    fireEvent.click(
      fonts.getByRole('button', { name: '프리셋 없음으로 전환' })
    );
    expect(
      fonts.getByRole('combobox', { name: '제목 글자 크기' })
    ).toBeEnabled();
    expect(fonts.getByText('제목입니다')).toBeVisible();
  });

  it('키보드로 초대장 연출, 배경 효과, 스크롤 설정을 차례로 연다', async () => {
    const user = userEvent.setup();
    useEditorStore.getState().updateInvitationEffects({ confetti: true });
    openGlobalStyle();

    const effectsToggle = category('초대장 연출');
    expect(
      category('배경 편집').compareDocumentPosition(effectsToggle) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(effectsToggle).toHaveAttribute('aria-current', 'false');

    effectsToggle.focus();
    await user.keyboard(' ');
    const opening = inspector();
    expect(effectsToggle).toHaveAttribute('aria-current', 'true');
    expect(
      await opening.findByRole('combobox', { name: '오프닝 카테고리' })
    ).toBeVisible();
    expect(opening.getByRole('button', { name: '없음' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(
      opening.queryByRole('combobox', { name: '시그니처 조합' })
    ).toBeNull();
    expect(opening.queryByText('축하 효과')).toBeNull();
    expect(opening.queryByRole('button', { name: '처음부터 보기' })).toBeNull();

    category('배경 효과').focus();
    await user.keyboard('{Enter}');
    expect(effectsToggle).toHaveAttribute('aria-current', 'false');
    expect(
      inspector().queryByRole('combobox', { name: '오프닝 카테고리' })
    ).toBeNull();
    expect(
      await inspector().findByRole('group', { name: '배경 효과 카드' })
    ).toBeVisible();

    category('스크롤 애니메이션').focus();
    await user.keyboard('{Enter}');
    expect(category('스크롤 애니메이션')).toHaveAttribute(
      'aria-current',
      'true'
    );
    expect(
      inspector().queryByRole('group', { name: '배경 효과 카드' })
    ).toBeNull();
    expect(
      await inspector().findByRole('group', { name: '스크롤 효과' })
    ).toBeVisible();
  });

  it('별도 블록을 추가하지 않고 오프닝을 하객 미리보기에 전달한다', () => {
    openGlobalStyle();
    const opening = selectCategory('초대장 연출');
    fireEvent.click(opening.getByRole('button', { name: '편지봉투 열기' }));

    const preview = createPreviewSnapshot('data:image/png;base64,test');
    expect(preview.snapshot.payload.bulkData.invitationEffects).toEqual({
      opening: 'envelope',
    });
    expect(preview.snapshot.payload.blocks).toHaveLength(0);
    preview.dispose();
  });

  it('리본 오프닝을 꾸미고 같은 설정으로 하객 미리보기를 시작한다', () => {
    openGlobalStyle();
    const replayButton = screen.getByRole('button', { name: '처음부터 보기' });
    expect(replayButton).toBeDisabled();

    const opening = selectCategory('초대장 연출');
    fireEvent.click(opening.getByRole('button', { name: '리본 풀기' }));
    expect(useEditorStore.getState().invitationEffectsReplay).toBe(1);

    const ribbonColors = within(
      screen.getByRole('group', { name: '리본 색상' })
    );
    fireEvent.click(ribbonColors.getByRole('button', { name: '세이지' }));
    fireEvent.change(screen.getByRole('combobox', { name: '오프닝 문구' }), {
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

  it('종이 컨페티 배경 효과와 표시 범위를 미리보기에 전달한다', async () => {
    openGlobalStyle();
    const ambient = inspector();
    fireEvent.click(category('배경 효과'));
    expect(await ambient.findByRole('button', { name: '없음' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(ambient.queryByRole('combobox', { name: '표시 범위' })).toBeNull();

    fireEvent.click(ambient.getByRole('button', { name: '종이 컨페티' }));
    const scope = ambient.getByRole('combobox', { name: '표시 범위' });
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
    store.setInvitationEffects(
      normalizeInvitationEffects(
        { confetti: true, ambientEffect: 'blocks' },
        ['confetti', 'petals'].map(effect => ({
          component: 'visualEffects',
          props: { effect },
        }))
      )
    );
    openGlobalStyle();
    const ambient = selectCategory('배경 효과');
    expect(category('배경 효과')).toHaveAccessibleDescription('기존 효과 조합');
    expect(
      ambient.getByRole('button', { name: '기존 효과 조합' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      ambient.getByRole('combobox', { name: '표시 범위' })
    ).toHaveTextContent('화면 전체에');
  });

  it('배경색을 지정된 순서대로 표시하고 선택한 색상을 반영한다', () => {
    openGlobalStyle();

    const white = selectCategory('배경 편집').getByRole('button', {
      name: '화이트',
    });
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

    for (const button of buttons.slice(0, -1)) {
      const preset = selectCategory('배경 편집').getByRole('button', {
        name: button.textContent!,
      });
      fireEvent.click(preset);
      const swatch = preset.querySelector('span')!;
      selectCategory('글꼴');
      expectFontPreviewBackground(swatch.style.backgroundColor);
    }
  });

  it('어두운 배경의 기본 글자색을 밝게 바꾸고 밝은 배경에서 원래 색을 복원한다', () => {
    openGlobalStyle();

    fireEvent.click(
      selectCategory('배경 편집').getByRole('button', { name: '네이비' })
    );
    expect(useEditorStore.getState()).toMatchObject({
      backgroundColor: '#536780',
      titleData: { color: '#FFFAF2' },
      bodyData: { color: '#E2E6ED' },
    });
    fireEvent.keyDown(
      selectCategory('글꼴').getByRole('combobox', { name: '본문 글자 크기' }),
      {
        key: 'ArrowUp',
      }
    );
    const background = selectCategory('배경 편집');
    fireEvent.click(background.getByRole('button', { name: '블랙' }));
    expect(useEditorStore.getState()).toMatchObject({
      backgroundColor: '#54565C',
      titleData: { color: '#FFFAF2' },
      bodyData: { color: '#E2E6ED', fontSize: '15px' },
    });

    fireEvent.click(background.getByRole('button', { name: '버터' }));
    expect(useEditorStore.getState()).toMatchObject({
      backgroundColor: '#FFF1B8',
      titleData: { color: TITLE_BULK_DATA.color },
      bodyData: { color: BODY_BULK_DATA.color, fontSize: '15px' },
    });
    selectCategory('글꼴');
    expectFontPreviewBackground('rgb(255, 241, 184)');
  });

  it('제목과 본문 편집에서 직접 선택한 글자색을 어두운 배경에서도 유지한다', () => {
    openGlobalStyle();
    const fonts = selectCategory('글꼴');
    const titleColor = fonts.getByRole('button', { name: '제목 글자 색' });
    const bodyColor = fonts.getByRole('button', { name: '본문 글자 색' });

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
    fireEvent.click(
      selectCategory('배경 편집').getByRole('button', { name: '네이비' })
    );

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
    openGlobalStyle();
    const trigger = selectCategory('배경 편집').getByRole('button', {
      name: '직접 선택',
    });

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
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
    selectCategory('글꼴');
    expectFontPreviewBackground('rgba(34, 51, 68, 0.5)');
  });

  it.each(['마우스', '터치'] as const)(
    '%s로 색상 팔레트 밖을 누르면 최신 유효 색을 저장하고 누른 항목에 포커스를 둔다',
    async inputMethod => {
      const user = userEvent.setup();
      openGlobalStyle();
      const background = selectCategory('배경 편집');
      await user.click(background.getByRole('button', { name: '직접 선택' }));

      const input = screen.getByRole('textbox', { name: '색상 코드(HEX)' });
      fireEvent.change(input, { target: { value: '#223344' } });
      fireEvent.change(input, { target: { value: '#22' } });
      const fonts = category('글꼴');
      if (inputMethod === '터치') {
        await user.pointer({ target: fonts, keys: '[TouchA]' });
      } else {
        await user.click(fonts);
      }

      expect(
        screen.queryByRole('dialog', { name: '배경색 직접 선택' })
      ).toBeNull();
      expect(fonts).toHaveFocus();
      expectFontPreviewBackground('rgb(34, 51, 68)');
      const preview = createPreviewSnapshot('data:image/png;base64,test');
      expect(preview.snapshot.payload.bulkData.backgroundColor).toBe('#223344');
      preview.dispose();

      const reopen = selectCategory('배경 편집').getByRole('button', {
        name: '직접 선택',
      });
      await user.click(reopen);
      expect(
        screen.getByRole('textbox', { name: '색상 코드(HEX)' })
      ).toHaveValue('#223344');
      await user.click(screen.getByRole('button', { name: '닫기' }));
      expect(reopen).toHaveFocus();
    }
  );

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
    openGlobalStyle();

    fireEvent.keyDown(
      selectCategory('글꼴').getByRole('combobox', { name: '본문 글자 크기' }),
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
    openGlobalStyle();

    fireEvent.click(
      selectCategory('글꼴').getByRole('combobox', { name: '본문 글자 크기' })
    );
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
    openGlobalStyle();

    fireEvent.keyDown(
      selectCategory('글꼴').getByRole('combobox', { name: '제목 글자 크기' }),
      {
        key: 'ArrowUp',
      }
    );

    expect(useEditorStore.getState().titleData.fontSize).toBe('21px');
  });

  it('왼쪽 카테고리 행이 우측 상세 설정과 연결되고 현재 선택을 알린다', () => {
    openGlobalStyle();

    const initial = category('분위기 프리셋');
    const cards = category('카드 스타일');
    const panel = screen.getByRole('complementary', {
      name: '전체 스타일 상세 설정',
    });
    expect(initial).toHaveAttribute('aria-current', 'true');
    expect(cards).toHaveAttribute('aria-controls', panel.id);
    expect(cards).toHaveClass('focus-visible:outline-primary');

    fireEvent.click(cards);
    const cardStyles = within(
      inspector().getByRole('group', { name: '카드 스타일' })
    );
    expect(cardStyles.getAllByRole('button')).toHaveLength(9);
    expect(initial).toHaveAttribute('aria-current', 'false');
    expect(cards).toHaveAttribute('aria-current', 'true');
    fireEvent.click(cardStyles.getByRole('button', { name: '티켓 카드' }));
    expect(cards).toHaveAccessibleDescription('티켓 카드');
  });
});
