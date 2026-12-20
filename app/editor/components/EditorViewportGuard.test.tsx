import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';
import { SaveModal } from '@/widgets/editor/preview/components/SaveModal';

import EditorViewportGuard from './EditorViewportGuard';

const mockHideAllCallouts = jest.fn();

jest.mock('@/shared/store/useEditorCalloutStore', () => ({
  useEditorCalloutStore: (selector: unknown) =>
    (selector as CallableFunction)({
      hideAllCallouts: mockHideAllCallouts,
    }),
}));

jest.mock('@/shared/assets/logo/invia-logo.svg', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('next/navigation', () => ({
  usePathname: () => '/editor',
  useRouter: () => ({
    replace: jest.fn(),
  }),
}));

jest.mock('@/widgets/editor/preview/components/SaveLottie', () => ({
  SaveLottie: () => <div data-testid="save-lottie" />,
}));

jest.mock('@/features/session/components/HomeButton', () => {
  const MockHomeButton = () => <button type="button">Home</button>;
  MockHomeButton.displayName = 'MockHomeButton';
  return MockHomeButton;
});

jest.mock('@/features/session/components/HeaderPrivacyNoticeButton', () => {
  const MockHeaderPrivacyNoticeButton = () => (
    <button type="button">Privacy</button>
  );
  MockHeaderPrivacyNoticeButton.displayName = 'MockHeaderPrivacyNoticeButton';
  return MockHeaderPrivacyNoticeButton;
});

jest.mock('@/features/session/components/FooterPolicyLink', () => {
  const MockFooterPolicyLink = () => <div>Policy</div>;
  MockFooterPolicyLink.displayName = 'MockFooterPolicyLink';
  return MockFooterPolicyLink;
});

describe('EditorViewportGuard & SaveModal layering', () => {
  const originalInnerWidth = window.innerWidth;
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    jest.clearAllMocks();
    window.innerWidth = 1440;
  });

  afterEach(() => {
    window.innerWidth = originalInnerWidth;
    window.matchMedia = originalMatchMedia;
  });

  it('renders children and does not render desktop notice when width >= 1340px', () => {
    window.innerWidth = 1440;

    render(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
      </EditorViewportGuard>
    );

    expect(screen.getByTestId('editor-content')).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: '데스크톱 브라우저 권장 안내' })
    ).not.toBeInTheDocument();
    expect(mockHideAllCallouts).not.toHaveBeenCalled();
  });

  it('폭을 모르는 서버 렌더에서는 빈 본문 대신 준비 안내를 한 번만 그린다', () => {
    const html = renderToString(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
      </EditorViewportGuard>
    );

    expect(html).toContain('에디터를 준비하는 중');
    expect(html.match(/role="status"/g)).toHaveLength(1);
    expect(html).not.toContain('Editor Body');
    expect(html).not.toContain('데스크톱 브라우저 권장 안내');
  });

  it('폭이 확인되면 준비 안내 없이 편집기나 데스크톱 안내로 넘어간다', () => {
    window.innerWidth = 1440;
    const { unmount } = render(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
      </EditorViewportGuard>
    );
    expect(screen.getByTestId('editor-content')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    unmount();

    window.innerWidth = 390;
    render(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
      </EditorViewportGuard>
    );
    expect(
      screen.getByRole('region', { name: '데스크톱 브라우저 권장 안내' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByTestId('editor-content')).not.toBeInTheDocument();
  });

  it('좁은 화면으로 들어오면 편집기를 마운트하지 않아 숨은 초안 다이얼로그가 DOM에 남지 않는다', () => {
    window.innerWidth = 390;

    render(
      <EditorViewportGuard>
        <div data-testid="editor-content">
          <div role="dialog" aria-label="초안 복원">
            draft
          </div>
        </div>
      </EditorViewportGuard>
    );

    expect(
      screen.getByRole('region', { name: '데스크톱 브라우저 권장 안내' })
    ).toBeInTheDocument();
    expect(screen.queryByTestId('editor-content')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders desktop notice portaled to document.body with z-[40000] when width < 1340px', () => {
    window.innerWidth = 1200;

    render(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
      </EditorViewportGuard>
    );

    const notice = screen.getByRole('region', {
      name: '데스크톱 브라우저 권장 안내',
    });
    expect(notice).toBeInTheDocument();
    expect(notice).toHaveClass('z-[40000]');
    // verify notice is portaled as a direct child of document.body
    expect(notice.parentElement).toBe(document.body);
    expect(mockHideAllCallouts).toHaveBeenCalled();
  });

  it('ensures SaveModal stays behind the desktop notice when screen shrinks below 1340px', () => {
    window.innerWidth = 1440;

    const { rerender } = render(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
        <SaveModal
          isLoading={true}
          isFail={false}
          pendingInvitation={null}
          loadingMessage="소중한 사진을 불러오고 있어요"
          retry={jest.fn()}
          onClose={jest.fn()}
        />
      </EditorViewportGuard>
    );

    // SaveModal is rendered in document.body
    const saveModal = screen.getByRole('dialog');
    expect(saveModal).toBeInTheDocument();
    expect(saveModal).toHaveClass('z-[101]');
    expect(
      screen.getByText('소중한 사진을 불러오고 있어요')
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: '데스크톱 브라우저 권장 안내' })
    ).not.toBeInTheDocument();

    // Now resize screen width to 1200px (< 1340px)
    act(() => {
      window.innerWidth = 1200;
      window.dispatchEvent(new Event('resize'));
    });

    rerender(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
        <SaveModal
          isLoading={true}
          isFail={false}
          pendingInvitation={null}
          loadingMessage="소중한 사진을 불러오고 있어요"
          retry={jest.fn()}
          onClose={jest.fn()}
        />
      </EditorViewportGuard>
    );

    const notice = screen.getByRole('region', {
      name: '데스크톱 브라우저 권장 안내',
    });
    expect(notice).toBeInTheDocument();
    expect(notice).toHaveClass('z-[40000]');

    // Both are direct children of document.body
    expect(notice.parentElement).toBe(document.body);
    expect(saveModal.parentElement).toBe(document.body);

    // Notice has z-[40000] and SaveModal has z-[101], so notice stacks on top
    const noticeZIndex = parseInt(
      notice.className.match(/z-\[(\d+)\]/)?.[1] ?? '0',
      10
    );
    const saveModalZIndex = parseInt(
      saveModal.className.match(/z-\[(\d+)\]/)?.[1] ?? '0',
      10
    );
    expect(noticeZIndex).toBeGreaterThan(saveModalZIndex);
  });

  it('restores editor view and unmounts notice when screen is widened back >= 1340px', () => {
    window.innerWidth = 1000;

    const { rerender } = render(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
        <SaveModal
          isLoading={true}
          isFail={false}
          pendingInvitation={null}
          loadingMessage="소중한 사진을 불러오고 있어요"
          retry={jest.fn()}
          onClose={jest.fn()}
        />
      </EditorViewportGuard>
    );

    expect(
      screen.getByRole('region', { name: '데스크톱 브라우저 권장 안내' })
    ).toBeInTheDocument();

    // Expand width back to 1440px
    act(() => {
      window.innerWidth = 1440;
      window.dispatchEvent(new Event('resize'));
    });

    rerender(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
        <SaveModal
          isLoading={true}
          isFail={false}
          pendingInvitation={null}
          loadingMessage="소중한 사진을 불러오고 있어요"
          retry={jest.fn()}
          onClose={jest.fn()}
        />
      </EditorViewportGuard>
    );

    expect(
      screen.queryByRole('region', { name: '데스크톱 브라우저 권장 안내' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('소중한 사진을 불러오고 있어요')
    ).toBeInTheDocument();
  });

  it('모바일 제작 안내에서도 공통 메뉴를 열고 Create를 다시 누르면 닫는다', () => {
    window.innerWidth = 390;
    window.matchMedia = jest.fn().mockReturnValue({
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    });
    render(<EditorViewportGuard>{null}</EditorViewportGuard>);

    const toggle = screen.getByRole('button', { name: '메뉴' });
    const nav = screen.getByRole('navigation', { name: '주 메뉴' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', nav.id);
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(
      within(nav)
        .getAllByRole('link')
        .map(link => [link.textContent, link.getAttribute('href')])
    ).toEqual([
      ['Create', '/editor'],
      ['Gallery', '/gallery'],
      ['FAQ', '/faq'],
    ]);
    expect(
      within(nav).getByRole('button', { name: 'Login' })
    ).toBeInTheDocument();
    fireEvent.click(within(nav).getByRole('link', { name: 'Create' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('모바일 메뉴에서 연 로그인 창은 제작 안내보다 위에 표시한다', async () => {
    window.innerWidth = 390;
    render(<EditorViewportGuard>{null}</EditorViewportGuard>);
    const notice = screen.getByRole('region', {
      name: '데스크톱 브라우저 권장 안내',
    });
    fireEvent.click(within(notice).getByRole('button', { name: 'Login' }));
    fireEvent.click(await screen.findByRole('button', { name: '알겠어요' }));
    const dialog = await screen.findByRole('dialog', { name: 'Invia 로그인' });
    const zIndex = (element: HTMLElement) =>
      Number(element.className.match(/z-\[(\d+)\]/)?.[1]);
    expect(zIndex(dialog)).toBeGreaterThan(zIndex(notice));
  });

  it('로그인 상태라면 제작 안내에서도 My Page와 Logout을 표시한다', () => {
    window.innerWidth = 390;
    render(<EditorViewportGuard initialIsLoggedIn>{null}</EditorViewportGuard>);
    const nav = within(screen.getByRole('navigation', { name: '주 메뉴' }));
    expect(nav.getByRole('button', { name: /My Page/ })).toBeInTheDocument();
    expect(nav.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
    expect(nav.queryByRole('button', { name: 'Login' })).toBeNull();
  });

  it('keeps a way out of the notice: gallery and FAQ links stay reachable', () => {
    window.innerWidth = 390;

    render(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
      </EditorViewportGuard>
    );

    const galleryLink = screen
      .getAllByRole('link')
      .find(
        link =>
          link.getAttribute('href') === '/gallery' &&
          link.textContent?.includes('갤러리 둘러보기')
      );
    const faqLink = screen
      .getAllByRole('link')
      .find(
        link =>
          link.getAttribute('href') === '/faq' &&
          link.textContent?.includes('FAQ 살펴보기')
      );

    expect(galleryLink).toBeDefined();
    expect(faqLink).toBeDefined();

    const description = screen.getByText(/섬세한 편집을 위해/);
    // 같은 안내를 두 번 반복하지 않는다. (NEW-40)
    expect(description.textContent).toBe(
      `섬세한 편집을 위해 ${DESKTOP_CONTENT_MIN_WIDTH}px 이상의 데스크톱 브라우저에서 열어주세요.`
    );
    expect(description.textContent?.match(/1340px/g)).toHaveLength(1);
  });

  it('좁은 화면 안내에 내게 PC 링크 보내기 버튼을 함께 보여 준다', () => {
    window.innerWidth = 390;

    render(
      <EditorViewportGuard>
        <div data-testid="editor-content">Editor Body</div>
      </EditorViewportGuard>
    );

    expect(
      screen.getByRole('button', { name: /내게 PC 링크 보내기/ })
    ).toBeInTheDocument();
    expect(screen.getByText('CONTINUE ON DESKTOP')).toBeInTheDocument();
  });
});
