import { render, screen } from '@testing-library/react';

import { dashboardCarouselLayout } from '@/app/dashboard/components/carousel/carouselLayout';

import DashboardTitleActions from './DashboardTitleActions';

describe('대시보드 제목 영역', () => {
  it('모바일 헤더에 내 초대장 제목과 제작 링크를 둔다', () => {
    render(<DashboardTitleActions />);

    expect(
      screen.getByRole('heading', { level: 1, name: '내 초대장' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '새 초대장' })).toHaveAttribute(
      'href',
      '/editor'
    );
  });

  it('데스크톱 고정 패널과 모바일 헤더를 화면 폭에 따라 나눠 보여 준다', () => {
    const { container } = render(<DashboardTitleActions />);

    const mobileHeader = screen
      .getByRole('heading', { level: 1, name: '내 초대장' })
      .closest('header');
    expect(mobileHeader).toHaveClass('min-[1340px]:hidden');

    const desktopPanel = container.querySelector(
      '.min-\\[1340px\\]\\:flex'
    ) as HTMLElement | null;
    expect(desktopPanel).not.toBeNull();
    expect(desktopPanel).toHaveClass('hidden');
  });
});

describe('대시보드 스테이지 높이', () => {
  it('선택 카드가 상·하단 여백과 컨트롤 바까지 포함해 잘리지 않는 높이를 보장한다', () => {
    // max(82%, 724px)에서 최소값을 꺼낸다.
    const minStage = Number.parseInt(
      dashboardCarouselLayout.dashboardStageHeight.replace(/[^\d]/g, '').slice(-3),
      10
    );
    const remToPx = 16;
    const cardWithHeader =
      Number.parseFloat(dashboardCarouselLayout.cardHeight) +
      Number.parseFloat(dashboardCarouselLayout.headerHeight);
    const required =
      cardWithHeader +
      Number.parseFloat(dashboardCarouselLayout.safeTop) * remToPx +
      Number.parseFloat(dashboardCarouselLayout.safeBottom) * remToPx +
      Number.parseFloat(dashboardCarouselLayout.controllerClearance) * remToPx;

    expect(minStage).toBeGreaterThanOrEqual(required);
    expect(minStage).toBe(724);
  });
});
