import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  PublicSessionProvider,
  usePublicSession,
} from '@/features/session/components/PublicSessionProvider';
import { useToastStore } from '@/shared/store/useToastStore';

import LoginPage from './page';

import type { AuthSession } from '@/app/api/auth/_lib/getAuthSession';

// INTEGRATION: /login 서버 페이지 + LoginEntry + 실제 useAuthGate +
// 실제 개인정보 안내·로그인·Drive 권한 모달을 함께 검증한다.
// 경계에서 대체하는 것은 OAuth 팝업(window.open), 세션 조회 HTTP(fetch),
// 서버 세션 조회(getAuthSession), 라우터뿐이다.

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

const mockRefresh = jest.fn();
const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockGetAuthSession = jest.fn();

jest.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw Object.assign(new Error('NEXT_REDIRECT'), {
      digest: `NEXT_REDIRECT;replace;${url};307;`,
    });
  },
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    refresh: mockRefresh,
    prefetch: jest.fn(),
  }),
  usePathname: () => '/login',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/app/api/auth/_lib/getAuthSession', () => ({
  getAuthSession: () => mockGetAuthSession(),
}));

function SessionProbe() {
  const session = usePublicSession();
  return (
    <output data-testid="public-session">{String(session?.isLoggedIn)}</output>
  );
}

const mockPopupFocus = jest.fn();
const mockPopupClose = jest.fn();

async function renderLoginPage() {
  mockGetAuthSession.mockResolvedValue(guestSession);
  const page = await LoginPage();
  render(
    <PublicSessionProvider>
      {page}
      <SessionProbe />
    </PublicSessionProvider>
  );
  // PublicSessionProvider의 초기 세션 조회(HTTP 경계)가 끝나길 기다린다.
  await waitFor(() =>
    expect(screen.getByTestId('public-session')).toHaveTextContent('false')
  );
}

// 개인정보 안내 동의까지 진행해 로그인 모달을 연다.
async function openLoginModal(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Google로 계속하기' }));

  const privacyDialog = await screen.findByRole('dialog', {
    name: '안심하고 이용하세요',
  });
  expect(
    // 안내문은 화면 문구와 낭독기용 문장이 한 벌씩 있으므로, 화면에 보이는 쪽으로 확인한다.
    within(privacyDialog).getByText(
      /개인정보를 별도로 수집하거나 저장하지 않아요/,
      { ignore: 'script, style, .sr-only' }
    )
  ).toBeInTheDocument();

  await user.click(
    within(privacyDialog).getByRole('button', { name: '알겠어요' })
  );

  const loginDialog = await screen.findByRole('dialog', {
    name: 'Invia 로그인',
  });
  await waitFor(
    () =>
      expect(
        screen.queryByRole('heading', { name: '안심하고 이용하세요' })
      ).not.toBeInTheDocument(),
    { timeout: 2000 }
  );
  return loginDialog;
}

// 로그인 모달에서 Google 로그인을 시작해 OAuth 팝업 경계를 확인한다.
async function startGoogleLogin(user: ReturnType<typeof userEvent.setup>) {
  const loginDialog = await openLoginModal(user);

  await user.click(
    within(loginDialog).getByRole('button', { name: /Google로 계속하기/ })
  );

  expect(window.open).toHaveBeenCalledWith(
    '/api/auth/login',
    'google-oauth',
    expect.stringContaining('width=480')
  );
  expect(
    within(loginDialog).getByRole('button', { name: /로그인 중/ })
  ).toBeDisabled();
  return loginDialog;
}

function dispatchOAuthMessage(data: {
  type: string;
  reason?: string;
}) {
  act(() => {
    window.dispatchEvent(
      new MessageEvent('message', {
        origin: window.location.origin,
        data,
      })
    );
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  useToastStore.setState({ message: null, isVisible: false });

  // 세션 조회 HTTP 경계: 비로그인 상태로 응답한다.
  global.fetch = jest.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ isLoggedIn: false }),
  })) as unknown as typeof fetch;

  // OAuth 외부 통신 경계: 실제 Google 팝업 대신 팝업 객체만 돌려준다.
  window.open = jest.fn(
    () =>
      ({
        focus: mockPopupFocus,
        close: mockPopupClose,
        closed: false,
      }) as unknown as Window
  );
});

afterEach(() => {
  useToastStore.getState().hideToast();
  document.getElementById('app-root')?.remove();
});

