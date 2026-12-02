import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import EditorViewportGuard from '@/app/editor/components/EditorViewportGuard';

import EditorDraftRecoveryDialog from './EditorDraftRecoveryDialog';
import { BLANK_EDITOR_DRAFT_KEY, discardEditorDraft } from './editorDraft';

import type { EditorDraftSnapshot } from './editorDraft';

const NOW = new Date(2026, 10, 26, 20, 0).getTime();

jest.mock('next/navigation', () => ({
  usePathname: () => '/editor',
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock('@/shared/assets/logo/invia-logo.svg', () => () => null);

jest.mock('./editorDraft', () => ({
  ...jest.requireActual('./editorDraft'),
  discardEditorDraft: jest.fn(),
}));

function createDraft(
  overrides: Partial<EditorDraftSnapshot> = {}
): EditorDraftSnapshot {
  return {
    version: 1,
    savedAt: NOW - 12 * 60 * 1000,
    bulkData: {
      backgroundColor: '#ffffff',
      titleData: {
        font: 'font-lineseed',
        fontSize: '20px',
        fontWeight: '700',
        color: '#111111',
        isDefault: false,
      },
      bodyData: {
        font: 'font-lineseed',
        fontSize: '16px',
        fontWeight: '500',
        color: '#222222',
        isDefault: false,
      },
      isZoom: false,
      scrollAnimation: {
        animationType: 'fade-up',
        triggerMode: 'down-only',
        animationDurationMs: 700,
        animationEasing: 'natural',
      },
    },
    blocks: [],
    images: [],
    shareUrl: {
      title: '',
      description: '',
      images: [],
      urlTitle: '',
      urlDescription: '',
      urlImage: [],
      showLocationButton: false,
    },
    bgm: {
      selectedBgmId: null,
      isLoop: false,
      volume: 0.2,
      userBgmTitle: null,
      userBgmDuration: null,
      userBgmFileId: null,
    },
    audioFile: null,
    mainPoster: { version: '7.1.0', objects: [] },
    ...overrides,
  };
}

function renderDialog(
  overrides: {
    draft?: EditorDraftSnapshot;
    isLoggedIn?: boolean;
    onResume?: jest.Mock;
    onDiscard?: jest.Mock;
  } = {}
) {
  const onResume = overrides.onResume ?? jest.fn();
  const onDiscard = overrides.onDiscard ?? jest.fn();

  render(
    <EditorDraftRecoveryDialog
      draft={overrides.draft ?? createDraft()}
      draftKey={BLANK_EDITOR_DRAFT_KEY}
      now={NOW}
      isLoggedIn={overrides.isLoggedIn}
      onResume={onResume}
      onDraftChange={jest.fn()}
      onDiscard={onDiscard}
    />
  );

  return { onResume, onDiscard };
}

describe('EditorDraftRecoveryDialog', () => {
  beforeEach(() => {
    jest.mocked(discardEditorDraft).mockReset().mockResolvedValue({ status: 'discarded' });
  });

  it('초안 내용과 저장 시각을 알려 주는 대화상자로 열린다', () => {
    renderDialog();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName('작성 중이던 초대장이 있어요');
    expect(screen.getByTestId('editor-draft-recovery-summary')).toHaveTextContent(
      '아직 제목을 넣지 않은 초대장'
    );
    expect(screen.getByTestId('editor-draft-recovery-facts')).toHaveTextContent(
      '표지 아직 없음'
    );
    expect(screen.getByTestId('editor-draft-recovery-facts')).toHaveTextContent(
      '블록·사진 없음'
    );
    expect(
      screen.getByTestId('editor-draft-recovery-saved-at')
    ).toHaveTextContent('12분 전 저장');
  });

  it('제목과 표지·블록 수로 어떤 초안인지 구분하게 한다', () => {
    renderDialog({
      draft: createDraft({
        shareUrl: {
          ...createDraft().shareUrl,
          title: '민수와 서연의 결혼식',
          urlTitle: '민수와 서연의 결혼식',
        },
        blocks: [
          { id: 'block-1', component: 'gallery' },
          { id: 'block-2', component: 'guestbook' },
          { id: 'block-3', component: 'place' },
        ] as EditorDraftSnapshot['blocks'],
        images: [
          { id: 'gallery', file: new File(['a'], 'a.png', { type: 'image/png' }) },
        ],
        mainPoster: {
          version: '7.1.0',
          objects: [{ type: 'textbox' }],
        } as EditorDraftSnapshot['mainPoster'],
      }),
    });

    expect(screen.getByTestId('editor-draft-recovery-summary')).toHaveTextContent(
      '민수와 서연의 결혼식'
    );
    const facts = screen.getByTestId('editor-draft-recovery-facts');
    expect(facts).toHaveTextContent('표지 선택함');
    expect(facts).toHaveTextContent('블록 3개');
    expect(facts).toHaveTextContent('사진 1장');
    expect(
      screen.queryByTestId('editor-draft-recovery-poster-hint')
    ).not.toBeInTheDocument();
  });

  it('표지를 고르지 않은 초안에는 빈 첫 화면을 안내한다', () => {
    renderDialog({
      draft: createDraft({
        blocks: [
          { id: 'block-1', component: 'greeting' },
        ] as EditorDraftSnapshot['blocks'],
      }),
    });

    expect(
      screen.getByTestId('editor-draft-recovery-poster-hint')
    ).toHaveTextContent('표지를 고르지 않아 하객이 보는 첫 화면이 비어 있어요');
  });

  it('창을 좁히면 안내 링크로 이동하고 다시 넓히면 초안 삭제 확인으로 돌아온다', async () => {
    const originalWidth = window.innerWidth;
    const resize = (width: number) => {
      act(() => {
        window.innerWidth = width;
        window.dispatchEvent(new Event('resize'));
      });
    };
    const user = userEvent.setup();
    const onResume = jest.fn();
    try {
      resize(1440);
      render(
        <EditorViewportGuard>
          <EditorDraftRecoveryDialog
            draft={createDraft()}
            draftKey={BLANK_EDITOR_DRAFT_KEY}
            onResume={onResume}
            onDraftChange={jest.fn()}
            onDiscard={jest.fn()}
          />
        </EditorViewportGuard>
      );
      await user.click(
        screen.getByRole('button', { name: '초안 삭제 후 새로 시작' })
      );
      resize(390);
      expect(screen.queryByRole('dialog', { hidden: true })).toBeNull();
      expect(screen.getByRole('link', { name: '홈으로 돌아가기' })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('link', { name: '갤러리 둘러보기' })).toHaveFocus();
      await user.keyboard('{Escape}');
      resize(1440);
      expect(screen.getByRole('button', { name: '취소' })).toHaveFocus();
      expect(onResume).not.toHaveBeenCalled();
      expect(discardEditorDraft).not.toHaveBeenCalled();
    } finally {
      resize(originalWidth);
    }
  });

  it('되돌릴 수 없는 선택이 아니라 이어서 쓰는 쪽에 먼저 포커스를 둔다', async () => {
    renderDialog();

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: '이어서 작성' })
      ).toHaveFocus()
    );
  });

  it('이어서 작성을 고르면 초안을 그대로 연다', () => {
    const { onResume, onDiscard } = renderDialog();

    fireEvent.click(screen.getByRole('button', { name: '이어서 작성' }));

    expect(onResume).toHaveBeenCalledTimes(1);
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it('초안을 이어서 작성하거나 삭제 후 새로 시작할 수 있다', () => {
    renderDialog();

    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getByRole('button', { name: '이어서 작성' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '초안 삭제 후 새로 시작' })).toBeInTheDocument();
  });

  it('로그인 상태면 로그인 전 안내 대신 기기에 남은 초안이라고 알려 준다', () => {
    renderDialog({ isLoggedIn: true });

    expect(screen.getByRole('dialog')).toHaveTextContent(
      '로그인 계정과 별개로 이 기기에 남아 있는 초안이에요'
    );
    expect(screen.getByRole('dialog')).not.toHaveTextContent(
      '로그인하기 전에 저장하려던 작업이에요'
    );
  });

  it('로그인하지 않았다면 로그인 전에 저장한 작업이라고 알려 준다', () => {
    renderDialog();

    expect(screen.getByRole('dialog')).toHaveTextContent(
      '로그인하기 전에 저장하려던 작업이에요'
    );
  });

  it('대화상자 접근성 설명에 초안 제목, 구성 요소, 저장 시각이 모두 포함된다', () => {
    renderDialog();

    const dialog = screen.getByRole('dialog');
    const summaryText =
      screen.getByTestId('editor-draft-recovery-summary').textContent ?? '';
    const savedAtElement = screen.getByTestId('editor-draft-recovery-saved-at');
    const savedAtText = savedAtElement.textContent ?? '';

    expect(savedAtElement).toHaveAttribute('id');
    expect(dialog).toHaveAttribute(
      'aria-describedby',
      expect.stringContaining(savedAtElement.getAttribute('id') ?? '')
    );
    expect(dialog).toHaveAccessibleDescription(
      expect.stringContaining(summaryText)
    );
    expect(dialog).toHaveAccessibleDescription(
      expect.stringContaining(savedAtText)
    );
    expect(dialog).toHaveAccessibleDescription(
      expect.stringContaining('초안은 일주일 동안 보관돼요.')
    );
  });

  it('초안 삭제는 한 번 더 묻고, 취소하면 아무것도 지우지 않는다', async () => {
    const { onDiscard } = renderDialog();

    fireEvent.click(screen.getByRole('button', { name: '초안 삭제 후 새로 시작' }));

    const confirmGroup = screen.getByRole('group', { name: '초안 삭제 확인' });
    expect(confirmGroup).toHaveTextContent('되돌릴 수 없어요');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '취소' })).toHaveFocus()
    );

    fireEvent.click(screen.getByRole('button', { name: '취소' }));

    expect(discardEditorDraft).not.toHaveBeenCalled();
    expect(onDiscard).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('group', { name: '초안 삭제 확인' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '이어서 작성' })
    ).toBeInTheDocument();
  });

  it('삭제를 확인하면 화면에 표시한 초안을 지우고 새로 시작한다', async () => {
    const draft = createDraft();
    const { onDiscard } = renderDialog({ draft });

    fireEvent.click(screen.getByRole('button', { name: '초안 삭제 후 새로 시작' }));
    fireEvent.click(screen.getByRole('button', { name: '삭제하고 시작' }));

    expect(discardEditorDraft).toHaveBeenCalledWith(BLANK_EDITOR_DRAFT_KEY, draft);
    await waitFor(() => expect(onDiscard).toHaveBeenCalledTimes(1));
  });

  it('저장소에서 삭제에 실패하면 확인 화면에서 다시 시도할 수 있다', async () => {
    jest.mocked(discardEditorDraft).mockResolvedValueOnce({ status: 'failed' });
    const { onDiscard } = renderDialog();

    fireEvent.click(screen.getByRole('button', { name: '초안 삭제 후 새로 시작' }));
    fireEvent.click(screen.getByRole('button', { name: '삭제하고 시작' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('초안을 삭제하지 못했어요');
    expect(screen.getByRole('button', { name: '삭제하고 시작' })).toBeEnabled();
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it('Escape는 지우는 쪽이 아니라 남기는 쪽으로 닫는다', () => {
    const { onResume, onDiscard } = renderDialog();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onResume).toHaveBeenCalledTimes(1);
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it('삭제 확인 중의 Escape는 확인만 닫고 초안은 그대로 둔다', () => {
    const { onResume, onDiscard } = renderDialog();

    fireEvent.click(screen.getByRole('button', { name: '초안 삭제 후 새로 시작' }));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onDiscard).not.toHaveBeenCalled();
    expect(onResume).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('group', { name: '초안 삭제 확인' })
    ).not.toBeInTheDocument();
  });
});
