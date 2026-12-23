import { render, screen, within } from '@testing-library/react';

import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';
import { SERVICE_NAME } from '@/shared/config/seo';

import GalleryPage, { generateMetadata } from './page';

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

  it('개인 모음과 공유 모음은 검색 색인에서 제외하고 전체 목록을 숨긴다', async () => {
    const params = { picks: 'showcase-0,showcase-1' };
    const metadata = await generateMetadata({
      searchParams: Promise.resolve(params),
    });
    expect(metadata.robots).toEqual({ index: false, follow: true });
    await renderPage(params);
    expect(screen.queryByText('클래식 모먼트')).toBeNull();
  });

  it.each([
    {
      category: undefined,
      seoTitle: '무료 모바일 초대장 만들기',
      heading: '초대장 갤러리',
    },
    {
      category: 'wedding',
      seoTitle: '무료 모바일 청첩장 만들기',
      heading: '모바일 청첩장',
    },
    {
      category: 'birthday',
      seoTitle: '무료 생일 초대장 만들기',
      heading: '생일 초대장',
    },
    {
      category: 'seminar',
      seoTitle: '무료 세미나 초대장 만들기',
      heading: '세미나 초대장',
    },
    {
      category: 'firstBirthday',
      seoTitle: '무료 돌잔치 초대장 만들기',
      heading: '돌잔치 초대장',
      intro: '아이의 첫 생일을 함께 기억할 특별한 초대장을 만들어 보세요.',
    },
    {
      category: 'bridalShower',
      seoTitle: '무료 브라이덜샤워 초대장 만들기',
      heading: '브라이덜샤워 초대장',
    },
    {
      category: 'homeParty',
      seoTitle: '무료 홈파티 초대장 만들기',
      heading: '홈파티 초대장',
    },
    {
      category: 'exhibition',
      seoTitle: '무료 전시·팝업 초대장 만들기',
      heading: '전시·팝업 초대장',
    },
    {
      category: 'yearEnd',
      seoTitle: '무료 송년회·신년회 초대장 만들기',
      heading: '송년회·신년회 초대장',
    },
  ])(
    'SEO·소셜 제목과 화면 H1을 분리한다 (%j)',
    async ({ category, seoTitle, heading, intro }) => {
      const searchParams = category ? { category } : {};
      const metadata = await generateMetadata({
        searchParams: Promise.resolve(searchParams),
      });
      const socialTitle = `${seoTitle} | ${SERVICE_NAME}`;

      expect(metadata.title).toBe(seoTitle);
      expect(metadata.openGraph?.title).toBe(socialTitle);
      expect(metadata.twitter?.title).toBe(socialTitle);

      await renderPage(searchParams);
      expect(
        screen.getByRole('heading', { level: 1, name: heading })
      ).toBeVisible();
      if (intro) expect(screen.getByText(intro)).toBeVisible();
    }
  );

  it('기본 갤러리에서 쇼케이스 상세 링크를 서버 렌더링한다', async () => {
    await renderPage({ category: 'all', q: '  ' });

    expect(
      screen.getByRole('link', { name: '한 해의 마지막 병' })
    ).toHaveAttribute('href', '/showcase/showcase-60');
  });

  it.each([{ category: 'wedding', q: '없는 디자인' }, { q: '없는 디자인' }])(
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
        name: '모바일 청첩장',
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
