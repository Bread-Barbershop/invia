/** @jest-environment jsdom */

import { render, screen } from '@testing-library/react';

import DashboardInvitationsFallback from './DashboardInvitationsFallback';

jest.mock('../carousel/DashboardCarouselSkeleton', () => ({
  __esModule: true,
  default: () => <div data-desktop-skeleton />,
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

describe('대시보드 로딩 자리', () => {
  afterEach(() => {
    // @ts-expect-error jsdom에는 matchMedia가 없어 되돌리기 위해 지운다.
    delete window.matchMedia;
  });

  it('데스크톱 폭에서는 캐러셀 스테이지 뼈대를 쓴다', () => {
    mockViewportMatches(true);
    const { container } = render(<DashboardInvitationsFallback />);

    expect(
      container.querySelector('[data-desktop-skeleton]')?.parentElement
    ).toHaveClass('hidden', 'min-[1340px]:contents');
    expect(
      container.querySelector('[data-mobile-dashboard-skeleton]')
    ).not.toBeInTheDocument();
  });

  it('1340px 미만에서는 목록 뼈대를 쓴다', () => {
    mockViewportMatches(false);
    const { container } = render(<DashboardInvitationsFallback />);

    expect(
      container.querySelector('[data-mobile-dashboard-skeleton]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-desktop-skeleton]')
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
