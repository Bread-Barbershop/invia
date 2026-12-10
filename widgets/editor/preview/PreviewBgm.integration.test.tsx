import { act, fireEvent, render, screen } from '@testing-library/react';

import { EditorBgmPlayerProvider } from '@/components/organisms/bgm/context/EditorBgmPlayerContext';
import { BGM_LIST } from '@/components/organisms/bgm/data/bgmList';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import Preview from './Preview';

jest.mock('@/widgets/mainPoster/components/MainPosterPreview', () => ({
  MainPosterPreview: () => null,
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
    fireEvent.click(screen.getByRole('button', { name: '배경음악 켜기' }));
    expect(play).toHaveBeenCalledTimes(1);
    const [audio]: HTMLAudioElement[] = play.mock.contexts;
    act(() => {
      audio.dispatchEvent(new Event('play'));
    });
    expect(audio.getAttribute('src')).toBe(track.src);
    expect(audio.loop).toBe(true);
    expect(audio.volume).toBe(0.5);
    expect(screen.getByRole('button', { name: '배경음악 끄기' })).toBeVisible();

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
