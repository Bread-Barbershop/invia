import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import useEmblaCarousel from 'embla-carousel-react';

import type { CarouselCardItem } from './carouselTypes';

import CarouselBase from './CarouselBase';

jest.mock('embla-carousel-react');
jest.mock('./controller/CarouselController', () => () => null);
jest.mock('./CarouselTrack', () => ({
  __esModule: true,
  default: ({
    items,
    selectedIndex,
    onSelect,
  }: {
    items: Array<{ id: string }>;
    selectedIndex: number;
    onSelect: jest.Mock;
  }) => (
    <div>
      {items.map((item, index) => (
        <button
          key={item.id}
          aria-pressed={selectedIndex === index}
          onClick={() => onSelect(index)}
        >
          {item.id}
        </button>
      ))}
    </div>
  ),
}));

let selectedIndex = 0;
let emblaInitialized = false;
const listeners = new Map<string, Set<() => void>>();
const mockEmblaApi = {
  selectedScrollSnap: () => selectedIndex,
  on: jest.fn((event: string, listener: () => void) => {
    const eventListeners = listeners.get(event) ?? new Set<() => void>();
    eventListeners.add(listener);
    listeners.set(event, eventListeners);
  }),
  off: jest.fn((event: string, listener: () => void) => {
    listeners.get(event)?.delete(listener);
  }),
  reInit: jest.fn(() => {
    listeners.get('reInit')?.forEach(listener => listener());
  }),
  scrollTo: jest.fn((index: number) => {
    selectedIndex = index;
    listeners.get('select')?.forEach(listener => listener());
  }),
  slideNodes: () => [],
};

function item(id: string, image = `/${id}.jpg`): CarouselCardItem {
  return { id, image, alt: id };
}

describe('CarouselBase', () => {
  beforeEach(() => {
    selectedIndex = 0;
    emblaInitialized = false;
    listeners.clear();
    jest.clearAllMocks();
    jest.mocked(useEmblaCarousel).mockImplementation(options => {
      if (!emblaInitialized) {
        selectedIndex = options?.startIndex ?? 0;
        emblaInitialized = true;
      }
      return [
        jest.fn(),
        mockEmblaApi as unknown as ReturnType<typeof useEmblaCarousel>[1],
      ];
    });
  });

  it('이미지와 메타데이터가 갱신되어도 캐러셀을 다시 초기화하거나 이동하지 않는다', async () => {
    const user = userEvent.setup();
    const initialItems = [item('a'), item('b'), item('c')];
    const view = render(<CarouselBase items={initialItems} startIndex={2} />);
    expect(screen.getByRole('button', { name: 'c' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await user.click(screen.getByRole('button', { name: 'b' }));

    jest.mocked(mockEmblaApi.reInit).mockClear();
    jest.mocked(mockEmblaApi.scrollTo).mockClear();
    view.rerender(
      <CarouselBase
        items={[
          { ...item('a', '/resolved-a.jpg'), alt: 'resolved A' },
          { ...item('b', '/resolved-b.jpg'), alt: 'resolved B' },
          { ...item('c', '/resolved-c.jpg'), alt: 'resolved C' },
        ]}
        startIndex={0}
      />
    );

    expect(mockEmblaApi.reInit).not.toHaveBeenCalled();
    expect(mockEmblaApi.scrollTo).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'b' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('선택한 카드가 삭제되면 같은 슬롯을 유지한다', async () => {
    const user = userEvent.setup();
    const view = render(
      <CarouselBase items={[item('a'), item('b'), item('c')]} startIndex={2} />
    );

    await user.click(screen.getByRole('button', { name: 'a' }));
    jest.mocked(mockEmblaApi.reInit).mockClear();
    jest.mocked(mockEmblaApi.scrollTo).mockClear();
    view.rerender(
      <CarouselBase items={[item('b'), item('c')]} startIndex={1} />
    );

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'b' })).toHaveAttribute(
        'aria-pressed',
        'true'
      )
    );
    expect(mockEmblaApi.reInit).toHaveBeenCalledTimes(1);
    expect(mockEmblaApi.scrollTo).toHaveBeenCalledWith(0, true);
  });

  it('카드 순서가 바뀌면 이전에 선택한 ID를 유지한다', async () => {
    const user = userEvent.setup();
    const view = render(
      <CarouselBase items={[item('a'), item('b'), item('c')]} startIndex={1} />
    );

    await user.click(screen.getByRole('button', { name: 'b' }));
    jest.mocked(mockEmblaApi.reInit).mockClear();
    jest.mocked(mockEmblaApi.scrollTo).mockClear();
    view.rerender(
      <CarouselBase items={[item('b'), item('c'), item('a')]} startIndex={2} />
    );

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'b' })).toHaveAttribute(
        'aria-pressed',
        'true'
      )
    );
    expect(mockEmblaApi.reInit).toHaveBeenCalledTimes(1);
    expect(mockEmblaApi.scrollTo).toHaveBeenCalledWith(0, true);
  });
});
