import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import userEvent from '@testing-library/user-event';

import NotFound from './not-found';

jest.mock('next/navigation', () => ({
  usePathname: () => '/없는-주소',
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

jest.mock('@/features/session/components/PublicSessionProvider', () => ({
  PublicSessionProvider: ({ children }: { children: ReactNode }) =>
    children,
  usePublicSession: () => ({
    isLoggedIn: false,
    failed: false,
    checkSession: async () => false,
    setSession: () => undefined,
  }),
}));

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      addListener: jest.fn(),
      removeListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }),
  });
});

function hrefsOf(name: RegExp) {
  return screen
    .getAllByRole('link', { name })
    .map(link => link.getAttribute('href'));
}

it('404 화면에서 갤러리·제작·FAQ·홈으로 이동할 수 있다', () => {
  render(<NotFound />);

  expect(hrefsOf(/초대장 갤러리 둘러보기/)).toContain('/gallery');
  expect(hrefsOf(/데스크톱에서 초대장 만들기/)).toContain('/editor');
  expect(hrefsOf(/FAQ 살펴보기/)).toContain('/faq');
  expect(hrefsOf(/홈으로 돌아가기/)).toContain('/');
});

it('404 헤더 메뉴는 다른 화면과 같은 내비게이션을 보여준다', () => {
  render(<NotFound />);

  const header = screen.getByRole('banner');
  expect(header).toHaveTextContent('Create');
  expect(header).toHaveTextContent('Gallery');
  expect(header).toHaveTextContent('FAQ');
});

it('404 헤더에서도 로그인 상태에 따라 Supporters·Login으로 이동할 수 있다', () => {
  render(<NotFound />);

  const header = screen.getByRole('banner');
  expect(header).toHaveTextContent('Supporters');
  expect(
    screen.getByRole('button', { name: 'Login' })
  ).toBeInTheDocument();
});

it('404 헤더는 좁은 화면에서도 메뉴 버튼으로 같은 내비게이션을 연다', async () => {
  const user = userEvent.setup();
  render(<NotFound />);

  const toggle = screen.getByRole('button', { name: '메뉴' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await user.click(toggle);

  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const navigation = screen.getByRole('navigation', { name: '주 메뉴' });
  expect(navigation).toHaveTextContent('Gallery');
});

it('줄바꿈으로 나뉜 안내 문장을 복사해도 문장 사이가 붙지 않는다', () => {
  render(<NotFound />);

  const description = screen.getByText(/주소가 변경되었거나/);
  expect(description.textContent).toContain('찾을 수 없습니다. 주소가');
});
