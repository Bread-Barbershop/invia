import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useEditorDirtyTracker } from '@/app/editor/hooks/useEditorDirtyTracker';
import { getFontFallbackStack } from '@/shared/fonts/fontRegistry';
import {
  selectUploadData,
  useEditorStore,
} from '@/shared/store/editorStore/useEditorStore';

import LeftPanel from '../leftPanel/LeftPanel';

import RightPanel from './RightPanel';

jest.mock('@/shared/fonts/fontLoader', () => ({
  hasCustomFontFace: () => false,
  loadFontPreview: jest.fn(),
}));
jest.mock('../leftPanel/components/Edit', () => ({
  __esModule: true,
  default: () => <h3>개별 블록 편집</h3>,
}));
jest.mock('./components/PosterPanel', () => ({
  PosterPanel: () => <h3>표지 선택</h3>,
}));

function EditorPanels() {
  useEditorDirtyTracker(true);
  return (
    <>
      <LeftPanel />
      <RightPanel />
    </>
  );
}

describe('전체 스타일 탐색과 우측 상세 설정', () => {
  beforeEach(() => useEditorStore.getState().reset());

  it('선택한 블록이 없어도 프리셋부터 열고 항목 사이를 이동하며 스크롤을 초기화한다', async () => {
    const user = userEvent.setup();
    const initialUpload = selectUploadData(useEditorStore.getState());
    render(<EditorPanels />);

    await user.click(screen.getByRole('button', { name: '전체 스타일' }));
    const menu = within(
      screen.getByRole('navigation', { name: '전체 스타일 항목' })
    );
    const inspector = screen.getByRole('complementary', {
      name: '전체 스타일 상세 설정',
    });
    const details = within(inspector);
    expect(menu.getAllByRole('button')).toHaveLength(7);
    expect(menu.getByRole('button', { name: '분위기 프리셋' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    expect(
      details.getByRole('heading', { name: '분위기 프리셋' })
    ).toBeVisible();
    inspector.firstElementChild!.scrollTop = 180;

    await user.click(menu.getByRole('button', { name: '배경 편집' }));
    expect(details.getByRole('heading', { name: '배경 편집' })).toBeVisible();
    expect(
      details.queryByRole('heading', { name: '분위기 프리셋' })
    ).toBeNull();
    expect(inspector.firstElementChild!.scrollTop).toBe(0);
    expect(useEditorStore.getState()).toMatchObject({
      selectedId: null,
      isDirty: false,
      hasUnreplayedChanges: false,
      invitationEffectsReplay: 0,
    });
    expect(selectUploadData(useEditorStore.getState())).toEqual(initialUpload);

    await user.click(details.getByRole('button', { name: '세이지' }));
    expect(
      menu.getByRole('button', { name: '배경 편집' })
    ).toHaveAccessibleDescription('세이지');
    expect(useEditorStore.getState().isDirty).toBe(true);
  });

  it('포스터 편집에 돌아가고 전체 스타일을 다시 열면 마지막 항목을 기억한다', async () => {
    const user = userEvent.setup();
    useEditorStore.getState().selectedBlock('mainPoster');
    render(<EditorPanels />);
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: '표지 선택' })).toBeVisible()
    );

    const toggle = screen.getByRole('button', { name: '전체 스타일' });
    await user.click(toggle);
    const menu = within(
      screen.getByRole('navigation', { name: '전체 스타일 항목' })
    );
    await user.click(menu.getByRole('button', { name: '글꼴' }));
    expect(screen.getByRole('combobox', { name: '제목 글꼴' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: '표지 선택' })).toBeNull();

    await user.click(screen.getByRole('button', { name: '포스터 편집' }));
    expect(
      screen.queryByRole('complementary', { name: '전체 스타일 상세 설정' })
    ).toBeNull();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: '표지 선택' })).toBeVisible()
    );
    expect(useEditorStore.getState().selectedId).toBe('mainPoster');

    await user.click(toggle);
    const reopened = within(
      screen.getByRole('navigation', { name: '전체 스타일 항목' })
    );
    expect(reopened.getByRole('button', { name: '글꼴' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    expect(screen.getByRole('combobox', { name: '제목 글꼴' })).toBeVisible();
  });

  it.each([
    ['제목', '제목입니다', 'Bold', 'Regular', '400'],
    ['본문', '본문입니다', 'Regular', 'Bold', '700'],
  ])(
    '%s 글자 굵기 라벨은 기본 UI 서체를 사용하고 미리보기에 선택한 굵기를 적용한다',
    async (field, sampleText, initialWeight, nextWeight, weightValue) => {
      const user = userEvent.setup();
      const fontFamily = getFontFallbackStack('MaruBuri');
      render(<EditorPanels />);
      await user.click(screen.getByRole('button', { name: '전체 스타일' }));
      await user.click(screen.getByRole('button', { name: '글꼴' }));

      const familyControl = screen.getByRole('combobox', {
        name: `${field} 글꼴`,
      });
      const weightControl = screen.getByRole('combobox', {
        name: `${field} 글자 굵기`,
      });
      await user.click(familyControl);
      await user.click(screen.getByRole('option', { name: '마루 부리' }));

      expect(within(familyControl).getByText('마루 부리')).toHaveStyle({
        fontFamily,
      });
      expect(
        within(weightControl).getByText(initialWeight).style.fontFamily
      ).toBe('');

      await user.click(weightControl);
      const option = screen.getByRole('option', { name: nextWeight });
      expect(within(option).getByText(nextWeight).style.fontFamily).toBe('');
      await user.click(option);

      expect(screen.getByText(sampleText)).toHaveStyle({
        fontFamily,
        fontWeight: weightValue,
      });
    }
  );
});
