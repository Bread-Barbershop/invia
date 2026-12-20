import { fireEvent, render, screen } from '@testing-library/react';

import type { EditorBlock } from '@/shared/types/block';

import { VideoPreview } from './VideoPreview';

import type { ReactNode } from 'react';

const createVideoBlock = (
  props: Partial<EditorBlock<'video'>['props']> = {}
): EditorBlock<'video'> => ({
  id: 'video',
  type: 'wedding',
  component: 'video',
  props: {
    title: '동영상',
    ratio: '1:1',
    checkedSubTitle: true,
    subTitle: 'VIDEO',
    videoUrl: 'https://youtu.be/abcdefghijk',
    checkThumbnail: true,
    image: [],
    ...props,
  },
});

jest.mock('../wrapper/MiddlePreviewWrapper', () => ({
  MiddlePreviewWrapper: ({ children }: { children: ReactNode }) => children,
}));

it('썸네일이 없어도 작성자에게만 입력 안내를 보이고 하객은 영상을 재생할 수 있다', () => {
  const block = createVideoBlock();
  const { rerender } = render(<VideoPreview blockInfo={block} className="" />);
  expect(screen.getByText('썸네일을 업로드해 주세요.')).toBeVisible();

  rerender(<VideoPreview blockInfo={block} className="" isGuestPage />);
  expect(screen.queryByText('썸네일을 업로드해 주세요.')).toBeNull();
  expect(screen.getByTitle('동영상 플레이어')).toHaveAttribute(
    'src',
    expect.stringContaining(
      'https://www.youtube-nocookie.com/embed/abcdefghijk'
    )
  );
  expect(screen.getByTitle('동영상 플레이어').getAttribute('src')).not.toMatch(
    /autoplay|mute/
  );
});

it('썸네일 기능이 꺼져 있으면 자동 재생 없이 영상을 표시한다', () => {
  const block = createVideoBlock({ checkThumbnail: false });

  render(<VideoPreview blockInfo={block} className="" />);

  expect(screen.getByTitle('동영상 플레이어')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/abcdefghijk?playsinline=1&rel=0'
  );
});

it('썸네일을 누르면 음소거 자동 재생을 요청하고 URL·모드 변경 시 선택을 초기화한다', async () => {
  const block = createVideoBlock({
    image: ['https://example.com/thumbnail.jpg'],
  });
  const { rerender } = render(
    <VideoPreview blockInfo={block} className="" isGuestPage />
  );

  fireEvent.click(await screen.findByTitle('동영상 재생하기'));
  expect(await screen.findByTitle('동영상 플레이어')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/abcdefghijk?playsinline=1&rel=0&autoplay=1&mute=1'
  );

  const changedVideoBlock: EditorBlock<'video'> = {
    ...block,
    props: { ...block.props, videoUrl: 'https://youtu.be/lmnopqrstuv' },
  };
  rerender(
    <VideoPreview blockInfo={changedVideoBlock} className="" isGuestPage />
  );

  expect(screen.queryByTitle('동영상 플레이어')).toBeNull();
  fireEvent.click(await screen.findByTitle('동영상 재생하기'));
  expect(await screen.findByTitle('동영상 플레이어')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/lmnopqrstuv?playsinline=1&rel=0&autoplay=1&mute=1'
  );

  const withoutThumbnailMode: EditorBlock<'video'> = {
    ...changedVideoBlock,
    props: { ...changedVideoBlock.props, checkThumbnail: false },
  };
  rerender(
    <VideoPreview blockInfo={withoutThumbnailMode} className="" isGuestPage />
  );
  expect(screen.getByTitle('동영상 플레이어')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/lmnopqrstuv?playsinline=1&rel=0'
  );

  rerender(
    <VideoPreview blockInfo={changedVideoBlock} className="" isGuestPage />
  );
  expect(screen.queryByTitle('동영상 플레이어')).toBeNull();
  expect(await screen.findByTitle('동영상 재생하기')).toBeVisible();
});
