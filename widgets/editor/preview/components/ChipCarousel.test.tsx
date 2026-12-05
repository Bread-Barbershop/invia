import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import ChipCarousel from './ChipCarousel';

const mockEmblaApi = {
  canScrollPrev: () => false,
  canScrollNext: () => false,
  on: jest.fn(),
  off: jest.fn(),
  slideNodes: jest.fn(),
  containerNode: jest.fn(),
  scrollProgress: () => 0.3,
  scrollSnapList: () => [0, 0.25, 0.5, 0.75, 1],
  scrollTo: jest.fn(),
};

jest.mock('embla-carousel-react', () => () => [null, mockEmblaApi]);

describe('ChipCarousel', () => {
  it.each([
    { top: 90, snapIndex: 1 },
    { top: 235, snapIndex: 2 },
    { top: 150, snapIndex: null },
  ])(
    '세로 목록에서 항목 위치가 $top이면 가장 가까운 스크롤 위치 $snapIndex를 사용한다',
    ({ top, snapIndex }) => {
      jest.clearAllMocks();
      render(
        <ChipCarousel options={{ axis: 'y' }}>
          <div>
            <button type="button">D-Day</button>
          </div>
        </ChipCarousel>
      );
      const button = screen.getByRole('button', { name: 'D-Day' });
      const slide = button.parentElement!;
      const track = slide.parentElement!;
      const viewport = track.parentElement!;
      mockEmblaApi.containerNode.mockReturnValue(track);
      mockEmblaApi.slideNodes.mockReturnValue([slide]);
      Object.defineProperty(viewport, 'clientHeight', { value: 160 });
      Object.defineProperty(track, 'scrollHeight', { value: 360 });
      jest
        .spyOn(viewport, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, 100, 100, 160));
      jest
        .spyOn(slide, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, top, 100, 40));

      fireEvent.click(button);

      if (snapIndex === null) {
        expect(mockEmblaApi.scrollTo).not.toHaveBeenCalled();
      } else {
        expect(mockEmblaApi.scrollTo).toHaveBeenCalledWith(
          snapIndex,
          undefined
        );
      }
    }
  );
});
