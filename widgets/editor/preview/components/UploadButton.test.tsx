import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { CompactEditorContext } from '@/features/editor/CompactEditorContext';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useToastStore } from '@/shared/store/useToastStore';
import { registerPendingPhotoReplacement } from '@/shared/utils/pendingPhotoReplacement';
import business from '@/public/templates/json/seminar_01.v1.json';
import classic from '@/public/templates/json/wedding_10.v1.json';

import { prepareEditorForSave } from './fixtures/saveReview';
import UploadButton from './UploadButton';

const mockConfirm = jest.fn();
const mockGetObjects = jest.fn();
const mockRender = jest.fn();
const mockFire = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn(), refresh: jest.fn() }),
}));
jest.mock('@/shared/hooks/useConfirm', () => ({
  useConfirm: () => ({ confirm: mockConfirm }),
}));
jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  useFabricViewContext: () => ({
    canvas: {
      getObjects: mockGetObjects,
      requestRenderAll: mockRender,
      fire: mockFire,
    },
  }),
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
  useToastStore.setState({ message: null, isVisible: false });
  prepareEditorForSave();
});

it('사진 처리 중에는 저장 확인을 열지 않고 안내한다', () => {
  const release = registerPendingPhotoReplacement();
  try {
    render(<UploadButton upload={upload} />);
    fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));

    expect(mockConfirm).not.toHaveBeenCalled();
    expect(upload.handleUpload).not.toHaveBeenCalled();
    expect(useToastStore.getState().message).toBe(
      '사진을 처리하고 있어요. 잠시 후 다시 저장해 주세요.'
    );
  } finally {
    release();
  }
});

it('저장 확인이 열린 뒤 사진 처리가 시작되면 저장하지 않고 안내한다', async () => {
  let finishConfirmation!: () => void;
  mockConfirm.mockReturnValue(
    new Promise<boolean>(resolve => {
      finishConfirmation = () => resolve(true);
    })
  );
  mockGetObjects.mockReturnValue([{ text: '고관우 · 라니' }]);
  render(<UploadButton upload={upload} />);
  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
  await waitFor(() => expect(mockConfirm).toHaveBeenCalledTimes(1));

  const release = registerPendingPhotoReplacement();
  try {
    finishConfirmation();
    await waitFor(() =>
      expect(useToastStore.getState().message).toBe(
        '사진을 처리하고 있어요. 잠시 후 다시 저장해 주세요.'
      )
    );
    expect(upload.handleUpload).not.toHaveBeenCalled();
  } finally {
    release();
  }
});

it('표지 확인 창에서 사진 처리가 시작되면 그대로 저장을 막고 안내한다', async () => {
  mockGetObjects.mockReturnValue(classic.objects);
  render(<UploadButton upload={upload} />);
  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
  expect(screen.getByRole('dialog')).toBeVisible();

  const release = registerPendingPhotoReplacement();
  try {
    fireEvent.click(screen.getByRole('button', { name: '그대로 저장' }));
    await waitFor(() =>
      expect(useToastStore.getState().message).toBe(
        '사진을 처리하고 있어요. 잠시 후 다시 저장해 주세요.'
      )
    );
    expect(upload.handleUpload).not.toHaveBeenCalled();
  } finally {
    release();
  }
});

