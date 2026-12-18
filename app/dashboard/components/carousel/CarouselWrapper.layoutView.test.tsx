/** @jest-environment jsdom */

import { render, screen } from '@testing-library/react';

import CarouselWrapper from './CarouselWrapper';
import { sourceInvitation } from './fixtures/dashboardCopyInvitations';

const mockRouter = { push: jest.fn(), replace: jest.fn(), refresh: jest.fn() };
jest.mock('next/navigation', () => ({ useRouter: () => mockRouter }));

jest.mock('@/shared/hooks/useToast', () => ({
  useToast: () => ({ success: jest.fn(), error: jest.fn() }),
}));

const mockEmblaApi = {
  selectedScrollSnap: () => 0,
  on: jest.fn(),
  off: jest.fn(),
  reInit: jest.fn(),
  scrollTo: jest.fn(),
};
jest.mock('embla-carousel-react', () => ({
  __esModule: true,
  default: () => [jest.fn(), mockEmblaApi],
}));

function mockViewportMatches(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      addListener: jest.fn(),
      removeListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
}

describe('대시보드 레이아웃 선택', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn() as unknown as typeof fetch;
    jest.spyOn(window, 'Image').mockImplementation(() => {
      const image = document.createElement('img');
      queueMicrotask(() => image.dispatchEvent(new Event('load')));
      return image;
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
    // @ts-expect-error jsdom에는 matchMedia가 없어 되돌리기 위해 지운다.
    delete window.matchMedia;
  });

  it('데스크톱 캐러셀을 별도 스크롤 영역 없이 표시한다', () => {
    mockViewportMatches(true);

    const { container } = render(
      <CarouselWrapper initialInvites={[]} loadOnMount={false} />
    );

    expect(
      container.querySelector('[data-dashboard-desktop-view]')
    ).toHaveClass('hidden', 'min-[1340px]:contents');
    expect(
      container.querySelector('[data-dashboard-mobile-view]')
    ).not.toBeInTheDocument();
    expect(screen.getByText('아직 만든 초대장이 없어요.')).toBeInTheDocument();
  });

  it('1340px 미만에서는 캐러셀 대신 모바일 목록을 그린다', async () => {
    mockViewportMatches(false);

    const { container } = render(
      <CarouselWrapper
        initialInvites={[sourceInvitation]}
        loadOnMount={false}
      />
    );

    expect(
      container.querySelector('[data-dashboard-mobile-view]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-dashboard-desktop-view]')
    ).not.toBeInTheDocument();

    expect(await screen.findByText(sourceInvitation.name)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: `${sourceInvitation.name} 삭제` })
    ).toBeInTheDocument();
  });

  it('모바일에서도 저장한 초대장이 없으면 빈 안내를 그린다', () => {
    mockViewportMatches(false);

    render(<CarouselWrapper initialInvites={[]} loadOnMount={false} />);

    expect(screen.getByText('아직 만든 초대장이 없어요.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /무료로 제작하기/ })).toHaveAttribute(
      'href',
      '/editor'
    );
  });
});
