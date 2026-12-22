import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { track } from '@vercel/analytics';

import { CompactEditorContext } from '@/features/editor/CompactEditorContext';
import { createInvitationTemplate } from '@/shared/data/invitationTemplates';

import EditorCreate from './EditorCreate';
import TemplateEditorEntry from './TemplateEditorEntry';

import type { SavedData } from '../[id]/types/savedata';
import type { ReactNode } from 'react';

import { loadOriginalPosterJson } from '@/shared/data/invitationTemplates/originalPosterLoader';

jest.mock('@/shared/assets/logo/invia-logo.svg', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('@/shared/data/invitationTemplates/originalPosterLoader', () => ({
  loadOriginalPosterJson: jest.fn(async () => ({
    version: '7.2.0',
    objects: [
      {
        id: 'original-title',
        type: 'Textbox',
        text: 'Original editable title',
        editable: true,
        styles: [],
      },
    ],
  })),
}));

const mockReplace = jest.fn();
const mockRefresh = jest.fn();
const mockRouter = { replace: mockReplace, refresh: mockRefresh };
jest.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  useSearchParams: () => new URLSearchParams('template=unknown'),
}));
jest.mock('@/shared/hooks/useToast', () => ({
  useToast: () => ({ success: jest.fn() }),
}));
jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  FabricProvider: ({
    children,
    initialData,
  }: {
    children: ReactNode;
    initialData: string;
  }) => (
    <div data-testid="poster" data-json={initialData}>
      {children}
    </div>
  ),
}));
jest.mock('./MainContentsArea', () => ({
  __esModule: true,
  default: ({ savedData }: { savedData: SavedData }) => (
    <div
      data-testid="editor"
      data-blocks={JSON.stringify(savedData.blocks)}
      data-bulk={JSON.stringify(savedData.bulkData)}
      data-bgm={JSON.stringify(savedData.bgm.bgmInfo)}
    >
      제작 준비 완료
    </div>
  ),
}));
jest.mock('@/features/session/components/PrivacyNoticeModal', () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    onConfirm,
  }: {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
  }) =>
    open ? (
      <div>
        <button onClick={onConfirm}>개인정보 안내 확인</button>
        <button onClick={onClose}>개인정보 안내 닫기</button>
      </div>
    ) : null,
}));
jest.mock('@/features/session/components/LoginModal', () => ({
  __esModule: true,
  default: ({
    open,
    onGoogleLogin,
    onClose,
  }: {
    open: boolean;
    onGoogleLogin: () => void;
    onClose: () => void;
  }) =>
    open ? (
      <div>
        <button onClick={onGoogleLogin}>Google로 계속하기</button>
        <button onClick={onClose}>로그인 취소</button>
      </div>
    ) : null,
}));
jest.mock('@/features/session/components/DrivePermissionRequiredModal', () => ({
  __esModule: true,
  default: ({ open, onRetry }: { open: boolean; onRetry: () => void }) =>
    open ? <button onClick={onRetry}>Drive 권한 다시 연결</button> : null,
}));