describe('/login 로그인 흐름 통합', () => {
  it('개인정보 안내를 취소하면 로그인 모달을 열지 않는다', async () => {
    const user = userEvent.setup();
    await renderLoginPage();

    await user.click(
      screen.getByRole('button', { name: 'Google로 계속하기' })
    );
    expect(
      await screen.findByRole('dialog', { name: '안심하고 이용하세요' })
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(
      () =>
        expect(
          screen.queryByRole('heading', { name: '안심하고 이용하세요' })
        ).not.toBeInTheDocument(),
      { timeout: 2000 }
    );
    expect(
      screen.queryByRole('dialog', { name: 'Invia 로그인' })
    ).not.toBeInTheDocument();
    expect(window.open).not.toHaveBeenCalled();
    expect(screen.getByTestId('public-session')).toHaveTextContent('false');
  });

  it('OAuth 성공 시 세션이 반영되고 새로고침 후 대시보드로 이동한다', async () => {
    const user = userEvent.setup();
    await renderLoginPage();

    await startGoogleLogin(user);
    dispatchOAuthMessage({ type: 'GOOGLE_OAUTH_SUCCESS' });

    // 세션 반영: 공개 세션 상태와 성공 안내, 로그인 모달 종료.
    await waitFor(() =>
      expect(screen.getByTestId('public-session')).toHaveTextContent('true')
    );
    expect(useToastStore.getState().message).toBe('로그인에 성공했습니다.');
    expect(
      screen.queryByRole('dialog', { name: 'Invia 로그인' })
    ).not.toBeInTheDocument();

    // 대시보드 이동: 성공 시 router.refresh()로 서버 페이지를 다시 그리며,
    // 세션이 생긴 서버 페이지는 /dashboard로 redirect한다.
    expect(mockRefresh).toHaveBeenCalledTimes(1);
    mockGetAuthSession.mockResolvedValue(memberSession);
    await expect(LoginPage()).rejects.toMatchObject({
      digest: expect.stringContaining('/dashboard'),
    });
  });

  it('Drive 권한이 거부되면 권한 안내 모달을 띄우고 닫을 수 있다', async () => {
    const user = userEvent.setup();
    await renderLoginPage();

    await startGoogleLogin(user);
    dispatchOAuthMessage({
      type: 'GOOGLE_OAUTH_ERROR',
      reason: 'missing_drive_scope',
    });

    const driveDialog = await screen.findByRole('dialog', {
      name: 'Google Drive 권한이 필요해요',
    });
    expect(
      screen.queryByRole('dialog', { name: 'Invia 로그인' })
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('public-session')).toHaveTextContent('false');
    expect(mockRefresh).not.toHaveBeenCalled();

    await user.click(
      within(driveDialog).getByRole('button', { name: '닫기' })
    );

    await waitFor(
      () =>
        expect(
          screen.queryByRole('dialog', {
            name: 'Google Drive 권한이 필요해요',
          })
        ).not.toBeInTheDocument(),
      { timeout: 2000 }
    );
    expect(screen.getByTestId('public-session')).toHaveTextContent('false');
  });

  it('Drive 권한 안내에서 다시 허용하면 OAuth 팝업을 다시 연다', async () => {
    const user = userEvent.setup();
    await renderLoginPage();

    await startGoogleLogin(user);
    dispatchOAuthMessage({
      type: 'GOOGLE_OAUTH_ERROR',
      reason: 'missing_drive_scope',
    });

    const driveDialog = await screen.findByRole('dialog', {
      name: 'Google Drive 권한이 필요해요',
    });
    await user.click(
      within(driveDialog).getByRole('button', {
        name: '다시 권한 허용하기',
      })
    );

    expect(window.open).toHaveBeenCalledTimes(2);
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Google Drive 권한이 필요해요' })
      ).not.toBeInTheDocument()
    );

    dispatchOAuthMessage({ type: 'GOOGLE_OAUTH_SUCCESS' });
    await waitFor(() =>
      expect(screen.getByTestId('public-session')).toHaveTextContent('true')
    );
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it('OAuth를 취소하면 로그인 모달이 닫히고 다시 시작할 수 있다', async () => {
    const user = userEvent.setup();
    await renderLoginPage();

    await startGoogleLogin(user);
    dispatchOAuthMessage({
      type: 'GOOGLE_OAUTH_ERROR',
      reason: 'access_denied',
    });

    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Invia 로그인' })
      ).not.toBeInTheDocument()
    );
    expect(screen.getByTestId('public-session')).toHaveTextContent('false');
    expect(mockRefresh).not.toHaveBeenCalled();

    // 취소 뒤에도 진입 화면에서 흐름을 처음부터 다시 시작할 수 있다.
    await openLoginModal(user);
  });
});
