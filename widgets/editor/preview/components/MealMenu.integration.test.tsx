import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import GuestRenderer from '@/app/guest/[id]/components/GuestRenderer';
import { normalizeGuestBlock } from '@/app/guest/[id]/validation/normalizeGuestBlock';
import { MealMenuBlock } from '@/components/organisms/mealMenu/MealMenuBlock';
import { MEAL_MENU_STYLES } from '@/components/organisms/mealMenu/mealMenuContent';
import { MealMenuPreview } from '@/components/organisms/mealMenu/MealMenuPreview';
import { InvitationStyleProvider } from '@/shared/hooks/InvitationStyleContext';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';
import RightPanel from '@/widgets/editor/rightPanel/RightPanel';

import AddPageButton from './AddPageButton';

jest.mock('next/navigation', () => ({ usePathname: () => '/i/example' }));
jest.mock('@/widgets/editor/preview/hooks/useInvitationTemplate', () => ({
  useInvitationTemplate: () => ({
    applyTemplate: jest.fn(),
    isApplying: false,
  }),
}));

function MenuEditor() {
  const block = useEditorStore(
    state => state.block[0]
  ) as EditorBlock<'mealMenu'>;
  return (
    <>
      <MealMenuBlock blockInfo={block} id={block.id} />
      <MealMenuPreview blockInfo={block} />
      <RightPanel />
    </>
  );
}