describe('선택한 템플릿으로 로그인 후 바로 제작', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .mocked(loadOriginalPosterJson)
      .mockReset()
      .mockResolvedValue({
        version: '7.2.0',
        objects: [
          {
            id: 'original-title',
            type: 'Textbox',
            text: 'Original editable title',
            editable: true,
            styles: [],
          },
        ],
      });
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ isLoggedIn: true }),
    });
    jest.spyOn(window, 'open').mockReturnValue({
      close: jest.fn(),
      focus: jest.fn(),
      closed: false,
    } as unknown as Window);
  });
  afterEach(() => jest.restoreAllMocks());

  const completeOAuth = (data = { type: 'GOOGLE_OAUTH_SUCCESS' }) =>
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', { origin: window.location.origin, data })
      );
    });
  const beginGoogle = async () => {
    await screen.findByRole('button', { name: '개인정보 안내 확인' });
    fireEvent.click(screen.getByRole('button', { name: '개인정보 안내 확인' }));
    fireEvent.click(screen.getByRole('button', { name: 'Google로 계속하기' }));
  };
  const expectChosenData = async (id: string) => {
    const blocks = JSON.parse(
      screen.getByTestId('editor').getAttribute('data-blocks')!
    );
    const expected = await createInvitationTemplate(id);
    expect(
      blocks.map((block: { component: string }) => block.component)
    ).toEqual(expected.blocks.map(block => block.component));
    const bulk = JSON.parse(
      screen.getByTestId('editor').getAttribute('data-bulk')!
    );
    expect(bulk.sectionStyle).toBe(expected.sectionStyle);
    expect(bulk).toMatchObject({
      isZoom: true,
      allowLargeText: true,
      invitationPrivacy: { enabled: true, eventDate: '' },
    });
    expect(
      JSON.parse(screen.getByTestId('editor').getAttribute('data-bgm')!)
    ).toEqual(expected.bgm);
    const poster = JSON.parse(
      screen.getByTestId('poster').getAttribute('data-json')!
    );
    expect(
      poster.objects.some(
        (object: { type: string }) => object.type === 'Textbox'
      )
    ).toBe(true);
  };

  it('비로그인 상태에서는 인증을 거치고 선택한 생일 템플릿의 실제 편집 데이터로 시작한다', async () => {
    render(
      <TemplateEditorEntry templateId="showcase-18" initialIsLoggedIn={false} />
    );
    await screen.findByRole('heading', { name: '마이 데이 포토' });
    expect(screen.queryByTestId('editor')).not.toBeInTheDocument();
    expect(track).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('progressbar', { name: '초대장을 준비하는 중' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '로그인하고 시작하기' })
    ).toBeEnabled();
    expect(
      screen.getByRole('heading', { name: '마이 데이 포토' })
    ).toBeVisible();
    await beginGoogle();
    completeOAuth();
    await screen.findByTestId('editor');
    await expectChosenData('showcase-18');
    expect(track).toHaveBeenCalledWith('editor_entry', { has_template: true });
    expect(track).toHaveBeenCalledTimes(1);
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('로그인 후 서버 인증 상태를 갱신해도 제작 중인 포스터와 블록 ID를 유지한다', async () => {
    const view = render(
      <TemplateEditorEntry templateId="showcase-18" initialIsLoggedIn={false} />
    );
    await beginGoogle();
    completeOAuth();
    await screen.findByTestId('editor');
    expect(mockRefresh).toHaveBeenCalled();
    const poster = screen.getByTestId('poster').getAttribute('data-json');
    const blocks = screen.getByTestId('editor').getAttribute('data-blocks');
    view.rerender(
      <TemplateEditorEntry templateId="showcase-18" initialIsLoggedIn />
    );
    expect(screen.getByTestId('poster')).toHaveAttribute('data-json', poster);
    expect(screen.getByTestId('editor')).toHaveAttribute('data-blocks', blocks);
  });

  it('로그인한 사용자는 추가 확인 없이 선택한 청첩장으로 바로 시작하고, 새로고침에도 같은 디자인을 읽는다', async () => {
    let resolveSession: () => void = () => {};
    global.fetch = jest.fn(
      () =>
        new Promise<Response>(resolve => {
          resolveSession = () =>
            resolve({
              ok: true,
              status: 200,
              json: async () => ({ isLoggedIn: true }),
            } as Response);
        })
    );

    const first = render(
      <TemplateEditorEntry templateId="showcase-0" initialIsLoggedIn />
    );
    expect(
      screen.getByRole('progressbar', { name: '초대장을 준비하는 중' })
    ).toBeVisible();
    expect(
      screen.queryByRole('heading', { name: '클래식 모먼트' })
    ).not.toBeInTheDocument();
    expect(track).not.toHaveBeenCalled();

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));

    await act(async () => {
      resolveSession();
    });
    await screen.findByTestId('editor');
    expect(track).toHaveBeenCalledTimes(1);
    await expectChosenData('showcase-0');
    first.unmount();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ isLoggedIn: true }),
    });
    render(<TemplateEditorEntry templateId="showcase-0" initialIsLoggedIn />);
    await screen.findByTestId('editor');
    await expectChosenData('showcase-0');
    expect(window.open).not.toHaveBeenCalled();
  });

  it('기존 세션이 만료되어도 선택 경로를 유지하고 재로그인 후 이어서 제작한다', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce({ ok: false, status: 401 } as Response);
    render(<TemplateEditorEntry templateId="showcase-12" initialIsLoggedIn />);
    await screen.findByRole('button', { name: '개인정보 안내 확인' });
    expect(mockReplace).not.toHaveBeenCalled();
    await beginGoogle();
    completeOAuth();
    await screen.findByTestId('editor');
    await expectChosenData('showcase-12');
  });

  it('Drive 권한을 다시 허용하는 흐름에서도 선택한 돌잔치 디자인을 유지한다', async () => {
    render(
      <TemplateEditorEntry templateId="showcase-22" initialIsLoggedIn={false} />
    );
    await beginGoogle();
    completeOAuth({
      type: 'GOOGLE_OAUTH_ERROR',
      reason: 'missing_drive_scope',
    } as { type: string });
    fireEvent.click(
      await screen.findByRole('button', { name: 'Drive 권한 다시 연결' })
    );
    completeOAuth();
    await screen.findByTestId('editor');
    await expectChosenData('showcase-22');
  });

  it('작은 화면에서 인사말 제목을 미리 확인한 후 인증하면 같은 제목으로 이어간다', async () => {
    render(
      <CompactEditorContext.Provider
        value={{ split: false, tool: null, open: jest.fn() }}
      >
        <TemplateEditorEntry
          templateId="showcase-0"
          initialIsLoggedIn={false}
        />
      </CompactEditorContext.Provider>
    );
    const tryTitle = await screen.findByRole('button', {
      name: '인사말 제목 바꿔보기',
    });
    expect(
      screen.queryByRole('button', { name: '개인정보 안내 확인' })
    ).toBeNull();
    fireEvent.click(tryTitle);
    const field = screen.getByRole('textbox', { name: '인사말 제목' });
    fireEvent.change(field, { target: { value: '함께 걷는 첫날' } });
    expect(await screen.findByText('함께 걷는 첫날')).toBeVisible();
    expect(screen.queryByTestId('editor')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'PC에서 열기' }));
    expect(screen.getByText(/문구와 초안은 전송되지 않아요/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: '돌아가기' }));
    expect(screen.getByRole('textbox', { name: '인사말 제목' })).toHaveValue(
      '함께 걷는 첫날'
    );
    fireEvent.click(
      screen.getByRole('button', { name: '로그인하고 시작하기' })
    );
    await beginGoogle();
    completeOAuth();
    const editor = await screen.findByTestId('editor');
    const blocks = JSON.parse(editor.dataset.blocks!) as SavedData['blocks'];
    expect(
      blocks.find(item => item.component === 'greeting')?.props
    ).toMatchObject({ title: '함께 걷는 첫날' });
    expect(screen.getByTestId('poster').dataset.json).not.toContain(
      '함께 걷는 첫날'
    );
  });

  it('태블릿에서 제목 변경을 취소하면 예시 인사말을 보여주고 기존 디자인으로 편집을 시작한다', async () => {
    render(
      <CompactEditorContext.Provider
        value={{ split: true, tool: null, open: jest.fn() }}
      >
        <TemplateEditorEntry
          templateId="showcase-0"
          initialIsLoggedIn={false}
        />
      </CompactEditorContext.Provider>
    );
    fireEvent.click(
      await screen.findByRole('button', { name: '인사말 제목 바꿔보기' })
    );
    const field = screen.getByRole('textbox', { name: '인사말 제목' });
    fireEvent.change(field, { target: { value: '첫 번째 문구' } });
    fireEvent.click(screen.getByRole('button', { name: '원래대로' }));
    expect(field).toHaveValue('');
    expect(await screen.findByText('민성과 아현, 결혼합니다')).toBeVisible();
    fireEvent.click(
      screen.getByRole('button', { name: '로그인하고 시작하기' })
    );
    await beginGoogle();
    completeOAuth();
    await screen.findByTestId('editor');
    await expectChosenData('showcase-0');
  });

  it('로그인을 취소하면 선택한 디자인을 보여주며 다시 시도할 수 있다', async () => {
    render(
      <TemplateEditorEntry templateId="showcase-18" initialIsLoggedIn={false} />
    );
    await screen.findByRole('button', { name: '개인정보 안내 확인' });
    fireEvent.click(screen.getByRole('button', { name: '개인정보 안내 확인' }));
    fireEvent.click(screen.getByRole('button', { name: '로그인 취소' }));
    expect(screen.queryByTestId('editor')).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: '로그인하고 시작하기' })
    );
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: '개인정보 안내 확인' })
      ).toBeVisible()
    );
  });

  it('개인정보 안내를 닫으면 선택한 디자인에서 다시 로그인을 시도할 수 있다', async () => {
    render(
      <TemplateEditorEntry templateId="showcase-18" initialIsLoggedIn={false} />
    );

    fireEvent.click(
      await screen.findByRole('button', { name: '개인정보 안내 닫기' })
    );

    expect(
      screen.queryByRole('button', { name: 'Google로 계속하기' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '마이 데이 포토' })
    ).toBeVisible();

    fireEvent.click(
      screen.getByRole('button', { name: '로그인하고 시작하기' })
    );

    expect(
      screen.getByRole('button', { name: '개인정보 안내 확인' })
    ).toBeVisible();
  });

  it('잘못된 ID일 때 인증이나 빈 초대장을 열지 않고 다시 고를 수 있게 한다', async () => {
    render(<EditorCreate initialIsLoggedIn={false} />);
    expect(
      await screen.findByRole('heading', {
        name: '이 템플릿을 찾을 수 없어요.',
      })
    ).toBeVisible();
    expect(track).not.toHaveBeenCalled();
    expect(screen.queryByTestId('editor')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '개인정보 안내 확인' })
    ).not.toBeInTheDocument();
  });

  it('원본 표지 로드 실패를 알리고 다시 시도할 수 있다', async () => {
    jest
      .mocked(loadOriginalPosterJson)
      .mockRejectedValueOnce(new Error('network failure'));
    render(
      <TemplateEditorEntry templateId="showcase-24" initialIsLoggedIn={false} />
    );
    await screen.findByRole('heading', { name: '템플릿을 불러오지 못했어요.' });
    expect(track).not.toHaveBeenCalled();
    expect(screen.queryByTestId('editor')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '다시 불러오기' }));
    await screen.findByRole('heading', { name: '브릭 시티 웨딩' });
    expect(loadOriginalPosterJson).toHaveBeenCalledTimes(2);
  });

  it('편집기를 준비하는 동안 화면을 떠나면 editor_entry를 기록하지 않는다', async () => {
    let releaseTemplate = (value: Record<string, unknown>) => {
      void value;
    };
    jest.mocked(loadOriginalPosterJson).mockImplementationOnce(
      () =>
        new Promise<Record<string, unknown>>(resolve => {
          releaseTemplate = resolve;
        })
    );

    const view = render(
      <TemplateEditorEntry templateId="showcase-18" initialIsLoggedIn />
    );
    expect(
      screen.getByRole('progressbar', { name: '초대장을 준비하는 중' })
    ).toBeVisible();
    expect(track).not.toHaveBeenCalled();

    view.unmount();
    await act(async () => {
      releaseTemplate({ version: '7.2.0', objects: [] });
      await Promise.resolve();
    });

    expect(track).not.toHaveBeenCalled();
  });

  it('다른 템플릿을 고르면 먼저 시작한 원본 응답이 화면을 덮지 않는다', async () => {
    let releaseFirstLoad = (value: Record<string, unknown>) => {
      void value;
    };
    jest.mocked(loadOriginalPosterJson).mockImplementationOnce(
      () =>
        new Promise<Record<string, unknown>>(resolve => {
          releaseFirstLoad = resolve;
        })
    );
    const view = render(
      <TemplateEditorEntry templateId="showcase-18" initialIsLoggedIn={false} />
    );

    view.rerender(
      <TemplateEditorEntry templateId="showcase-24" initialIsLoggedIn={false} />
    );
    await screen.findByRole('heading', { name: '브릭 시티 웨딩' });

    await act(async () => {
      releaseFirstLoad({ version: '7.2.0', objects: [] });
    });
    expect(
      screen.getByRole('heading', { name: '브릭 시티 웨딩' })
    ).toBeVisible();
    expect(screen.queryByTestId('editor')).not.toBeInTheDocument();
  });
});
