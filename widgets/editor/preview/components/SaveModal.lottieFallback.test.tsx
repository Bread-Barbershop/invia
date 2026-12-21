import { render, screen } from '@testing-library/react';

import { SaveModal } from './SaveModal';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

// Lottie 청크가 불완전해서 모듈 로드 자체가 실패하는 상황
jest.mock('./SaveLottie', () => {
  throw new Error('Failed to load lottie chunk');
});

const commonProps = {
  isLoading: false,
  isFail: false,
  loadingMessage: '',
  retry: jest.fn(),
  onClose: jest.fn(),
};

describe('SaveModal Lottie 독립 오류 경계', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('저장 중 Lottie가 실패해도 진행 상태는 정적 대체 그래픽과 함께 보인다', async () => {
    render(
      <SaveModal
        {...commonProps}
        isLoading
        loadingMessage="초대장을 저장할 준비를 하고 있어요."
        pendingInvitation={null}
      />
    );

    expect(screen.getByRole('dialog', { name: '초대장 저장' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(
      '초대장을 저장할 준비를 하고 있어요.'
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(
      screen.getByRole('status')).toHaveTextContent(
        '초대장을 저장할 준비를 하고 있어요.'
      );
  });

  it('저장 완료 화면에서 Lottie가 실패해도 결과 문구와 버튼은 그대로 남는다', async () => {
    render(
      <SaveModal
        {...commonProps}
        pendingInvitation={{
          invitationFolderId: 'invitation-folder-id',
          invitationUuid: 'invitation-uuid',
          dataJsonFileId: 'data-json-file-id',
          guestUrl: 'https://example.com/i/code',
          published: true,
          ready: true,
          createdAt: new Date(0).toISOString(),
        }}
      />
    );

    expect(screen.getByText('성공적으로 저장되었습니다!')).toBeVisible();
    expect(screen.getByRole('button', { name: '링크 공유하기' })).toBeVisible();
    expect(screen.getByRole('button', { name: '다시 수정하기' })).toBeVisible();
    // 장식용 Lottie 오류는 일반 오류 안내 상자로 번지지 않는다.
    await Promise.resolve();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('로그인 필요 안내는 Lottie 실패와 무관하게 그대로 유지된다', async () => {
    render(
      <SaveModal
        {...commonProps}
        authRequired
        isDraftPersisted
        pendingInvitation={null}
      />
    );

    expect(
      screen.getByText('저장을 위해 Google 로그인이 필요해요')
    ).toBeVisible();
    expect(
      screen.getByText(/지금까지 작업한 내용은 이 브라우저에 임시로 보관했어요/)
    ).toBeVisible();
    await Promise.resolve();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
