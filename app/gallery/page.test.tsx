import { render, screen, within } from '@testing-library/react';

import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';

import GalleryPage from './page';

import type { ReactNode } from 'react';

jest.mock('server-only', () => ({}));
jest.mock('@/features/session/components/DashboardShell', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
jest.mock('./components/GalleryCategoryTabs', () => () => null);
jest.mock('./components/GallerySearchBar', () => () => null);
jest.mock('./components/GalleryTemplateGrid', () => () => null);

describe('갤러리 전체 템플릿 목록', () => {
  async function renderPage(
    searchParams: Record<string, string | string[] | undefined>
  ) {
    render(await GalleryPage({ searchParams: Promise.resolve(searchParams) }));
  }

  it('기본 갤러리에서 쇼케이스 상세 링크를 서버 렌더링한다', async () => {
    await renderPage({ category: 'all', q: '  ' });

    expect(
      screen.getByRole('link', { name: '12월의 마지막 병' })
    ).toHaveAttribute('href', '/showcase/showcase-60');
  });

  it.each([
    { category: 'wedding', q: '없는 디자인' },
    { q: '없는 디자인' },
  ])(
    '검색이 있으면 목록을 표시하지 않는다 (%j)',
    async filter => {
      await renderPage(filter);

      expect(
        screen.queryByRole('region', { name: '템플릿 이름으로 보기' })
      ).not.toBeInTheDocument();
    }
  );

  it('유효한 분류에서는 해당 분류 템플릿 이름·설명·상세 링크만 서버 렌더링한다', async () => {
    const wedding = SHOWCASE_INVITATIONS.find(
      design => design.type === 'wedding'
    )!;
    const birthday = SHOWCASE_INVITATIONS.find(
      design => design.type === 'birthday'
    )!;
    await renderPage({ category: 'wedding' });

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: '무료 모바일 청첩장 만들기',
      })
    ).toBeVisible();
    expect(
      screen.getByText(
        '예식 정보와 사진을 담아 무료 모바일 청첩장을 만들어 보세요.'
      )
    ).toBeVisible();

    const weddingIndex = screen.getByRole('region', { name: /웨딩/ });
    expect(
      within(weddingIndex).getByRole('link', { name: wedding.name })
    ).toHaveAttribute('href', `/showcase/${wedding.id}`);
    expect(within(weddingIndex).getByText(wedding.description)).toBeVisible();
    expect(
      screen.queryByRole('link', { name: birthday.name })
    ).not.toBeInTheDocument();
  });

  it('알 수 없는 분류는 기존 빈 필터 화면을 유지하고 템플릿 링크를 추가하지 않는다', async () => {
    await renderPage({ category: 'constructor' });

    expect(
      screen.getByRole('heading', { level: 1, name: '초대장 갤러리' })
    ).toBeVisible();
    expect(
      screen.queryByRole('region', { name: '템플릿 이름으로 보기' })
    ).not.toBeInTheDocument();
  });

  it('예전 큰 글씨 매개변수는 기본 템플릿 목록을 숨기지 않는다', async () => {
    await renderPage({ largePrint: '1' });

    expect(
      screen.getByRole('region', { name: '템플릿 이름으로 보기' })
    ).toBeInTheDocument();
  });
});
