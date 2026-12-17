import { render, screen } from '@testing-library/react';

import type { EditorBlock } from '@/shared/types/block';

import { VideoPreview } from './VideoPreview';

import type { ReactNode } from 'react';

jest.mock('../wrapper/MiddlePreviewWrapper', () => ({
  MiddlePreviewWrapper: ({ children }: { children: ReactNode }) => children,
}));

it('썸네일이 없어도 작성자에게만 입력 안내를 보이고 하객은 영상을 재생할 수 있다', () => {
  const block: EditorBlock<'video'> = {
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
    },
  };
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
});
