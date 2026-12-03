import { render, screen } from '@testing-library/react';

import MobileHomeHero from './MobileHomeHero';

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
}));

const originalMatchMedia = window.matchMedia;

beforeAll(() => {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })) as unknown as typeof window.matchMedia;
});

afterAll(() => {
  window.matchMedia = originalMatchMedia;
});

describe('모바일 홈 문서 구조', () => {
  it('문서 제목(h1)은 하나이고, 초대장 검색어를 담는다', () => {
    render(<MobileHomeHero />);

    const headings = screen.getAllByRole('heading', { level: 1 });

    expect(headings).toHaveLength(1);
    // 화면에 보이는 글자는 그대로 두고, 읽어 주는 제목에만 검색어를 붙인다.
    expect(headings[0]).toHaveTextContent('우리의 이야기');
    expect(headings[0]).toHaveTextContent('무료로 만드는 모바일 청첩장·돌잔치 초대장');
  });

  it('대표 디자인 묶음과 둘러보기 묶음에 h2 제목이 있다', () => {
    render(<MobileHomeHero />);

    expect(
      screen.getByRole('heading', { level: 2, name: '대표 초대장 디자인' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: '인비아 둘러보기' })
    ).toBeInTheDocument();
  });
});