it.each([
  ['클래식 모먼트', classic],
  ['볼드 비즈니스', business],
] as const)(
  '%s 표지의 실제 예시가 남으면 저장 전에 확인하고 취소할 수 있다',
  async (_, template) => {
    mockGetObjects.mockReturnValue(template.objects);
    mockConfirm.mockResolvedValue(false);
    render(<UploadButton upload={upload} />);
    fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
    expect(screen.getByRole('dialog')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: '돌아가기' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(upload.handleUpload).not.toHaveBeenCalled();
  }
);

it('편집한 문구와 장식 제목만 있으면 일반 확인 후 저장한다', async () => {
  mockGetObjects.mockReturnValue([
    { text: 'WEDDING DAY' },
    { text: '고관우 · 라니' },
    { text: '2027-05-22' },
  ]);
  mockConfirm.mockResolvedValue(true);
  render(<UploadButton upload={upload} />);
  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
  expect(mockConfirm.mock.calls[0][0].message).not.toContain('예시 문구');
});

it('일부만 수정해도 남은 예시를 표시하고 그대로 저장을 허용한다', async () => {
  mockGetObjects.mockReturnValue([
    { text: '고관우 · 라니' },
    { text: '8TH AUGUST 2026' },
    { text: 'Speaker — Andrew Jackson', visible: false },
    { text: 'MINSUNG PARK', isOnScreen: () => false },
  ]);
  mockConfirm.mockResolvedValue(true);
  render(<UploadButton upload={upload} />);
  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
  expect(screen.getByText('8TH AUGUST 2026')).toBeVisible();
  expect(screen.queryByText(/Andrew|MINSUNG|고관우/)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: '그대로 저장' }));
  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
  expect(mockRender).not.toHaveBeenCalled();
});

it('선택한 항목만 한 번에 변경하고 그 결과를 저장한다', async () => {
  const layer = (text: string) => ({
    text,
    set: jest.fn(),
    setCoords: jest.fn(),
  });
  const layers = [
    layer('SAT 3:00PM'),
    layer('8TH AUGUST 2026'),
    layer('박민성'),
    layer('김아현'),
    layer('서원 예식당'),
  ];
  useEditorStore
    .getState()
    .addBlock('wedding', 'coupleIntroduction', 'couple', {
      groom: '홍길동',
      bride: '이영희',
    });
  mockGetObjects.mockReturnValue(layers);
  render(<UploadButton upload={upload} />);
  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
  expect(screen.getAllByRole('checkbox')).toHaveLength(5);
  expect(mockRender).not.toHaveBeenCalled();
  expect(layers[0].set).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('checkbox', { name: /신랑/ }));
  fireEvent.click(screen.getByRole('button', { name: '표지에도 적용' }));
  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
  expect(layers[0].set).toHaveBeenCalledWith(
    expect.objectContaining({ text: 'SAT 4:00PM' })
  );
  expect(layers[2].set).not.toHaveBeenCalled();
  expect(layers[3].set).toHaveBeenCalledWith(
    expect.objectContaining({ text: '이영희' })
  );
  expect(mockRender).toHaveBeenCalledTimes(1);
  expect(mockFire).toHaveBeenCalledTimes(1);
});

