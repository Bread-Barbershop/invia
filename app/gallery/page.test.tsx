import { render, screen } from '@testing-library/react';

import GalleryPage from './page';

import type { ReactNode } from 'react';

jest.mock('@/features/session/components/DashboardShell', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
jest.mock('./components/GalleryCategoryTabs', () => () => null);
jest.mock('./components/GallerySearchBar', () => () => null);
jest.mock('./components/GalleryTemplateGrid', () => () => null);

describe('갤러리 전체 템플릿 목록', () => {
  it('기본 갤러리에서 쇼케이스 상세 링크를 서버 렌더링한다', async () => {
    render(
      await GalleryPage({
        searchParams: Promise.resolve({ category: 'all', q: '  ' }),
      })
    );

    expect(
      screen.getByRole('link', { name: '12월의 마지막 병' })
    ).toHaveAttribute('href', '/showcase/showcase-60');
  });

  it.each([{ category: 'wedding' }, { q: '없는 디자인' }])(
    '분류나 검색이 적용된 화면에는 전체 링크를 반복하지 않는다 (%j)',
    async filter => {
      render(
        await GalleryPage({ searchParams: Promise.resolve(filter) })
      );

      expect(
        screen.queryByRole('region', { name: '템플릿 이름으로 보기' })
      ).not.toBeInTheDocument();
    }
  );

  it('예전 큰 글씨 매개변수는 기본 템플릿 목록을 숨기지 않는다', async () => {
    render(
      await GalleryPage({ searchParams: Promise.resolve({ largePrint: '1' }) })
    );

    expect(
      screen.getByRole('region', { name: '템플릿 이름으로 보기' })
    ).toBeInTheDocument();
  });
});
