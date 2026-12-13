import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import LoginPage from './page';

import type { AuthSession } from '@/app/api/auth/_lib/getAuthSession';

const memberSession: AuthSession = {
  isLoggedIn: true,
  hasAccessToken: true,
  hasRefreshToken: true,
  hasRequiredDriveScope: true,
};

const guestSession: AuthSession = {
  isLoggedIn: false,
  hasAccessToken: false,
  hasRefreshToken: false,
  hasRequiredDriveScope: false,
};

jest.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw Object.assign(new Error('NEXT_REDIRECT'), {
      digest: `NEXT_REDIRECT;replace;${url};307;`,
    });
  },
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => '/login',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/features/session/hooks/useAuthGate', () => ({
  useAuthGate: () => ({
    isLoggedIn: false,
    isBusy: false,
    isLoginOpen: false,
    isLoginPending: false,
    isPrivacyNoticeOpen: false,
    isDrivePermissionRequiredOpen: false,
    login: () => mockLogin(),
    closeLogin: jest.fn(),
    closePrivacyNotice: jest.fn(),
    confirmPrivacyNotice: jest.fn(),
    closeDrivePermissionRequired: jest.fn(),
    loginWithGoogle: jest.fn(),
    retryDrivePermission: jest.fn(),
    logout: jest.fn(),
    runAfterAuth: jest.fn(),
    runAfterReauth: jest.fn(),
  }),
}));

const mockLogin = jest.fn();

const mockGetAuthSession = jest.fn();
jest.mock('@/app/api/auth/_lib/getAuthSession', () => ({
  getAuthSession: () => mockGetAuthSession(),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

it('이미 로그인한 사용자는 대시보드로 리다이렉트한다', async () => {
  mockGetAuthSession.mockResolvedValue(memberSession);

  await expect(LoginPage()).rejects.toMatchObject({
    digest: expect.stringContaining('/dashboard'),
  });
});

it('로그인하지 않은 사용자에게는 로그인 진입 화면을 보여 준다', async () => {
  mockGetAuthSession.mockResolvedValue(guestSession);

  render(await LoginPage());

  expect(
    screen.getByRole('heading', { level: 1, name: 'Invia 로그인' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'Google로 계속하기' })
  ).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '홈으로 돌아가기' })).toHaveAttribute(
    'href',
    '/'
  );
});

it('로그인 버튼을 누르면 개인정보 안내를 거치는 로그인 흐름을 시작한다', async () => {
  mockGetAuthSession.mockResolvedValue(guestSession);

  render(await LoginPage());

  await userEvent.click(
    screen.getByRole('button', { name: 'Google로 계속하기' })
  );

  expect(mockLogin).toHaveBeenCalledTimes(1);
});
