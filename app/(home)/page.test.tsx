import { render, screen } from '@testing-library/react';

import Home from './page';

import type { ReactNode } from 'react';

jest.mock('@/features/session/components/DashboardShell', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
jest.mock('./components/Cta', () => () => null);
jest.mock('./components/HomeShowcaseCarousel', () => () => null);
jest.mock('./components/MobileHomeHero', () => () => null);

it('두 화면에서 읽을 공용 h1을 반응형으로 숨기는 영역 밖에 하나 둔다', () => {
  render(<Home />);

  const heading = screen.getByRole('heading', {
    level: 1,
    name: /무료로 만드는 모바일 청첩장·돌잔치 초대장/,
  });

  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(heading.closest('[data-home-variant]')).toBeNull();
});
