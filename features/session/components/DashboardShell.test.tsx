import { render, screen } from '@testing-library/react';

import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';

import DashboardShell from './DashboardShell';

// 작은 화면의 편집기에서는 모바일 상단 바와 하단 메뉴만 표시한다.
const DESKTOP_ONLY_CLASS = `max-[${DESKTOP_CONTENT_MIN_WIDTH}px]:hidden`;

jest.mock('@/app/api/auth/_lib/getAuthSession', () => ({
  getAuthSession: async () => ({ isLoggedIn: false }),
}));

jest.mock('@/features/editor/save-status/EditorSaveStatus', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('./DashboardNavigation', () => ({
  __esModule: true,
  default: () => <nav>주 메뉴</nav>,
}));

jest.mock('./HomeButton', () => ({
  __esModule: true,
  default: () => <button type="button">홈</button>,
}));

jest.mock('./HeaderPrivacyNoticeButton', () => ({
  __esModule: true,
  default: () => <button type="button">개인정보</button>,
}));

jest.mock('./FooterPolicyLink', () => ({
  __esModule: true,
  default: () => <span>개인정보 처리방침</span>,
}));

describe('DashboardShell 편집기 셸 크롬', () => {
  it('편집기 셸의 헤더와 푸터는 데스크톱 폭에서만 렌더한다', async () => {
    const ui = await DashboardShell({
      children: <div data-testid="editor-body">editor</div>,
      variant: 'editor',
    });
    render(ui);

    const header = document.querySelector('header');
    const footer = document.querySelector('footer');

    expect(header).not.toBeNull();
    expect(footer).not.toBeNull();
    expect(header).toHaveClass(DESKTOP_ONLY_CLASS);
    expect(footer).toHaveClass(DESKTOP_ONLY_CLASS);
    expect(screen.getByTestId('editor-body')).toBeInTheDocument();
  });

  it('기본 셸(홈·갤러리 등)의 헤더와 푸터는 폭과 관계없이 그대로 둔다', async () => {
    const ui = await DashboardShell({
      children: <div>home</div>,
    });
    render(ui);

    const header = document.querySelector('header');
    const footer = document.querySelector('footer');

    expect(header).not.toBeNull();
    expect(footer).not.toBeNull();
    expect(header).not.toHaveClass(DESKTOP_ONLY_CLASS);
    expect(footer).not.toHaveClass(DESKTOP_ONLY_CLASS);
  });
});
