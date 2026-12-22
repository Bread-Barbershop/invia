import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { EditorBgmPlayerProvider } from '@/components/organisms/bgm/context/EditorBgmPlayerContext';
import { BGM_LIST } from '@/components/organisms/bgm/data/bgmList';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import InvitationSettingsButton from './components/AdditionalFeaturesButton';
import Preview from './Preview';

jest.mock('@/widgets/mainPoster/components/MainPosterPreview', () => ({
  MainPosterPreview: () => <p>대표 포스터 문구</p>,
}));
jest.mock('@/components/molecules/editor-callout', () => ({
  EditorCallout: () => null,
}));

describe('편집기 전역 배경음악 미리보기', () => {
  beforeEach(() => {
    useEditorStore.getState().reset();
    useBgmStore.getState().reset();
    jest
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});
    jest.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  it('콘텐츠 블록 없이도 선택한 곡을 재생하고 없음을 고르면 재생 버튼을 숨긴다', () => {
    const play = jest
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined);
    const [track] = BGM_LIST;
    const { container } = render(
      <EditorBgmPlayerProvider>
        <Preview />
      </EditorBgmPlayerProvider>
    );

    expect(screen.queryByRole('button', { name: '배경음악 켜기' })).toBeNull();
    act(() => {
      const music = useBgmStore.getState();
      music.setSelectedBgmId(track.id);
      music.setIsLoop(true);
      music.setVolume(0.5);
    });

    expect(container.querySelector('[data-preview-block-id]')).toBeNull();
    const toolbar = within(
      screen.getByRole('group', { name: '초대장 보기 설정' })
    );
    expect(toolbar.getByRole('button', { name: '큰 글씨로 보기' })).toBeVisible();
    fireEvent.click(toolbar.getByRole('button', { name: '배경음악 켜기' }));
    expect(play).toHaveBeenCalledTimes(1);
    const [audio]: HTMLAudioElement[] = play.mock.contexts;
    act(() => {
      audio.dispatchEvent(new Event('play'));
    });
    expect(audio.getAttribute('src')).toBe(track.src);
    expect(audio.preload).toBe('none');
    expect(audio.loop).toBe(true);
    expect(audio.volume).toBe(0.5);
    expect(
      toolbar.getByRole('button', { name: '배경음악 끄기' })
    ).toBeVisible();

    act(() => useEditorStore.getState().setAllowLargeText(false));
    expect(screen.queryByRole('button', { name: '큰 글씨로 보기' })).toBeNull();
    expect(screen.getByRole('button', { name: '배경음악 끄기' })).toBeVisible();
    expect(audio.getAttribute('src')).toBe(track.src);
    expect(play).toHaveBeenCalledTimes(1);

    act(() => useBgmStore.getState().setSelectedBgmId(null));
    expect(audio.getAttribute('src')).toBeNull();
    expect(screen.queryByRole('button', { name: /배경음악/ })).toBeNull();
  });

  it('호환용 배경음악 블록을 미리보기 본문에 표시하지 않는다', () => {
    useEditorStore.setState({
      block: [
        { id: 'legacy-bgm', type: 'wedding', component: 'bgm', props: {} },
      ],
    });
    const { container } = render(
      <EditorBgmPlayerProvider>
        <Preview />
      </EditorBgmPlayerProvider>
    );
    expect(
      container.querySelector('[data-preview-block-id="legacy-bgm"]')
    ).toBeNull();
    expect(
      screen.getByRole('button', { name: '포스터 선택하기' })
    ).toBeVisible();
  });
});

