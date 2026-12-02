import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { ConfirmContainer } from '@/components/molecules/confirm/ConfirmContainer';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useConfirmStore } from '@/shared/store/useConfirmStore';

import UploadButton from './UploadButton';

const mockGetObjects = jest.fn();
const mockCanvas = {
  getObjects: mockGetObjects,
  backgroundImage: undefined as unknown,
  backgroundColor: '#ffffff',
};

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn(), refresh: jest.fn() }),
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

function renderUploadWithConfirm() {
  return render(
    <>
      <UploadButton upload={upload} />
      <ConfirmContainer />
    </>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockCanvas.backgroundImage = undefined;
  mockCanvas.backgroundColor = '#ffffff';
  useEditorStore.setState({ selectedId: 'body-block-1' });
});

afterEach(() => {
  act(() => useConfirmStore.getState().handleClose());
});

it('표지를 고르지 않은 채 저장하면 빈 첫 화면을 알리고 Esc로 닫으면 현재 본문 선택을 유지한다', async () => {
  mockGetObjects.mockReturnValue([]);
  renderUploadWithConfirm();

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  expect(
    await screen.findByText(/표지를 아직 고르지 않았어요/)
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '그대로 저장' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '표지 고르기' })).toBeInTheDocument();

  fireEvent.keyDown(document, { key: 'Escape' });

  await waitFor(() =>
    expect(
      screen.queryByText(/표지를 아직 고르지 않았어요/)
    ).not.toBeInTheDocument()
  );
  expect(useEditorStore.getState().selectedId).toBe('body-block-1');
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('표지가 비어 있을 때 표지 고르기 버튼을 누르면 표지 패널로 이동한다', async () => {
  mockGetObjects.mockReturnValue([]);
  renderUploadWithConfirm();

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  const choosePosterButton = await screen.findByRole('button', {
    name: '표지 고르기',
  });
  fireEvent.click(choosePosterButton);

  await waitFor(() =>
    expect(useEditorStore.getState().selectedId).toBe('mainPoster')
  );
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('표지가 비어 있어도 그대로 저장을 고르면 저장을 진행한다', async () => {
  mockGetObjects.mockReturnValue([]);
  renderUploadWithConfirm();

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  const saveAnywayButton = await screen.findByRole('button', {
    name: '그대로 저장',
  });
  fireEvent.click(saveAnywayButton);

  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
  expect(useEditorStore.getState().selectedId).toBe('body-block-1');
});

it('배경색만 지정한 표지는 빈 표지로 보지 않는다', async () => {
  mockGetObjects.mockReturnValue([]);
  mockCanvas.backgroundColor = '#101010';
  renderUploadWithConfirm();

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  expect(
    await screen.findByText(/저장하시겠습니까\?/)
  ).toBeInTheDocument();
  expect(
    screen.queryByText(/표지를 아직 고르지 않았어요/)
  ).not.toBeInTheDocument();
});

it('저장할 표지 내용이 있으면 빈 표지 안내를 띄우지 않는다', async () => {
  mockGetObjects.mockReturnValue([{ text: 'WEDDING DAY' }]);
  renderUploadWithConfirm();

  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

  expect(
    await screen.findByText(/저장하시겠습니까\?/)
  ).toBeInTheDocument();
  expect(
    screen.queryByText(/표지를 아직 고르지 않았어요/)
  ).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '예' }));
  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
});
