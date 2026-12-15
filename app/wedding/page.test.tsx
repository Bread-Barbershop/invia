import { render, screen } from '@testing-library/react';

import WeddingPage, { metadata } from './page';

import type { ReactNode } from 'react';

jest.mock('@/features/session/components/DashboardShell', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <main>{children}</main>,
}));

describe('모바일 청첩장 안내', () => {
  it('무료 범위와 저장 위치를 본문에서 설명하고 처리방침에 연결한다', () => {
    render(<WeddingPage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: '무료 모바일 청첩장 만들기',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/제작, 저장, 공개, 공유까지 모두 무료/)
    ).toBeVisible();
    expect(screen.getByText(/초대장과 사진은 내 Google Drive/)).toBeVisible();
    expect(
      screen.getByRole('link', { name: '개인정보 처리방침' })
    ).toHaveAttribute('href', '/policy');
  });

  it('로그인 없이 웨딩 샘플과 웨딩 갤러리 주소로 이동할 수 있다', () => {
    render(<WeddingPage />);

    expect(screen.getByRole('link', { name: /클래식 모먼트/ })).toHaveAttribute(
      'href',
      '/showcase/showcase-0'
    );
    expect(
      screen.getByRole('link', { name: '웨딩 디자인 모두 보기' })
    ).toHaveAttribute('href', '/gallery?category=wedding');
  });

  it('검색 결과와 공유 카드가 웨딩 페이지의 주소를 사용한다', () => {
    expect(metadata.alternates?.canonical).toBe('/wedding');
    expect(metadata.openGraph?.url).toBe('/wedding');
  });
});
