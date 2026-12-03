import { fireEvent, render, screen } from '@testing-library/react';

import Cta from './Cta';

const mockPush = jest.fn();
const mockRunAfterAuth = jest.fn((action: () => void) => action());

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: jest.fn(), replace: jest.fn() }),
}));

jest.mock('@/features/session/hooks/useAuthGate', () => ({
  useAuthGate: () => ({
    isBusy: false,
    isLoginOpen: false,
    isLoginPending: false,
    isPrivacyNoticeOpen: false,
    isDrivePermissionRequiredOpen: false,
    closeLogin: jest.fn(),
    closePrivacyNotice: jest.fn(),
    confirmPrivacyNotice: jest.fn(),
    closeDrivePermissionRequired: jest.fn(),
    loginWithGoogle: jest.fn(),
    retryDrivePermission: jest.fn(),
    runAfterAuth: mockRunAfterAuth,
  }),
}));

describe('홈 히어로 CTA', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockRunAfterAuth.mockClear();
  });

  it('링크로 렌더링해 주소 복사·새 탭 열기·JS 없는 환경에서도 편집기로 간다', () => {
    render(<Cta />);

    const link = screen.getByRole('link', { name: '무료로 제작하기' });
    expect(link).toHaveAttribute('href', '/editor');
  });

  it('문서 제목(h1)을 만들지 않는다 — 홈 h1은 모바일 히어로 하나만 둔다', () => {
    render(<Cta />);

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.getByText(/첫 시작은 초대장으로/)).toBeInTheDocument();
  });

  it('클릭하면 로그인 게이트를 거쳐 편집기로 이동한다', () => {
    render(<Cta />);

    fireEvent.click(screen.getByRole('link', { name: '무료로 제작하기' }));

    expect(mockRunAfterAuth).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/editor');
  });

  it('Ctrl·Cmd 클릭은 브라우저의 새 탭 열기를 막지 않는다', () => {
    render(<Cta />);

    fireEvent.click(screen.getByRole('link', { name: '무료로 제작하기' }), {
      ctrlKey: true,
    });

    expect(mockRunAfterAuth).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('히어로 패널과 CTA만 포인터 이벤트를 받아 뒤쪽 카드 클릭을 막지 않는다', () => {
    render(<Cta />);

    const link = screen.getByRole('link', { name: '무료로 제작하기' });
    const panel = screen.getByText('Signature Invitation').parentElement;

    expect(link).toHaveClass('pointer-events-auto');
    expect(panel).toHaveClass('pointer-events-auto');
  });
});