it('빈 표지에서 닫기는 편집 위치를 유지하고 표지 고르기만 표지로 이동한다', () => {
  mockGetObjects.mockReturnValue([]);
  useEditorStore.getState().selectedBlock('date');
  render(<UploadButton upload={upload} />);
  const button = screen.getByRole('button', { name: '모두 저장하기' });
  fireEvent.click(button);
  fireEvent(
    screen.getByRole('dialog'),
    new Event('cancel', { cancelable: true })
  );
  expect(useEditorStore.getState().selectedId).toBe('date');
  fireEvent.click(button);
  fireEvent.click(screen.getByRole('button', { name: '표지 고르기' }));
  expect(useEditorStore.getState().selectedId).toBe('mainPoster');
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('표지 로딩 중에는 빈 표지로 판단하거나 저장하지 않는다', () => {
  mockGetObjects.mockReturnValue([]);
  useEditorStore.setState({ isLoadingPoster: true });
  try {
    render(<UploadButton upload={upload} />);
    fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(mockConfirm).not.toHaveBeenCalled();
    expect(upload.handleUpload).not.toHaveBeenCalled();
  } finally {
    useEditorStore.setState({ isLoadingPoster: false });
  }
});

it('PC로 이어가기에서 저장 전 확인 항목을 누르면 해당 모바일 편집 도구를 연다', () => {
  const open = jest.fn();
  useEditorStore.getState().updateShareUrl({ title: '' });
  mockGetObjects.mockReturnValue([{ text: '결혼식' }]);
  render(
    <CompactEditorContext.Provider
      value={{ tool: 'transfer', split: false, open }}
    >
      <UploadButton compact upload={upload} />
    </CompactEditorContext.Provider>
  );
  fireEvent.click(screen.getByRole('button', { name: '저장' }));
  fireEvent.click(screen.getByRole('button', { name: '돌아가기' }));
  expect(open).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: '저장' }));
  fireEvent.click(screen.getByRole('button', { name: '제목 입력' }));
  expect(open).toHaveBeenCalledWith('edit');
  expect(useEditorStore.getState().selectedId).toBe('shareUrl');
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('제목 입력을 누르면 공유 설정으로 이동하고 저장을 멈춘다', () => {
  useEditorStore.getState().updateShareUrl({ title: '' });
  mockGetObjects.mockReturnValue([{ text: '결혼식' }]);
  render(<UploadButton upload={upload} />);
  fireEvent.click(screen.getByRole('button', { name: '모두 저장하기' }));
  fireEvent.click(screen.getByRole('button', { name: '제목 입력' }));
  expect(useEditorStore.getState().selectedId).toBe('shareUrl');
  expect(upload.handleUpload).not.toHaveBeenCalled();
});

it('달력과 다른 날짜만 입력한 D-Day를 저장 전에 확인하고 해당 블록으로 이동한다', async () => {
  mockGetObjects.mockReturnValue([{ text: '결혼식' }]);
  const editor = useEditorStore.getState();
  editor.addBlock('wedding', 'countdown', 'timer', {
    eventDateTime: '2027-05-23',
  });
  render(<UploadButton upload={upload} />);
  const save = screen.getByRole('button', { name: '모두 저장하기' });
  fireEvent.click(save);
  expect(
    screen.getByText(/달력 2027-05-22 16:00.*D-Day 2027-05-23/)
  ).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'D-Day 확인' }));
  expect(useEditorStore.getState().selectedId).toBe('timer');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(upload.handleUpload).not.toHaveBeenCalled();

  fireEvent.click(save);
  fireEvent.click(screen.getByRole('button', { name: '그대로 저장' }));
  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
  expect(
    useEditorStore.getState().block.find(block => block.id === 'timer')?.props
  ).toMatchObject({ eventDateTime: '2027-05-23' });
});

it('빈 블록만 있어도 확인 목록을 열고 선택한 블록으로 이동하거나 그대로 저장한다', async () => {
  mockGetObjects.mockReturnValue([{ text: '결혼식' }]);
  const editor = useEditorStore.getState();
  editor.addBlock('wedding', 'gallery', 'gallery-empty', { images: [] });
  editor.addBlock('wedding', 'faq', 'faq-empty', { items: [] });
  editor.selectedBlock('date');
  render(<UploadButton upload={upload} />);
  const save = screen.getByRole('button', { name: '모두 저장하기' });
  fireEvent.click(save);
  expect(
    screen.getByRole('heading', { name: '내용이 비어 있는 페이지 2개' })
  ).toBeVisible();
  expect(
    screen.getByRole('button', { name: '갤러리 사진 추가하기' })
  ).toBeVisible();
  fireEvent.click(
    screen.getByRole('button', { name: '자주 묻는 질문 답변 입력하기' })
  );
  expect(useEditorStore.getState().selectedId).toBe('faq-empty');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(upload.handleUpload).not.toHaveBeenCalled();

  fireEvent.click(save);
  fireEvent.click(screen.getByRole('button', { name: '그대로 저장' }));
  await waitFor(() => expect(upload.handleUpload).toHaveBeenCalledTimes(1));
  expect(useEditorStore.getState().block.map(item => item.id)).toEqual(
    expect.arrayContaining(['gallery-empty', 'faq-empty'])
  );
});
