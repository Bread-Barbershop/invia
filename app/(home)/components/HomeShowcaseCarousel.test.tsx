import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import useEmblaCarousel from 'embla-carousel-react';

import { dashboardCarouselLayout } from '@/app/dashboard/components/carousel/carouselLayout';
import ShowcasePreviewProvider from '@/features/showcase/components/ShowcasePreviewProvider';

import HomeShowcaseCarousel from './HomeShowcaseCarousel';
import { showcaseItems } from './showcaseItems';

const mockScroll = { play: jest.fn(), stop: jest.fn() };
const mockApi = {
  on: jest.fn(),
  off: jest.fn(),
  plugins: () => ({ autoScroll: mockScroll }),
  scrollSnapList: () => [0, 1],
  selectedScrollSnap: () => 0,
  scrollPrev: jest.fn(),
  scrollNext: jest.fn(),
};
jest.mock('embla-carousel-react', () => ({
  __esModule: true,
  default: jest.fn(() => [undefined, mockApi]),
}));

function renderShowcase() {
  render(
    <ShowcasePreviewProvider>
      <HomeShowcaseCarousel items={showcaseItems.slice(0, 2)} />
    </ShowcasePreviewProvider>
  );
  return screen.getByRole('button', {
    name: '어반 모노크롬 웨딩 초대장 미리보기',
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});

it('쇼케이스 영역은 문서 구조상 “대표 초대장 디자인” 제목으로 묶인다', () => {
  renderShowcase();

  expect(
    screen.getByRole('region', { name: '대표 초대장 디자인' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { level: 2, name: '대표 초대장 디자인' })
  ).toBeInTheDocument();
});

it('쇼케이스는 선택된 카드 없이 흐르고, 카드에서 포인터를 떼면 이동을 재개한다', () => {
  const card = renderShowcase();
  expect(card).not.toHaveAttribute('aria-pressed');
  expect(
    screen.queryByRole('button', { name: '초대장 복사' })
  ).not.toBeInTheDocument();
  expect(mockScroll.play).toHaveBeenCalledTimes(1);
  fireEvent.pointerOver(card);
  expect(mockScroll.stop).toHaveBeenCalledTimes(1);
  fireEvent.pointerOut(card, { relatedTarget: document.body });
  expect(mockScroll.play).toHaveBeenCalledTimes(2);
});

it('쇼케이스 탐색 컨트롤에는 앞뒤 화살표와 자동 넘김 토글이 있다', () => {
  renderShowcase();
  const previous = screen.getByRole('button', { name: '이전 초대장 디자인' });
  const next = screen.getByRole('button', { name: '다음 초대장 디자인' });
  const toggle = screen.getByRole('button', { name: '자동 넘김' });
  const controls = previous.parentElement!;
  expect(within(controls).getAllByRole('button')).toEqual([
    previous,
    toggle,
    next,
  ]);
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
});

it('자동 넘김 토글로 흐름을 멈추고 다시 재생한다', async () => {
  const user = userEvent.setup();
  renderShowcase();
  const toggle = screen.getByRole('button', { name: '자동 넘김' });
  expect(mockScroll.play).toHaveBeenCalledTimes(1);

  await user.click(toggle);
  expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(mockScroll.stop).toHaveBeenCalledTimes(1);

  await user.click(toggle);
  expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(mockScroll.play).toHaveBeenCalledTimes(2);
});

it('멈춘 뒤에는 카드에서 포인터를 떼도 다시 흐르지 않는다', async () => {
  const user = userEvent.setup();
  const card = renderShowcase();
  const toggle = screen.getByRole('button', { name: '자동 넘김' });

  await user.click(toggle);
  const playCount = mockScroll.play.mock.calls.length;
  fireEvent.pointerOver(card);
  fireEvent.pointerOut(card, { relatedTarget: document.body });

  expect(mockScroll.play).toHaveBeenCalledTimes(playCount);
  expect(toggle).toHaveAttribute('aria-pressed', 'true');
});

it('화살표에 포인터를 올려도 자동 넘김은 멈추지 않는다', () => {
  renderShowcase();
  fireEvent.pointerOver(
    screen.getByRole('button', { name: '이전 초대장 디자인' })
  );
  expect(mockScroll.stop).not.toHaveBeenCalled();
});

it('키보드로 토글을 눌러도 멈춤 상태가 유지된다', async () => {
  const user = userEvent.setup();
  renderShowcase();
  await user.tab();
  await user.tab();
  await user.tab();
  await user.tab();
  const toggle = screen.getByRole('button', { name: '자동 넘김' });
  expect(toggle).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(toggle).toHaveAttribute('aria-pressed', 'true');
});

it('지금 몇 번째 카드인지 보여 준다', () => {
  renderShowcase();
  const indicator = document.querySelector(
    'section[aria-labelledby="home-showcase-title"] .tabular-nums'
  );
  expect(indicator).toHaveTextContent('1 / 2');
});

it('좌우 화살표를 누르면 해당 방향으로 이동한다', () => {
  renderShowcase();
  fireEvent.click(screen.getByRole('button', { name: '이전 초대장 디자인' }));
  expect(mockApi.scrollPrev).toHaveBeenCalledWith(false);
  expect(mockApi.scrollNext).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: '다음 초대장 디자인' }));
  expect(mockApi.scrollNext).toHaveBeenCalledWith(false);
  expect(mockApi.scrollPrev).toHaveBeenCalledTimes(1);
});

it('첫 카드의 중앙 정렬용 여백 없이 모든 카드 뒤에 같은 순환 간격을 둔다', () => {
  renderShowcase();
  const [options] = jest.mocked(useEmblaCarousel).mock.calls[0];
  expect(options?.loop).toBe(true);
  expect(options?.align ?? 'center').toBe('center');
  const cards = screen.getAllByRole('button', {
    name: /초대장 미리보기$/,
  });
  expect(cards).toHaveLength(2);
  for (const card of cards) {
    expect(card.style.marginInlineStart).toBe('');
    expect(card).toHaveStyle({
      marginInlineEnd: dashboardCarouselLayout.trackGap,
    });
  }
  expect(cards[0].parentElement?.style.gap).toBe('');
});

it.each(['클릭', 'Enter'])(
  '%s하면 해당 초대장을 열고 미리보는 동안 이동을 멈춘다',
  async input => {
    const user = userEvent.setup();
    const card = renderShowcase();
    if (input === '클릭') {
      await user.click(card);
    } else {
      await user.tab();
      await user.tab();
      expect(card).toHaveFocus();
      await user.keyboard('{Enter}');
    }
    expect(screen.getByTitle('어반 모노크롬 초대장 내용')).toHaveAttribute(
      'src',
      '/showcase/showcase-1'
    );
    expect(mockScroll.stop).toHaveBeenCalled();
    const playCount = mockScroll.play.mock.calls.length;
    fireEvent.pointerOut(card, { relatedTarget: document.body });
    expect(mockScroll.play).toHaveBeenCalledTimes(playCount);
  }
);
