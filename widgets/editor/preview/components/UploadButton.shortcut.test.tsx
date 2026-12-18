import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useToastStore } from '@/shared/store/useToastStore';
import { registerPendingPhotoReplacement } from '@/shared/utils/pendingPhotoReplacement';

import { prepareEditorForSave } from './fixtures/saveReview';
import UploadButton from './UploadButton';

const mockConfirm = jest.fn();
const mockGetObjects = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn(), refresh: jest.fn() }),
}));
jest.mock('@/shared/hooks/useConfirm', () => ({
  useConfirm: () => ({ confirm: mockConfirm }),
}));
jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricViewContext: () => ({ canvas: { getObjects: mockGetObjects } }),
}));
jest.mock('./SaveModal', () => ({ SaveModal: () => null }));

const createUpload = (overrides: Record<string, unknown> = {}) => ({
  handleUpload: jest.fn(),
  isLoading: false,
  isFail: false,
  isAuthRequired: false,
  isDraftPersisted: false,
  isCleaningUp: false,
  pendingInvitation: null,
  loadingMessage: '',
  photoProgress: undefined,
  ...overrides,
});

const pressSaveShortcut = (init: {
  key: string;
  code?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  isComposing?: boolean;
}) => {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    ...init,
  });
  act(() => {
    document.body.dispatchEvent(event);
  });
  return event;
};

beforeEach(() => {
  jest.clearAllMocks();
  useToastStore.setState({ message: null, isVisible: false });
  prepareEditorForSave();
  mockGetObjects.mockReturnValue([{ text: '고관우 · 라니' }]);
  document.body.innerHTML = '';
});

it('저장 버튼에 Ctrl+S / ⌘+S 단축키를 알려 주는 안내가 붙어 있다', () => {
  render(<UploadButton upload={createUpload()} />);
  const button = screen.getByRole('button', { name: '모두 저장하기' });

  expect(button).toHaveAttribute('aria-keyshortcuts', 'Control+S Meta+S');
  expect(button).toHaveAttribute('title', '모두 저장하기 (Ctrl+S / ⌘+S)');
  expect(button).toHaveTextContent('Ctrl+S');
});

it('Ctrl+S 로 버튼과 같은 확인 절차를 거쳐 저장한다', async () => {
  const upload = createUpload();
  mockGetObjects.mockReturnValue([
    { text: '고관우 · 라니' },
    { text: '8TH AUGUST 2026' },
  ]);
  mockConfirm.mockResolvedValue(true);
  render(<UploadButton upload={upload} />);

  const event = pressSaveShortcut({ key: 's', ctrlKey: true });

  expect(event.defaultPrevented).toBe(true);
  expect(screen.getByText('표지와 본문 정보가 달라요')).toBeVisible();
  expect(upload.handleUpload).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:'그대로 저장'}));
  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
});

it('⌘+S 로도 저장을 시작한다', async () => {
  const upload = createUpload();
  mockConfirm.mockResolvedValue(true);
  render(<UploadButton upload={upload} />);

  pressSaveShortcut({ key: 'S', metaKey: true });

  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
});

it('확인 창에서 돌아가기를 고르면 저장하지 않는다', async () => {
  const upload = createUpload();
  mockConfirm.mockResolvedValue(false);
  render(<UploadButton upload={upload} />);

  pressSaveShortcut({ key: 's', ctrlKey: true });

  await waitFor(() => expect(mockConfirm).toHaveBeenCalledTimes(1));
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('이미 저장 중이면 단축키로 다시 저장하지 않는다', () => {
  const upload = createUpload({ isLoading: true });
  render(<UploadButton upload={upload} />);

  const event = pressSaveShortcut({ key: 's', ctrlKey: true });

  expect(event.defaultPrevented).toBe(true);
  expect(mockConfirm).not.toHaveBeenCalled();
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('사진 처리 중 Ctrl+S는 저장하지 않고 안내한다', () => {
  const upload = createUpload();
  const release = registerPendingPhotoReplacement();
  try {
    render(<UploadButton upload={upload} />);

    const event = pressSaveShortcut({ key: 's', ctrlKey: true });
    const commandEvent = pressSaveShortcut({ key: 's', metaKey: true });

    expect(event.defaultPrevented).toBe(true);
    expect(commandEvent.defaultPrevented).toBe(true);
    expect(mockConfirm).not.toHaveBeenCalled();
    expect(upload.handleUpload).not.toHaveBeenCalled();
    expect(useToastStore.getState().message).toBe(
      '사진을 처리하고 있어요. 잠시 후 다시 저장해 주세요.'
    );
  } finally {
    release();
  }
});

it('다른 모달이 열려 있으면 단축키로 저장하지 않는다', () => {
  const upload = createUpload();
  render(<UploadButton upload={upload} />);
  document.body.insertAdjacentHTML(
    'beforeend',
    '<div role="dialog" aria-modal="true">블록을 삭제할까요?</div>'
  );

  pressSaveShortcut({ key: 's', ctrlKey: true });

  expect(mockConfirm).not.toHaveBeenCalled();
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('Shift·Alt 조합이나 한글 조합 중에는 저장하지 않는다', () => {
  const upload = createUpload();
  render(<UploadButton upload={upload} />);

  pressSaveShortcut({ key: 's', ctrlKey: true, shiftKey: true });
  pressSaveShortcut({ key: 's', metaKey: true, altKey: true });
  pressSaveShortcut({ key: 's', ctrlKey: true, isComposing: true });

  expect(mockConfirm).not.toHaveBeenCalled();
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('버튼 클릭도 단축키와 같은 확인 문구를 쓴다', async () => {
  const upload = createUpload();
  mockConfirm.mockResolvedValue(true);
  render(<UploadButton upload={upload} />);

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  await waitFor(() => expect(mockConfirm).toHaveBeenCalledTimes(1));
  expect(mockConfirm.mock.calls[0][0].message).toContain(
    '저장하시겠습니까?'
  );
  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
});
