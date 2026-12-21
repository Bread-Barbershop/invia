import { render, screen } from '@testing-library/react';

import { SaveModal } from './SaveModal';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

// 무거운 Lottie·공유 UI 청크가 아직 내려오지 않은 상태를 흉내 낸다.
jest.mock('next/dynamic', () => ({
  __esModule: true,
  default: () => () => null,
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

  it('저장 중에는 편집기 입력과 저장 단축키를 막는다', () => {
    renderModal({ isLoading: true });

    const input = document.body.appendChild(document.createElement('input'));
    const typing = new KeyboardEvent('keydown', {
      key: 'a',
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(typing);
    expect(typing.defaultPrevented).toBe(true);

    const saveShortcut = new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.body.dispatchEvent(saveShortcut);
    expect(saveShortcut.defaultPrevented).toBe(true);

    const beforeInput = new Event('beforeinput', {
      bubbles: true,
      cancelable: true,
    });
    input.dispatchEvent(beforeInput);
    expect(beforeInput.defaultPrevented).toBe(true);

    input.remove();
  });

  it('저장 중이 아니면 편집기 입력을 막지 않는다', () => {
    renderModal({ isLoading: false });

    const typing = new KeyboardEvent('keydown', {
      key: 'a',
      bubbles: true,
      cancelable: true,
    });
    document.body.dispatchEvent(typing);
    expect(typing.defaultPrevented).toBe(false);
  });
});
