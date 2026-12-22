import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useEditorDirtyTracker } from '@/app/editor/hooks/useEditorDirtyTracker';
import { EditorBgmPlayerProvider } from '@/components/organisms/bgm/context/EditorBgmPlayerContext';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import { getAudioDurationFromUrl } from '@/components/organisms/bgm/utils/getAudioDurationFromUrl';
import { getFontFallbackStack } from '@/shared/fonts/fontRegistry';
import {
  selectUploadData,
  useEditorStore,
} from '@/shared/store/editorStore/useEditorStore';

import LeftPanel from '../leftPanel/LeftPanel';

import RightPanel from './RightPanel';

jest.mock('@/components/organisms/bgm/utils/getAudioDurationFromUrl');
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
      await screen.findByRole('navigation', { name: '전체 스타일 항목' })
    );
    const inspector = screen.getByRole('complementary', {
      name: '전체 스타일 상세 설정',
    });
    const details = within(inspector);
    expect(
      await details.findByRole('heading', { name: '분위기 프리셋' })
    ).toBeVisible();
    const menuItems = menu.getAllByRole('button');
    expect(menuItems).toHaveLength(8);
    expect(
      menuItems.slice(-3).map(button => button.getAttribute('aria-label'))
    ).toEqual(['배경 효과', '배경 음악', '스크롤 애니메이션']);
    expect(menu.getByRole('button', { name: '분위기 프리셋' })).toHaveAttribute(
      'aria-current',
      'true'
    );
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

describe('전체 스타일의 배경 음악', () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    useEditorStore.getState().reset();
    useBgmStore.getState().reset();
    jest.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    jest
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});
    URL.createObjectURL = jest.fn(() => 'blob:invitation-music');
    URL.revokeObjectURL = jest.fn();
  });

  afterEach(() => {
    useBgmStore.getState().reset();
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    jest.restoreAllMocks();
  });

  function renderMusicSettings() {
    return render(
      <EditorBgmPlayerProvider>
        <EditorPanels />
      </EditorBgmPlayerProvider>
    );
  }

  it('음악 블록 없이 기본곡을 선택해 재생하고 다시 끌 수 있다', async () => {
    const user = userEvent.setup();
    const play = jest
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined);
    const view = renderMusicSettings();
    await user.click(screen.getByRole('button', { name: '전체 스타일' }));
    const menuItem = screen.getByRole('button', { name: '배경 음악' });
    expect(menuItem).toHaveAccessibleDescription('없음');
    await user.click(menuItem);
    const details = within(
      screen.getByRole('complementary', { name: '전체 스타일 상세 설정' })
    );
    expect(
      await details.findByRole('heading', { name: '배경 음악' })
    ).toBeVisible();
    expect(details.getByRole('radio', { name: '없음' })).toBeChecked();

    await user.click(details.getByRole('radio', { name: 'Toward Tomorrow' }));
    expect(menuItem).toHaveAccessibleDescription('Toward Tomorrow');
    await user.click(details.getByRole('button', { name: '재생' }));
    expect(play).toHaveBeenCalledTimes(1);
    await user.click(details.getByRole('checkbox', { name: '반복재생' }));
    expect(useBgmStore.getState().isLoop).toBe(true);

    await user.click(details.getByRole('radio', { name: '없음' }));
    expect(menuItem).toHaveAccessibleDescription('없음');
    expect(details.queryByRole('button', { name: '재생' })).toBeNull();
    expect(useEditorStore.getState()).toMatchObject({
      block: [],
      isDirty: true,
    });
    view.unmount();
  });

  it.each([
    ['unknown-track', '마우스'],
    ['user-bgm', '키보드'],
  ] as const)(
    '%s 저장 곡을 불러올 수 없으면 값을 보존하고 %s로 없음 선택 시 해제한다',
    async (savedTrack, inputMethod) => {
      const user = userEvent.setup();
      useBgmStore.getState().setSelectedBgmId(savedTrack);
      const view = renderMusicSettings();
      await user.click(screen.getByRole('button', { name: '전체 스타일' }));
      await user.click(screen.getByRole('button', { name: '배경 음악' }));
      const none = await screen.findByRole('radio', { name: '없음' });
      expect(none).not.toBeChecked();
      expect(useBgmStore.getState().selectedBgmId).toBe(savedTrack);
      expect(useEditorStore.getState().isDirty).toBe(false);

      if (inputMethod === '키보드') {
        none.focus();
        await user.keyboard('[Space]');
      } else {
        await user.click(none);
      }

      expect(none).toBeChecked();
      expect(useBgmStore.getState().selectedBgmId).toBeNull();
      expect(useEditorStore.getState().isDirty).toBe(true);
      view.unmount();
    }
  );

  it('직접 올린 MP3의 파일명과 길이를 표시한다', async () => {
    const user = userEvent.setup();
    jest.mocked(getAudioDurationFromUrl).mockResolvedValueOnce(78);
    const view = renderMusicSettings();
    await user.click(screen.getByRole('button', { name: '전체 스타일' }));
    const menuItem = screen.getByRole('button', { name: '배경 음악' });
    await user.click(menuItem);
    const details = within(
      screen.getByRole('complementary', { name: '전체 스타일 상세 설정' })
    );
    const fileInput = details.getByLabelText('배경 음악 파일');

    expect(
      details.getByRole('button', { name: '음악 추가하기' })
    ).toBeVisible();
    await user.upload(
      fileInput,
      new File(['audio'], '초대장 음악.mp3', { type: 'audio/mpeg' })
    );

    expect(
      await details.findByRole('radio', { name: '초대장 음악.mp3' })
    ).toBeChecked();
    expect(details.getByText('01:18')).toBeVisible();
    expect(details.getByRole('button', { name: '음악 변경' })).toBeVisible();
    expect(menuItem).toHaveAccessibleDescription('초대장 음악.mp3');
    view.unmount();
  });
});
