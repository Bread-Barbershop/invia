import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { prepareEditorForSave } from './fixtures/saveReview';
import UploadButton from './UploadButton';

const mockConfirm = jest.fn();
const mockSaveModalState = { shouldThrow: true };

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn(), refresh: jest.fn() }),
}));
jest.mock('@/shared/hooks/useConfirm', () => ({
  useConfirm: () => ({ confirm: mockConfirm }),
}));
jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricViewContext: () => ({
    canvas: { getObjects: () => [{ text: '고관우 · 라니' }] },
  }),
}));
jest.mock('./SaveModal', () => ({
  SaveModal: () => {
    if (mockSaveModalState.shouldThrow) {
      throw new Error('save modal chunk failed');
    }
    return <div data-testid="save-modal-stub">저장 창</div>;
  },
}));

const upload = {
  handleUpload: jest.fn(),
  isLoading: false,
  isFail: false,
  isAuthRequired: false,
  isDraftPersisted: false,
  isCleaningUp: false,
  pendingInvitation: null,
  loadingMessage: '',
  photoProgress: undefined,
};

describe('저장·공유 모달 오류 격리', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockConfirm.mockResolvedValue(true);
    mockSaveModalState.shouldThrow = true;
    prepareEditorForSave();
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('저장 모달이 실패해도 편집 화면은 남고 다시 시도할 수 있다', async () => {
    render(<UploadButton upload={upload} />);

    fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        '저장·공유 창을 불러오지 못했어요.'
      )
    );
    expect(screen.getByRole('button', { name: '모두 저장하기' })).toBeVisible();
    expect(upload.handleUpload).toHaveBeenCalledTimes(1);

    mockSaveModalState.shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(screen.getByTestId('save-modal-stub')).toBeInTheDocument();
  });

  it('저장 모달 오류 안내를 닫아 편집기로 돌아올 수 있다', async () => {
    render(<UploadButton upload={upload} />);

    fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
    await waitFor(() =>
      expect(screen.getByRole('alert')).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
