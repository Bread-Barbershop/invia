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
  it('세로로 짧은 화면에서도 선택 카드 하단과 컨트롤 바를 분리한다', () => {
    const minStage = Number.parseInt(
      dashboardCarouselLayout.dashboardStageMinHeight,
      10
    );
    const remToPx = 16;
    const selectedCardBottom =
      (Number.parseFloat(dashboardCarouselLayout.buriedOffset) -
        Number.parseFloat(dashboardCarouselLayout.dashboardSelectedLift)) *
        remToPx +
      Number.parseFloat(dashboardCarouselLayout.cardHeight);
    const controllerHeight = Number.parseFloat(
      dashboardCarouselLayout.controllerHeight
    );

    expect(minStage - controllerHeight).toBeGreaterThan(selectedCardBottom);
  });
});