describe('식사 메뉴 블록', () => {
  const originalWidth = window.innerWidth;
  const originalObserver = window.IntersectionObserver;

  beforeEach(() => {
    window.innerWidth = 1440;
    window.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    useEditorStore.getState().reset();
  });

  afterEach(() => {
    window.innerWidth = originalWidth;
    window.IntersectionObserver = originalObserver;
  });

  it('기타의 식사 메뉴를 누르면 모든 디자인을 보고 원하는 디자인의 블록을 추가할 수 있다', async () => {
    render(
      <>
        <AddPageButton />
        <RightPanel />
      </>
    );
    const addPage = screen.getByRole('button', { name: '+페이지 추가' });
    fireEvent.click(addPage);
    fireEvent.change(await screen.findByPlaceholderText('페이지 검색'), {
      target: { value: '셰프' },
    });

    const otherCategory = screen
      .getByRole('heading', { name: '기타' })
      .closest('[data-type]') as HTMLElement;
    fireEvent.click(
      within(otherCategory).getByRole('button', { name: '식사 메뉴' })
    );
    const picker = within(
      screen.getByRole('dialog', { name: '식사 메뉴 디자인 선택' })
    );
    expect(picker.getAllByRole('button', { name: / 선택$/ })).toHaveLength(
      MEAL_MENU_STYLES.length
    );
    expect(picker.getByRole('button', { name: '클래식 선택' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(useEditorStore.getState().block).toHaveLength(0);

    fireEvent.click(picker.getByRole('button', { name: '아르데코 선택' }));
    fireEvent.click(picker.getByRole('button', { name: '식사 메뉴 추가' }));

    const { block, selectedId } = useEditorStore.getState();
    expect(block).toHaveLength(1);
    expect(block[0]).toMatchObject({
      id: selectedId,
      type: 'etc',
      component: 'mealMenu',
      props: { menuStyle: 'artDeco' },
    });
    expect(addPage).toHaveAttribute('aria-expanded', 'false');
    const right = within(
      await screen.findByRole('region', { name: '식사 메뉴 디자인' })
    );
    expect(
      await right.findByRole('button', { name: '아르데코 선택' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(right.getAllByRole('button')).toHaveLength(MEAL_MENU_STYLES.length);
  });

  it('요리와 코스를 옮긴 뒤 디자인을 바꿔도 서빙 순서가 저장되어 공유 화면에 표시된다', async () => {
    useEditorStore
      .getState()
      .addBlock('etc', 'mealMenu', 'menu', { menuStyle: 'tasting' });
    useEditorStore.getState().selectedBlock('menu');
    const { unmount } = render(<MenuEditor />);
    fireEvent.click(screen.getAllByRole('button', { name: '+ 요리 추가' })[0]);
    fireEvent.change(screen.getAllByLabelText('요리 이름')[1], {
      target: { value: '한입 요리' },
    });
    const user = userEvent.setup();
    const dishHandle = screen.getByRole('button', {
      name: '코스 1 요리 2 순서 변경',
    });
    dishHandle.focus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(dishHandle).toHaveFocus();
    const courseHandle = screen.getByRole('button', {
      name: '코스 2 순서 변경',
    });
    courseHandle.focus();
    await user.keyboard('{ArrowUp}');
    expect(courseHandle).toHaveFocus();
    const left = within(screen.getByRole('region', { name: '식사 메뉴 편집' }));
    expect(
      left.queryByRole('combobox', { name: '디자인' })
    ).not.toBeInTheDocument();
    const right = within(
      screen.getByRole('region', { name: '식사 메뉴 디자인' })
    );
    const design = await right.findByRole('button', {
      name: '잉크 가든 선택',
    });
    design.focus();
    await user.keyboard('{Enter}');
    expect(design).toHaveAttribute('aria-pressed', 'true');

    const expectedOrder = [
      '안심 스테이크',
      '한입 요리',
      '구운 단호박 수프',
      '바닐라 판나코타',
    ];
    expect(
      within(screen.getByRole('article', { name: '식사 메뉴' }))
        .getAllByRole('listitem')
        .map(item => item.firstChild?.textContent)
    ).toEqual(expectedOrder);

    unmount();
    const {
      block,
      titleData,
      bodyData,
      isZoom,
      backgroundColor,
      scrollAnimation,
    } = useEditorStore.getState();
    const guestBlock = normalizeGuestBlock(
      JSON.parse(JSON.stringify(block[0])),
      0
    );
    expect(guestBlock.ok).toBe(true);
    if (!guestBlock.ok) throw new Error('공개 메뉴 블록을 읽을 수 없습니다.');
    await act(async () => {
      render(
        <GuestRenderer
          blocks={[guestBlock.block]}
          bulkData={{
            titleData,
            bodyData,
            isZoom,
            backgroundColor,
            scrollAnimation,
          }}
        />
      );
    });

    expect(screen.getByRole('article', { name: '식사 메뉴' })).toHaveAttribute(
      'data-menu-style',
      'garden'
    );
    expect(
      within(screen.getByRole('article', { name: '식사 메뉴' }))
        .getAllByRole('listitem')
        .map(item => item.firstChild?.textContent)
    ).toEqual(expectedOrder);
  });

  it('저장된 이전 식사 메뉴를 선택하면 디자인 카드를 표시하고 선택한 블록만 바꾼다', () => {
    const { addBlock, selectedBlock } = useEditorStore.getState();
    addBlock('etc', 'mealMenu', 'first-menu', { menuStyle: 'minimal' });
    addBlock('etc', 'mealMenu', 'legacy-menu', {
      menuStyle: undefined,
      showCornerArt: false,
      note: '알레르기 정보를 알려주세요.',
    });
    const [firstMenu, legacyMenu] = useEditorStore.getState().block;
    selectedBlock('legacy-menu');
    render(<RightPanel />);

    const right = within(
      screen.getByRole('region', { name: '식사 메뉴 디자인' })
    );
    expect(right.getByRole('button', { name: '클래식 선택' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(useEditorStore.getState().block[1]).toBe(legacyMenu);

    const design = right.getByRole('button', { name: '비스트로 선택' });
    fireEvent.click(design);
    expect(design).toHaveAttribute('aria-pressed', 'true');
    expect(useEditorStore.getState().block).toEqual([
      firstMenu,
      {
        ...legacyMenu,
        props: {
          ...legacyMenu.props,
          menuStyle: 'bistro',
          showCornerArt: false,
        },
      },
    ]);
  });

  it('추가한 테두리 장식을 편집 화면에서 끌 수 있다', () => {
    useEditorStore
      .getState()
      .addBlock('etc', 'mealMenu', 'menu', { menuStyle: 'ivy' });
    render(<MenuEditor />);
    const ornament = screen.getByRole('checkbox', { name: '테두리 장식' });
    const preview = screen.getByRole('article', { name: '식사 메뉴' });

    expect(preview).toHaveAttribute('data-corner-art', 'true');
    fireEvent.click(ornament);

    expect(preview).toHaveAttribute('data-corner-art', 'false');
    expect(within(preview).getAllByRole('listitem')).toHaveLength(3);
  });

  it.each([
    ['classic', '클래식'],
    ['garden', '잉크 가든'],
    ['ivy', '앤틱 아이비'],
    ['ribbon', '리본과 별'],
    ['artDeco', '아르데코'],
    ['notebook', '손글씨 노트'],
    ['starlight', '별자리 정찬'],
    ['olive', '올리브 가지'],
    ['bouquet', '들꽃 다발'],
  ])(
    '장식이 꺼져 있어도 %s 디자인을 선택하면 테두리 장식이 켜진다',
    (menuStyle, designName) => {
      useEditorStore.getState().addBlock('etc', 'mealMenu', 'menu', {
        menuStyle: 'ribbon',
        showCornerArt: false,
      });
      useEditorStore.getState().selectedBlock('menu');
      render(<MenuEditor />);
      const right = within(
        screen.getByRole('region', { name: '식사 메뉴 디자인' })
      );
      const artwork = screen.getByRole('checkbox', { name: '테두리 장식' });
      const preview = screen.getByRole('article', { name: '식사 메뉴' });
      expect(
        right.getByRole('button', { name: '리본과 별 선택' })
      ).toHaveAttribute('aria-pressed', 'true');
      expect(artwork).not.toBeChecked();

      fireEvent.click(
        right.getByRole('button', { name: `${designName} 선택` })
      );
      expect(artwork).toBeChecked();
      expect(preview).toHaveAttribute('data-menu-style', menuStyle);
      expect(preview).toHaveAttribute('data-corner-art', 'true');

      fireEvent.click(artwork);
      expect(preview).toHaveAttribute('data-corner-art', 'false');
      expect(preview).toHaveAttribute('data-menu-style', menuStyle);
      fireEvent.click(right.getByRole('button', { name: '미니멀 선택' }));
      expect(
        screen.queryByRole('checkbox', { name: '테두리 장식' })
      ).not.toBeInTheDocument();
      expect(preview).toHaveAttribute('data-corner-art', 'false');
    }
  );

  it.each([
    ['짧은 제목', '식사 메뉴', false, true],
    ['긴 제목', '지우와 서윤의 가을 저녁 만찬', false, false],
    ['큰 글씨', '식사 메뉴', true, false],
  ])(
    '한지 차림표는 %s일 때 요리 이름이 좁아지지 않게 제목 방향을 정한다',
    (_label, title, largeText, vertical) => {
      useEditorStore
        .getState()
        .addBlock('etc', 'mealMenu', 'menu', { menuStyle: 'hanji', title });
      const { block: blocks, titleData, bodyData } = useEditorStore.getState();
      const block = blocks[0] as EditorBlock<'mealMenu'>;
      render(
        <InvitationStyleProvider
          titleData={titleData}
          bodyData={bodyData}
          largeText={largeText}
        >
          <MealMenuPreview blockInfo={block} />
        </InvitationStyleProvider>
      );
      const menu = screen.getByRole('article', { name: title });
      expect(menu.hasAttribute('data-vertical-title')).toBe(vertical);
      expect(within(menu).getAllByRole('listitem')).toHaveLength(3);
    }
  );
});
