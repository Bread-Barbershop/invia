import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import userEvent from '@testing-library/user-event';

import NotFound from './not-found';

jest.mock('next/navigation', () => ({
  usePathname: () => '/없는-주소',
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

jest.mock('@/features/session/components/PublicSessionProvider', () => ({
  PublicSessionProvider: ({ children }: { children: ReactNode }) => children,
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

const QUICK_LINKS = [
  { label: '초대장 갤러리 둘러보기', href: '/gallery' },
  { label: '데스크톱에서 초대장 만들기', href: '/editor' },
  { label: 'FAQ 살펴보기', href: '/faq' },
  { label: '홈으로 돌아가기', href: '/' },
] as const;

it.each(QUICK_LINKS)(
  '404 본문 카드 $label 링크는 제목만 접근성 이름으로 읽는다',
  ({ label, href }) => {
    render(<NotFound />);

    const link = screen.getByRole('link', { name: label });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('aria-label', label);
  }
);

it('404 본문 카드의 시각적 설명문은 그대로 보인다', () => {
  render(<NotFound />);

  expect(
    screen.getByText('디자인을 미리 보고 마음에 드는 초대장을 골라보세요.')
  ).toBeInTheDocument();
  expect(
    screen.getByText('Invia 메인 페이지로 이동합니다.')
  ).toBeInTheDocument();
});

it('로카피라이트는 공백이 살아 있는 완전한 문장으로 읽힌다', () => {
  render(<NotFound />);

  const year = new Date().getFullYear();
  // 화면 낭독기·추출 도구가 읽는 문구는 한 문장으로 준다. ("© 2026Invia" 방지)
  expect(
    screen.getByText(`© ${year} Invia. All rights reserved.`)
  ).toBeInTheDocument();
});

it('404 헤더 메뉴는 다른 화면과 같은 내비게이션을 보여준다', () => {
  render(<NotFound />);

  const header = screen.getByRole('banner');
  expect(header).toHaveTextContent('초대장 만들기');
  expect(header).toHaveTextContent('디자인 둘러보기');
  expect(header).toHaveTextContent('자주 묻는 질문');
});

it('404 헤더는 Supporters를 표시하지 않고 로그인 상태에 따라 Login을 제공한다', () => {
  render(<NotFound />);

  const header = screen.getByRole('banner');
  expect(header).not.toHaveTextContent('Supporters');
  // JSDOM은 반응형 CSS를 적용하지 않아 한 버튼 안의 두 레이블을 모두 읽는다.
  const login = screen.getByRole('button', { name: /로그인/ });
  expect(login).toHaveTextContent('로그인');
});

it('404 헤더는 좁은 화면에서도 메뉴 버튼으로 같은 내비게이션을 연다', async () => {
  const user = userEvent.setup();
  render(<NotFound />);

  const toggle = screen.getByRole('button', { name: '메뉴' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await user.click(toggle);

  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const navigation = screen.getByRole('navigation', { name: '주 메뉴' });
  expect(navigation).toHaveTextContent('디자인 둘러보기');
  expect(navigation).toHaveTextContent('디자인 둘러보기');
  expect(navigation).toHaveTextContent('초대장 만들기');
  expect(navigation).toHaveTextContent('자주 묻는 질문');
  expect(navigation.querySelector('a[href="/policy"]')).toHaveTextContent(
    '개인정보 처리방침'
  );
  await user.keyboard('{Escape}');
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(toggle).toHaveFocus();
});

it('줄바꿈으로 나뉜 안내 문장을 복사해도 문장 사이가 붙지 않는다', () => {
  render(<NotFound />);

  const description = screen.getByText(/주소가 변경되었거나/);
  expect(description.textContent).toContain('찾을 수 없습니다. 주소가');
});
