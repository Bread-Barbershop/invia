import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import UploadButton from './UploadButton';

const mockConfirm = jest.fn();
const mockGetObjects = jest.fn();
const mockCanvas = {
  getObjects: mockGetObjects,
  backgroundImage: undefined as unknown,
  backgroundColor: '#ffffff',
};

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn(), refresh: jest.fn() }),
}));
jest.mock('@/shared/hooks/useConfirm', () => ({
  useConfirm: () => ({ confirm: mockConfirm }),
}));
jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricViewContext: () => ({ canvas: mockCanvas }),
}));
jest.mock('./SaveModal', () => ({ SaveModal: () => null }));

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

beforeEach(() => {
  jest.clearAllMocks();
  mockCanvas.backgroundImage = undefined;
  mockCanvas.backgroundColor = '#ffffff';
});

it('표지를 고르지 않은 채 저장하면 빈 첫 화면을 알리고 저장을 멈춘다', async () => {
  mockGetObjects.mockReturnValue([]);
  mockConfirm.mockResolvedValue(false);
  render(<UploadButton upload={upload} />);

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  await waitFor(() =>
    expect(mockConfirm).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('표지를 아직 고르지 않았어요'),
        confirmText: '그대로 저장',
        cancelText: '표지 고르기',
      })
    )
  );
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('표지가 비어 있을 때 취소하면 표지 패널로 이동한다', async () => {
  mockGetObjects.mockReturnValue([]);
  mockConfirm.mockResolvedValue(false);
  render(<UploadButton upload={upload} />);

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  await waitFor(() =>
    expect(useEditorStore.getState().selectedId).toBe('mainPoster')
  );
});

it('표지가 비어 있어도 그대로 저장을 고르면 저장을 진행한다', async () => {
  mockGetObjects.mockReturnValue([]);
  mockConfirm.mockResolvedValue(true);
  render(<UploadButton upload={upload} />);

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
});

it('배경색만 지정한 표지는 빈 표지로 보지 않는다', async () => {
  mockGetObjects.mockReturnValue([]);
  mockCanvas.backgroundColor = '#101010';
  mockConfirm.mockResolvedValue(true);
  render(<UploadButton upload={upload} />);

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  await waitFor(() =>
    expect(mockConfirm.mock.calls[0][0].message).not.toContain(
      '표지를 아직 고르지 않았어요'
    )
  );
});

it('저장할 표지 내용이 있으면 빈 표지 안내를 띄우지 않는다', async () => {
  mockGetObjects.mockReturnValue([{ text: 'WEDDING DAY' }]);
  mockConfirm.mockResolvedValue(true);
  render(<UploadButton upload={upload} />);

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
  expect(mockConfirm.mock.calls[0][0].message).not.toContain(
    '표지를 아직 고르지 않았어요'
  );
});
