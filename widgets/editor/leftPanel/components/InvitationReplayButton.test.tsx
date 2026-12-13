import { act, fireEvent, render, screen } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import LeftPanel from '../LeftPanel';

import { InvitationReplayButton } from './InvitationReplayButton';

jest.mock('@/shared/assets/icons/sectionArrow.svg', () => () => null);
jest.mock('./BulkEdit', () => ({
  __esModule: true,
  default: () => <div data-testid="bulk-edit">BulkEdit</div>,
}));
jest.mock('./Edit', () => ({
  __esModule: true,
  default: () => <div data-testid="edit">Edit</div>,
}));

describe('처음부터 보기 버튼 배치 및 활성화 강조', () => {
  beforeEach(() => act(() => useEditorStore.getState().reset()));

  it('전체 스타일 카드 밖 위 오른쪽에 처음부터 보기 버튼을 배치한다', () => {
    render(<LeftPanel />);

    const replayButton = screen.getByRole('button', { name: '처음부터 보기' });
    const globalStyleToggle = screen.getByRole('button', {
      name: '전체 스타일',
    });

    expect(replayButton.parentElement).toHaveClass('justify-end');
    expect(globalStyleToggle.contains(replayButton)).toBe(false);
    expect(
      replayButton.compareDocumentPosition(globalStyleToggle) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('초기 불러오기 후에는 기본 활성 상태였다가 수정이 생기면 강조되고 재생 후 원래대로 돌아온다', () => {
    act(() => {
      useEditorStore.getState().setInvitationEffects({ opening: 'ribbon' });
    });
    render(<InvitationReplayButton />);

    const replayButton = screen.getByRole('button', { name: '처음부터 보기' });
    expect(replayButton).toBeEnabled();
    expect(replayButton).not.toHaveAttribute('data-replay-pending');
    expect(replayButton).toHaveClass('bg-white');

    act(() => {
      useEditorStore
        .getState()
        .updateInvitationEffects({ openingMessage: '초대합니다' });
    });
    expect(replayButton).toHaveAttribute('data-replay-pending', 'true');
    expect(replayButton).toHaveClass('bg-primary', 'text-white');

    fireEvent.click(replayButton);
    expect(useEditorStore.getState().invitationEffectsReplay).toBe(1);
    expect(replayButton).not.toHaveAttribute('data-replay-pending');
    expect(replayButton).toHaveClass('bg-white');

    act(() => {
      useEditorStore.getState().setIsDirty(true);
    });
    expect(replayButton).toHaveAttribute('data-replay-pending', 'true');
    expect(replayButton).toHaveClass('bg-primary', 'text-white');
  });

  it('스크롤 애니메이션만 설정해도 처음부터 보기가 활성화되고 수정 시 강조된다', () => {
    render(<InvitationReplayButton />);

    const replayButton = screen.getByRole('button', { name: '처음부터 보기' });
    expect(replayButton).toBeDisabled();

    act(() => {
      useEditorStore
        .getState()
        .updateScrollAnimation({ animationType: 'fade-up' });
    });
    expect(replayButton).toBeEnabled();
    expect(replayButton).toHaveAttribute('data-replay-pending', 'true');
  });
});
