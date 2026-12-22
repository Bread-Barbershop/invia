import { act, fireEvent, render, screen } from '@testing-library/react';

import { CurtainAlbum, LightAlbum, PrintAlbum } from './GalleryAlbum';
import SquareGallery from './SquareGallery';

jest.mock('./GalleryImage', () => ({
  GalleryImage: ({ alt }: { alt: string }) => (
    <span role="img" aria-label={alt} />
  ),
}));

const photos = Array.from({ length: 12 }, (_, i) => `/photo-${i}.jpg`);
const button = (name: string) => screen.getByRole('button', { name });

describe('기본 3×3', () => {
  it('처음에는 9장만 표시하고 추가 사진의 원본 순서로 팝업을 연다', () => {
    const open = jest.fn();
    render(<SquareGallery preview={photos} ratio="4:3" imageClick={open} />);
    expect(screen.getAllByRole('button', { name: /크게 보기/ })).toHaveLength(
      9
    );
    expect(screen.getAllByRole('img', { hidden: true })).toHaveLength(9);
    const more = button('사진 3장 더 보기');
    expect(more).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(more);
    expect(screen.getAllByRole('button', { name: /크게 보기/ })).toHaveLength(
      12
    );
    fireEvent.keyDown(button('갤러리 사진 10 / 12 크게 보기'), {
      key: 'Enter',
    });
    expect(open).toHaveBeenCalledWith(9);
    fireEvent.click(button('사진 접기'));
    expect(
      screen.queryByRole('button', { name: /사진 10 / })
    ).not.toBeInTheDocument();
  });

  it.each([1, 5, 9])(
    '%i장에서는 사진을 복제하지 않고 더 보기를 생략한다',
    count => {
      render(<SquareGallery preview={photos.slice(0, count)} ratio="1:1" />);
      expect(screen.getAllByRole('img')).toHaveLength(count);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    }
  );
});

describe('사진 앨범 전환', () => {
  it.each([LightAlbum, CurtainAlbum, PrintAlbum])(
    '%p는 양방향으로 순환하고 현재 사진만 열 수 있다',
    Album => {
      const open = jest.fn();
      const { rerender } = render(
        <Album preview={photos} ratio="3:4" imageClick={open} />
      );
      expect(screen.getAllByRole('button', { name: /크게 보기/ })).toHaveLength(
        1
      );
      fireEvent.click(button('이전 사진'));
      fireEvent.keyDown(button('갤러리 사진 12 / 12 크게 보기'), { key: ' ' });
      expect(open).toHaveBeenCalledWith(11);
      fireEvent.click(button('다음 사진'));
      expect(button('갤러리 사진 1 / 12 크게 보기')).toBeInTheDocument();
      fireEvent.click(button('이전 사진'));
      rerender(<Album preview={photos.slice(0, 1)} ratio="3:4" isAutoPlay />);
      expect(
        screen.getByRole('img', { name: '갤러리 사진 1 / 1' })
      ).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    }
  );

  it('5초마다 넘기고 직접 조작하면 멈췄다가 재생할 수 있다', () => {
    jest.useFakeTimers();
    try {
      render(<LightAlbum preview={photos} ratio="1:1" isAutoPlay />);
      act(() => jest.advanceTimersByTime(5000));
      expect(
        screen.getByRole('img', { name: '갤러리 사진 2 / 12' })
      ).toBeInTheDocument();
      fireEvent.click(button('다음 사진'));
      act(() => jest.advanceTimersByTime(10000));
      expect(
        screen.getByRole('img', { name: '갤러리 사진 3 / 12' })
      ).toBeInTheDocument();
      fireEvent.click(button('사진 자동 재생'));
      act(() => jest.advanceTimersByTime(5000));
      expect(
        screen.getByRole('img', { name: '갤러리 사진 4 / 12' })
      ).toBeInTheDocument();
      fireEvent.click(button('사진 자동 재생 일시정지'));
    } finally {
      jest.useRealTimers();
    }
  });

  it('편집기에서 자동 재생을 다시 켜면 현재 사진에서 재개한다', () => {
    const { rerender } = render(
      <LightAlbum preview={photos} ratio="1:1" isAutoPlay />
    );
    fireEvent.click(button('다음 사진'));
    expect(button('사진 자동 재생')).toBeInTheDocument();
    rerender(<LightAlbum preview={photos} ratio="1:1" isAutoPlay={false} />);
    rerender(<LightAlbum preview={photos} ratio="1:1" isAutoPlay />);
    expect(button('사진 자동 재생 일시정지')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: '갤러리 사진 2 / 12' })
    ).toBeInTheDocument();
  });

  it('동작 줄이기에서는 수동 넘김만 지원한다', () => {
    const original = window.matchMedia;
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    try {
      render(<PrintAlbum preview={photos} ratio="1:1" isAutoPlay />);
      expect(
        screen.queryByRole('button', { name: /자동 재생/ })
      ).not.toBeInTheDocument();
      fireEvent.click(button('다음 사진'));
      expect(
        screen.getByRole('img', { name: '갤러리 사진 2 / 12' })
      ).toBeInTheDocument();
    } finally {
      window.matchMedia = original;
    }
  });
});