describe('편집기 큰 글씨 미리보기', () => {
  beforeEach(() => useEditorStore.getState().reset());

  it('음악 없이도 본문과 제목 글씨만 확대해 보고 기본 크기로 되돌린다', () => {
    const editor = useEditorStore.getState();
    const messageHtml =
      '<p><span style="font-size: 14px;">행사에 함께해 주세요.</span> <span style="font-size: 24px;">환영합니다.</span></p>';
    editor.addBlock('etc', 'greeting', 'greeting', {
      title: '초대 인사',
      messageHtml,
    });
    const { container } = render(
      <EditorBgmPlayerProvider>
        <Preview />
      </EditorBgmPlayerProvider>
    );
    const title = screen.getByText('초대 인사');
    const inlineText = screen.getByText('행사에 함께해 주세요.');
    const body = inlineText.closest('[data-invitation-rich-text]');
    const poster = screen.getByText('대표 포스터 문구');
    const toolbar = screen.getByRole('group', { name: '초대장 보기 설정' });
    const toggle = within(toolbar).getByRole('button', { name: '큰 글씨로 보기' });
    expect(within(toolbar).getAllByRole('button')).toEqual([toggle]);
    expect(toggle).not.toHaveAttribute('aria-pressed');
    expect(title).toHaveStyle({ fontSize: '20px' });
    expect(body).toHaveStyle({ fontSize: '14px' });

    fireEvent.click(toggle);

    expect(toggle).toHaveTextContent('기본 글씨');
    expect(toggle).toHaveAccessibleName('기본 글씨로 보기');
    expect(title).toHaveStyle({ fontSize: '26px' });
    expect(body).toHaveStyle({ fontSize: '20px' });
    expect(body?.innerHTML).toBe(messageHtml);
    expect(body?.closest('[data-invia-large-text]')).not.toBeNull();
    expect(poster.closest('[data-invia-large-text]')).toBeNull();
    expect(toolbar.closest('[data-invia-large-text]')).toBeNull();

    fireEvent.click(toggle);

    expect(title).toHaveStyle({ fontSize: '20px' });
    expect(body).toHaveStyle({ fontSize: '14px' });
    expect(container.querySelector('[data-invia-large-text]')).toBeNull();
    expect(useEditorStore.getState()).toMatchObject({
      allowLargeText: true,
      selectedId: null,
      isDirty: false,
    });
  });

  it('초대장 설정을 적용한 경우에만 큰 글씨 버튼을 갱신하고 끄면 본문을 복원한다', () => {
    const originalOpen = HTMLDialogElement.prototype.showModal;
    const originalClose = HTMLDialogElement.prototype.close;
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };

    try {
      useEditorStore.getState().setAllowLargeText(false);
      const { container } = render(
        <EditorBgmPlayerProvider>
          <InvitationSettingsButton />
          <Preview />
        </EditorBgmPlayerProvider>
      );
      const settings = screen.getByRole('button', { name: '초대장 설정' });
      expect(
        screen.queryByRole('group', { name: '초대장 보기 설정' })
      ).toBeNull();

      fireEvent.click(settings);
      fireEvent.click(screen.getByRole('switch', { name: '큰 글씨 제공' }));
      fireEvent.click(screen.getByRole('button', { name: '취소' }));
      expect(screen.queryByRole('button', { name: '큰 글씨로 보기' })).toBeNull();

      fireEvent.click(settings);
      fireEvent.click(screen.getByRole('switch', { name: '큰 글씨 제공' }));
      fireEvent.click(screen.getByRole('button', { name: '적용' }));
      fireEvent.click(screen.getByRole('button', { name: '큰 글씨로 보기' }));
      expect(container.querySelector('[data-invia-large-text]')).not.toBeNull();

      fireEvent.click(settings);
      fireEvent.click(screen.getByRole('switch', { name: '큰 글씨 제공' }));
      expect(container.querySelector('[data-invia-large-text]')).not.toBeNull();
      fireEvent.click(screen.getByRole('button', { name: '적용' }));

      expect(screen.queryByRole('button', { name: '기본 글씨로 보기' })).toBeNull();
      expect(container.querySelector('[data-invia-large-text]')).toBeNull();
    } finally {
      HTMLDialogElement.prototype.showModal = originalOpen;
      HTMLDialogElement.prototype.close = originalClose;
    }
  });
});
