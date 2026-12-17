import {
  act,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import type { ReactNode } from 'react';

import HomeLayout from '@/app/(home)/layout';
import { useAuthGate } from '@/features/session/hooks/useAuthGate';

import HeaderAuthControl from './HeaderAuthControl';
import {
  PublicSessionProvider,
  usePublicSession,
} from './PublicSessionProvider';

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
  }),
}));
jest.mock('@/shared/hooks/useToast', () => ({
  useToast: () => ({ success: jest.fn() }),
}));

function deferred<T>() {
  let resolve!: (value: T) => void; // eslint-disable-line no-unused-vars
  const promise = new Promise<T>(res => {
    resolve = res;
  });
  return { promise, resolve };
}
const response = (isLoggedIn: boolean) =>
  ({ ok: true, status: 200, json: async () => ({ isLoggedIn }) }) as Response;
const wrapper = ({ children }: { children: ReactNode }) => (
  <PublicSessionProvider>{children}</PublicSessionProvider>
);

describe('공개 페이지 세션', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('첫 클릭은 진행 중인 조회를 공유하고 로그인된 사용자의 동작을 실행한다', async () => {
    const request = deferred<Response>();
    jest.mocked(fetch).mockReturnValue(request.promise);
    const action = jest.fn();
    const { result } = renderHook(
      () => ({ first: useAuthGate(), second: useAuthGate() }),
      { wrapper }
    );
    act(() => {
      void result.current.second.runAfterAuth(action);
    });
    expect(fetch).toHaveBeenCalledTimes(1);
    await act(async () => {
      request.resolve(response(true));
      await request.promise;
    });
    await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    expect(result.current.first.isLoggedIn).toBe(true);
    expect(result.current.second.isPrivacyNoticeOpen).toBe(false);
  });

  it('첫 클릭의 조회 결과가 로그아웃 상태이면 로그인 안내를 연다', async () => {
    const request = deferred<Response>();
    jest.mocked(fetch).mockReturnValue(request.promise);
    const action = jest.fn();
    const { result } = renderHook(() => useAuthGate(), { wrapper });
    act(() => {
      void result.current.runAfterAuth(action);
    });
    await act(async () => {
      request.resolve(response(false));
      await request.promise;
    });
    await waitFor(() => expect(result.current.isPrivacyNoticeOpen).toBe(true));
    expect(action).not.toHaveBeenCalled();
  });

  it('인증된 상태라도 재검증이 실패하면 보호 동작을 실행하지 않는다', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(response(true))
      .mockRejectedValueOnce(new Error('network'));
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const action = jest.fn();
    const { result } = renderHook(() => useAuthGate(), { wrapper });
    await waitFor(() => expect(result.current.isLoggedIn).toBe(true));
    await act(async () => {
      await result.current.runAfterAuth(action);
    });
    expect(action).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    '늦게 도착한 조회 결과는 이후 인증 상태 %s를 덮어쓰지 않는다',
    async state => {
      const request = deferred<Response>();
      jest.mocked(fetch).mockReturnValue(request.promise);
      const { result } = renderHook(() => usePublicSession()!, { wrapper });
      act(() => result.current.setSession(state));
      await act(async () => {
        request.resolve(response(!state));
        await request.promise;
      });
      expect(result.current.isLoggedIn).toBe(state);
    }
  );

  it.each([
    { loggedIn: true, button: 'My Page (마이페이지로 이동)', absent: 'Login' },
    { loggedIn: false, button: 'Login', absent: 'My Page (마이페이지로 이동)' },
  ])(
    '홈의 두 메뉴가 로그인 상태($loggedIn)를 한 번 조회해 공유한다',
    async ({ loggedIn, button, absent }) => {
      jest.mocked(fetch).mockResolvedValue(response(loggedIn));
      render(
        <HomeLayout>
          <nav aria-label="모바일">
            <HeaderAuthControl />
          </nav>
          <PublicSessionProvider>
            <nav aria-label="데스크톱">
              <HeaderAuthControl />
            </nav>
          </PublicSessionProvider>
        </HomeLayout>
      );
      for (const nav of screen.getAllByRole('navigation')) {
        const menu = within(nav);
        expect(await menu.findByRole('button', { name: button })).toBeVisible();
        expect(menu.queryByRole('button', { name: absent })).toBeNull();
        expect(menu.queryByRole('button', { name: 'Supporters' })).toBeNull();
      }
      expect(fetch).toHaveBeenCalledTimes(1);
    }
  );

  it('세션 조회 중이거나 실패한 경우에도 Supporters 없이 재시도만 제공한다', async () => {
    const request = deferred<Response>();
    jest.mocked(fetch).mockReturnValue(request.promise);
    jest.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <PublicSessionProvider>
        <HeaderAuthControl />
      </PublicSessionProvider>
    );

    expect(screen.queryByRole('button', { name: 'Supporters' })).toBeNull();
    // 세션 확인 전에도 버튼 자리가 남아 헤더가 흔들리지 않는다.
    expect(
      screen.getByRole('status', { name: '로그인 상태 확인 중' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /My Page/ })).toBeNull();
    await act(async () => {
      request.resolve({ ok: false, status: 500 } as Response);
      await request.promise;
    });

    expect(await screen.findByRole('button', { name: '다시 시도' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Supporters' })).toBeNull();
  });
});
