import { render, screen } from '@testing-library/react';

import { SaveModal } from './SaveModal';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

function renderModal({ isLoading }: { isLoading: boolean }) {
  return render(
    <SaveModal
      isLoading={isLoading}
      isFail={false}
      pendingInvitation={null}
      loadingMessage="초대장을 저장할 준비를 하고 있어요."
      retry={jest.fn()}
      onClose={jest.fn()}
    />
  );
}

describe('SaveModal 저장 중 외곽', () => {
  it('무거운 청크를 기다리지 않고 저장 배경과 진행 상태를 바로 표시한다', () => {
    renderModal({ isLoading: true });

    expect(screen.getByRole('dialog', { name: '초대장 저장' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(
      '초대장을 저장할 준비를 하고 있어요.'
    );
    expect(
      document.body.querySelector('[data-editor-save-overlay="true"]')
    ).toBeInTheDocument();
  });

  it('저장 중이 아니면 로그인 안내와 저장 완료 화면을 그대로 보여 준다', () => {
    renderModal({ isLoading: false });

    expect(screen.getByText('성공적으로 저장되었습니다!')).toBeVisible();
    expect(screen.getByRole('button', { name: '다시 수정하기' })).toBeVisible();
    expect(screen.getByRole('button', { name: '여기서 나가기' })).toBeVisible();
  });

  it('편지봉투 그림이 저장 중, 완료, 실패 단계에 맞게 바뀐다', () => {
    const props = {
      pendingInvitation: null,
      loadingMessage: '초대장을 저장할 준비를 하고 있어요.',
      retry: jest.fn(),
      onClose: jest.fn(),
    };
    const envelope = () =>
      document
        .querySelector('[data-save-envelope]')
        ?.getAttribute('data-save-envelope');
    const { rerender } = render(
      <SaveModal {...props} isLoading isFail={false} />
    );
    expect(envelope()).toBe('loading');

    rerender(<SaveModal {...props} isLoading={false} isFail={false} />);
    expect(envelope()).toBe('success');

    rerender(<SaveModal {...props} isLoading={false} isFail />);
    expect(envelope()).toBe('fail');
  });

  it('사진 수를 아직 모르면 진행률 없는 막대만 장식으로 보여 준다', () => {
    const props = {
      isLoading: true,
      isFail: false,
      pendingInvitation: null,
      loadingMessage: '사진을 올리고 있어요.',
      retry: jest.fn(),
      onClose: jest.fn(),
    };
    const { rerender } = render(<SaveModal {...props} />);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    rerender(
      <SaveModal {...props} photoProgress={{ completed: 2, total: 5 }} />
    );
    expect(
      screen.getByRole('progressbar', { name: '사진 업로드' })
    ).toHaveAttribute('aria-valuetext', '5장 중 2장 완료');
  });
});
