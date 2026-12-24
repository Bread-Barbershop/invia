/**
 * @jest-environment jsdom
 */

import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import {
  QR_DATA_URL,
  SHARE_URL,
} from '@/components/molecules/link-share/fixtures/shareLink';
import { toDataURL } from '@/components/molecules/link-share/invitationQr';
import { DRIVE_NETWORK_USER_MESSAGE } from '@/features/invitation/save/driveNetworkError';
import { DASHBOARD_PENDING_INVITATION_KEY } from '@/shared/constants/dashboardPendingInvitation';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import {
  familyAudience,
  savedBasicInvitation,
} from './fixtures/invitationAudiences';
import { SaveModal } from './SaveModal';

jest.mock('@/components/molecules/link-share/invitationQr', () => ({
  toDataURL: jest.fn(),
}));
const mockReplace = jest.fn();
const mockConfirm = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));
jest.mock('@/shared/hooks/useConfirm', () => ({
  useConfirm: () => ({ confirm: mockConfirm }),
}));

describe('SaveModal', () => {
  const originalFetch = global.fetch;
  const prepareSms = jest.fn();
  beforeEach(() => {
    mockReplace.mockReset();
    mockConfirm.mockReset().mockResolvedValue(true);
    useEditorStore.getState().reset();
    global.fetch = prepareSms.mockReset().mockResolvedValue({
      ok: true,
      json: async () => ({ message: '민서·지훈 결혼식에 초대합니다.' }),
    });
    (toDataURL as jest.Mock).mockResolvedValue(QR_DATA_URL);
  });
  afterEach(() => {
    global.fetch = originalFetch;
  });

  const commonProps = {
    isLoading: false,
    isFail: false,
    loadingMessage: '',
    retry: jest.fn(),
    onClose: jest.fn(),
  };

  it('저장은 완료됐지만 공개 준비 중이면 상태를 구분해 안내한다', () => {
    render(
      <SaveModal
        {...commonProps}
        pendingInvitation={{
          invitationFolderId: 'invitation-folder-id',
          invitationUuid: 'invitation-uuid',
          dataJsonFileId: 'data-json-file-id',
          guestUrl: 'https://example.com/i/code',
          published: true,
          ready: false,
          createdAt: new Date(0).toISOString(),
        }}
      />
    );

    expect(
      screen.getByText('저장 완료 · 공개 준비 중이에요.')
    ).toBeInTheDocument();
  });

  it('공개 준비가 완료되면 일반 저장 완료 문구를 표시한다', () => {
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

    expect(screen.getByText('성공적으로 저장되었습니다!')).toBeInTheDocument();
    const animation = document.querySelector('[data-save-envelope="success"]')!;
    expect(animation).toBeInTheDocument();
    const notice = screen.getByText(
      '초대장을 처음 저장하는 경우 초대장이 보여지기까지 최대 5분 정도 소요될 수 있습니다.'
    );
    expect(notice).toBeInTheDocument();
    expect(
      animation.compareDocumentPosition(notice) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: '링크 공유하기' })).toHaveClass(
      'bg-black'
    );
    expect(screen.getByRole('button', { name: '여기서 나가기' })).toHaveClass(
      'bg-transparent'
    );
  });

  it('공유 링크가 없으면 여기서 나가기 버튼을 주요 버튼으로 유지한다', () => {
    render(<SaveModal {...commonProps} pendingInvitation={null} />);

    expect(
      screen.queryByRole('button', { name: '링크 공유하기' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '여기서 나가기' })).toHaveClass(
      'bg-black'
    );
  });

  it('하객용 초대장을 저장한 뒤 나가도 대시보드 임시 카드를 만들지 않는다', () => {
    sessionStorage.removeItem(DASHBOARD_PENDING_INVITATION_KEY);
    render(
      <SaveModal
        {...commonProps}
        skipDashboardHandoff
        pendingInvitation={{
          ...savedBasicInvitation,
          invitationFolderId: familyAudience.folderId,
          invitationUuid: familyAudience.invitationUuid,
          guestUrl: '/i/abc123?to=family',
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: '여기서 나가기' }));
    expect(sessionStorage.getItem(DASHBOARD_PENDING_INVITATION_KEY)).toBeNull();
  });

  it('저장 후 링크 공유하기를 누르면 링크와 QR을 함께 표시하고 닫으면 완료 화면으로 돌아온다', async () => {
    const user = userEvent.setup();
    const familyUrl = `${SHARE_URL}?to=family`;
    render(
      <SaveModal
        {...commonProps}
        pendingInvitation={{
          invitationFolderId: 'invitation-folder-id',
          invitationUuid: 'invitation-uuid',
          dataJsonFileId: 'data-json-file-id',
          guestUrl: familyUrl,
          qrDownloadName: '민서·지훈 결혼식 - 가족용 QR.png',
          published: true,
          ready: true,
          createdAt: new Date(0).toISOString(),
        }}
      />
    );

    await user.click(screen.getByRole('button', { name: '링크 공유하기' }));

    expect(
      await screen.findByRole('textbox', { name: '초대장 링크' })
    ).toHaveValue(familyUrl);
    expect(
      await screen.findByRole('img', { name: '초대장 공유 QR 코드' })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '공유하기' }));
    expect(screen.getByRole('link', { name: 'QR 이미지 저장' })).toHaveAttribute(
      'download',
      '민서·지훈 결혼식 - 가족용 QR.png'
    );
    expect(
      screen.getByRole('button', { name: '카카오톡으로 보내기' })
    ).toBeEnabled();
    const sms = await screen.findByRole('link', { name: '문자로 보내기' });
    expect(decodeURIComponent(sms.getAttribute('href')!)).toContain(familyUrl);
    expect(prepareSms).toHaveBeenCalledWith(
      '/api/drive/shareUrl?invitationFolderId=invitation-folder-id&intent=sms',
      expect.anything()
    );
    await user.click(screen.getByRole('button', { name: '닫기' }));
    expect(
      screen.getByRole('button', { name: '다시 수정하기' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '여기서 나가기' })
    ).toBeInTheDocument();
    expect(commonProps.onClose).not.toHaveBeenCalled();
  });

  it('저장 완료와 공유 창을 오갈 때 배경을 끊지 않고 이어서 보여 준다', async () => {
    const user = userEvent.setup();
    render(
      <SaveModal {...commonProps} pendingInvitation={savedBasicInvitation} />
    );
    const saveOverlay = () =>
      document.querySelector('[data-editor-save-overlay]');
    expect(saveOverlay()).toHaveClass('modal-reveal');

    await user.click(screen.getByRole('button', { name: '링크 공유하기' }));
    const share = await screen.findByRole('dialog', {
      name: '링크와 QR로 공유하기',
    });
    expect(share.parentElement).toHaveClass('modal-reveal');
    expect(share.parentElement).toHaveAttribute('data-backdrop-kept');

    await user.click(screen.getByRole('button', { name: '닫기' }));
    expect(saveOverlay()).toHaveAttribute('data-backdrop-kept');
  });

  it.each([
    {
      state: '공개 준비 중',
      published: true,
      notice: [
        '초대장 공개를 준비 중이에요. 준비가 끝나면 링크와 QR로 접속할 수 있어요.',
      ],
    },
    {
      state: '비공개',
      published: false,
      notice: [
        '비공개 초대장이에요.',
        '공개로 변경하면 링크와 QR로 접속할 수 있어요.',
      ],
    },
  ])('$state 초대장을 저장하고 공유 링크의 접속 조건을 안내한다', async ({
    published,
    notice,
  }) => {
    const user = userEvent.setup();
    render(
      <SaveModal
        {...commonProps}
        pendingInvitation={{
          invitationFolderId: 'invitation-folder-id',
          invitationUuid: 'invitation-uuid',
          dataJsonFileId: 'data-json-file-id',
          guestUrl: SHARE_URL,
          published,
          ready: false,
          createdAt: new Date(0).toISOString(),
        }}
      />
    );

    await user.click(screen.getByRole('button', { name: '링크 공유하기' }));

    for (const line of notice) {
      expect(await screen.findByText(line)).toBeVisible();
    }
    await screen.findByRole('img', { name: '초대장 공유 QR 코드' });
  });


  it('저장 중 변경 사항이 남아 있으면 다시 저장 안내를 보여 주고 공유를 막는다', () => {
    const retry = jest.fn();
    render(
      <SaveModal
        {...commonProps}
        retry={retry}
        hasUnsavedChanges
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

    expect(
      screen.getByText('저장 중 변경된 내용이 있어요.')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/최신 내용으로 다시 저장해 주세요/)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '링크 공유하기' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '다시 저장하기' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('저장이 끝난 뒤 스토어가 다시 더러워지면 저장 완료 대신 다시 저장을 안내한다', () => {
    act(() => useEditorStore.getState().setIsDirty(true));
    render(<SaveModal {...commonProps} pendingInvitation={null} />);

    expect(
      screen.getByText('저장 중 변경된 내용이 있어요.')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/최신 내용으로 다시 저장해 주세요/)
    ).toBeInTheDocument();
  });

  it('나가기 직전 최신 dirty 상태를 다시 확인하고 취소하면 나가지 않는다', async () => {
    mockConfirm.mockResolvedValueOnce(false);
    render(
      <SaveModal
        {...commonProps}
        pendingInvitation={{
          ...savedBasicInvitation,
          guestUrl: 'https://example.com/i/code',
        }}
      />
    );

    act(() => useEditorStore.getState().setIsDirty(true));
    fireEvent.click(screen.getByRole('button', { name: '여기서 나가기' }));

    expect(await screen.findByRole('button', { name: '여기서 나가기' })).toBeVisible();
    expect(mockConfirm).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('아직 저장되지 않은 변경 사항'),
      })
    );
    expect(mockReplace).not.toHaveBeenCalled();

    mockConfirm.mockResolvedValueOnce(true);
    fireEvent.click(screen.getByRole('button', { name: '여기서 나가기' }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(mockReplace).toHaveBeenCalledWith('/dashboard');
  });

  it('저장이 실패하면 공유 버튼을 표시하지 않고 일반 실패에는 네트워크 안내를 숨긴다', () => {
    render(
      <SaveModal
        {...commonProps}
        isFail
        failureKind="unknown"
        pendingInvitation={null}
      />
    );

    expect(
      screen.queryByRole('button', { name: '링크 공유하기' })
    ).not.toBeInTheDocument();
    expect(screen.getByText('파일 저장에 실패했습니다.')).toBeInTheDocument();
    expect(
      screen.queryByText(
        '초대장을 처음 저장하는 경우 초대장이 보여지기까지 최대 5분 정도 소요될 수 있습니다.'
      )
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(DRIVE_NETWORK_USER_MESSAGE)
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '다시 저장하기' })
    ).toBeInTheDocument();
  });

  it('네트워크 오류로 실패하면 Google Drive 연결 안내를 함께 표시한다', () => {
    render(
      <SaveModal
        {...commonProps}
        isFail
        failureKind="network"
        pendingInvitation={null}
      />
    );

    expect(screen.getByText('파일 저장에 실패했습니다.')).toBeInTheDocument();
    expect(screen.getByText(DRIVE_NETWORK_USER_MESSAGE)).toBeInTheDocument();
  });
});
