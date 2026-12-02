import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useToastStore } from '@/shared/store/useToastStore';

import MobileEditorShareButton, {
  EDITOR_LINK_COPIED_TOAST,
  EDITOR_LINK_COPY_FAILED_TOAST,
  EDITOR_LINK_GUIDE_COPY,
  SAVED_EDITOR_LINK_COPIED_TOAST,
  SAVED_EDITOR_LINK_GUIDE_COPY,
  TEMPLATE_EDITOR_LINK_COPIED_TOAST,
  TEMPLATE_EDITOR_LINK_GUIDE_COPY,
} from './MobileEditorShareButton';

type ShareMock = jest.Mock<Promise<void>, [{ title?: string; url?: string }]>;

const setNavigatorMember = (key: string, value: unknown) => {
  Object.defineProperty(window.navigator, key, {
    configurable: true,
    value,
  });
};

const installPointer = (kind: 'coarse' | 'fine') => {
  const matchMedia = jest.fn((query: string) => ({
    matches: kind === 'coarse' && query === '(pointer: coarse)',
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: matchMedia,
  });
  return matchMedia;
};

const installClipboard = () => {
  const writeText = jest.fn<Promise<void>, [string]>();
  setNavigatorMember('clipboard', { writeText });
  Object.defineProperty(window, 'isSecureContext', {
    configurable: true,
    value: true,
  });
  return writeText;
};

const currentUrl = () => window.location.href;

const clickShareButton = () =>
  fireEvent.click(
    screen.getByRole('button', { name: /내게 PC 링크 보내기/ })
  );

describe('MobileEditorShareButton', () => {
  let originalClipboard: unknown;
  let originalShare: unknown;
  let originalMatchMedia: typeof window.matchMedia;

  beforeEach(() => {
    originalClipboard = window.navigator.clipboard;
    originalShare = (window.navigator as unknown as { share?: unknown }).share;
    originalMatchMedia = window.matchMedia;
    window.history.replaceState({}, '', '/editor');
    // 기본값은 모바일(터치 중심 포인터) 환경이다.
    installPointer('coarse');
    useToastStore.setState({ message: null, isVisible: false });
    jest.clearAllMocks();
  });

  afterEach(() => {
    window.history.replaceState({}, '', '/');
    window.matchMedia = originalMatchMedia;
    setNavigatorMember('clipboard', originalClipboard);
    if (originalShare === undefined) {
      delete (window.navigator as unknown as { share?: unknown }).share;
    } else {
      setNavigatorMember('share', originalShare);
    }
    useToastStore.setState({ message: null, isVisible: false });
  });

  it('공유 시트를 지원하면 현재 편집기 주소로 공유 시트를 열고 토스트는 띄우지 않는다', async () => {
    const share = jest.fn().mockResolvedValue(undefined) as ShareMock;
    setNavigatorMember('share', share);
    const writeText = installClipboard();

    render(<MobileEditorShareButton />);
    clickShareButton();

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(share).toHaveBeenCalledWith({
      title: 'Invia 초대장 편집기',
      url: currentUrl(),
    });
    expect(writeText).not.toHaveBeenCalled();
    expect(useToastStore.getState().message).toBeNull();
  });

  it('데스크톱(pointer: fine)에서는 공유 시트가 있어도 호출하지 않고 바로 복사·안내 토스트로 처리한다', async () => {
    const share = jest.fn().mockResolvedValue(undefined) as ShareMock;
    setNavigatorMember('share', share);
    installPointer('fine');
    const writeText = installClipboard();
    writeText.mockResolvedValue(undefined);

    render(<MobileEditorShareButton />);
    clickShareButton();

    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(currentUrl())
    );
    expect(share).not.toHaveBeenCalled();
    expect(useToastStore.getState().message).toBe(EDITOR_LINK_COPIED_TOAST);
    expect(useToastStore.getState().variant).toBe('success');
    expect(useToastStore.getState().isVisible).toBe(true);
  });

  it('matchMedia가 없는 환경에서도 공유 시트 대신 복사로 동작한다', async () => {
    const share = jest.fn().mockResolvedValue(undefined) as ShareMock;
    setNavigatorMember('share', share);
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    const writeText = installClipboard();
    writeText.mockResolvedValue(undefined);

    render(<MobileEditorShareButton />);
    clickShareButton();

    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(currentUrl())
    );
    expect(share).not.toHaveBeenCalled();
    expect(useToastStore.getState().message).toBe(EDITOR_LINK_COPIED_TOAST);
  });

  it('공유 시트를 취소(AbortError)하면 오류로 보지 않고 조용히 끝낸다', async () => {
    const abort = new DOMException('공유 취소', 'AbortError');
    const share = jest.fn().mockRejectedValue(abort) as ShareMock;
    setNavigatorMember('share', share);
    const writeText = installClipboard();

    render(<MobileEditorShareButton />);
    clickShareButton();

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(writeText).not.toHaveBeenCalled();
    expect(useToastStore.getState().message).toBeNull();
    expect(useToastStore.getState().isVisible).toBe(false);
  });

  it('공유 시트를 띄우지 못하면 링크를 클립보드에 복사하고 안내 토스트를 띄운다', async () => {
    delete (window.navigator as unknown as { share?: unknown }).share;
    const writeText = installClipboard();
    writeText.mockResolvedValue(undefined);

    render(<MobileEditorShareButton />);
    clickShareButton();

    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(currentUrl())
    );
    expect(useToastStore.getState().message).toBe(EDITOR_LINK_COPIED_TOAST);
    expect(useToastStore.getState().variant).toBe('success');
    expect(useToastStore.getState().isVisible).toBe(true);
  });

  it('공유 호출이 AbortError가 아닌 이유로 실패하면 복사로 대체한다', async () => {
    const share = jest
      .fn()
      .mockRejectedValue(new Error('NotAllowedError')) as ShareMock;
    setNavigatorMember('share', share);
    const writeText = installClipboard();
    writeText.mockResolvedValue(undefined);

    render(<MobileEditorShareButton />);
    clickShareButton();

    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(currentUrl())
    );
    expect(useToastStore.getState().message).toBe(EDITOR_LINK_COPIED_TOAST);
  });

  it('복사까지 실패하면 직접 복사하도록 오류 토스트를 띄운다', async () => {
    delete (window.navigator as unknown as { share?: unknown }).share;
    const writeText = installClipboard();
    writeText.mockRejectedValue(new Error('denied'));

    render(<MobileEditorShareButton />);
    clickShareButton();

    await waitFor(() =>
      expect(useToastStore.getState().message).toBe(
        EDITOR_LINK_COPY_FAILED_TOAST
      )
    );
    expect(useToastStore.getState().variant).toBe('error');
  });

  it('새 초안(/editor) 경로에서는 미저장 초안이 PC로 옮겨지지 않는다는 범위를 안내한다', async () => {
    window.history.replaceState({}, '', '/editor');
    installPointer('fine');
    const writeText = installClipboard();
    writeText.mockResolvedValue(undefined);

    render(<MobileEditorShareButton />);

    expect(screen.getByText(EDITOR_LINK_GUIDE_COPY)).toBeInTheDocument();
    clickShareButton();
    await waitFor(() =>
      expect(useToastStore.getState().message).toBe(EDITOR_LINK_COPIED_TOAST)
    );
  });

  it('템플릿(/editor?template=...) 경로에서는 선택한 템플릿 링크 범위로 안내한다', async () => {
    window.history.replaceState({}, '', '/editor?template=showcase-1');
    installPointer('fine');
    const writeText = installClipboard();
    writeText.mockResolvedValue(undefined);

    render(<MobileEditorShareButton />);

    expect(
      screen.getByText(TEMPLATE_EDITOR_LINK_GUIDE_COPY)
    ).toBeInTheDocument();
    clickShareButton();
    await waitFor(() =>
      expect(useToastStore.getState().message).toBe(
        TEMPLATE_EDITOR_LINK_COPIED_TOAST
      )
    );
  });

  it('저장된 초대장(/editor/[id]?uuid=...) 경로에서는 저장된 초대장 링크로 이어서 편집할 수 있음을 안내한다', async () => {
    window.history.replaceState(
      {},
      '',
      '/editor/folder-123?uuid=invitation-456'
    );
    installPointer('fine');
    const writeText = installClipboard();
    writeText.mockResolvedValue(undefined);

    render(<MobileEditorShareButton />);

    expect(screen.getByText(SAVED_EDITOR_LINK_GUIDE_COPY)).toBeInTheDocument();
    clickShareButton();
    await waitFor(() =>
      expect(useToastStore.getState().message).toBe(
        SAVED_EDITOR_LINK_COPIED_TOAST
      )
    );
  });
});
