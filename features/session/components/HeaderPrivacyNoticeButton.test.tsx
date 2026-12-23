import { fireEvent, render, screen } from '@testing-library/react';

import HeaderPrivacyNoticeButton from './HeaderPrivacyNoticeButton';

const mockState = { shouldFail: true };

jest.mock('./PrivacyNoticeModal', () => {
  if (mockState.shouldFail) {
    throw new Error('Failed to load privacy notice chunk');
  }
  return {
    __esModule: true,
    default: ({ open }: { open: boolean }) =>
      open ? <div role="dialog" aria-label="개인정보 안내 창" /> : null,
  };
});

describe('HeaderPrivacyNoticeButton 헤더 청크 오류 격리', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockState.shouldFail = true;
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('개인정보 안내 청크가 실패해도 헤더 버튼은 남고 닫을 수 있다', async () => {
    render(<HeaderPrivacyNoticeButton />);

    fireEvent.click(screen.getByRole('button', { name: '개인정보 걱정 없어요' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '개인정보 안내를 불러오지 못했어요.'
    );
    expect(
      screen.getByRole('button', { name: '개인정보 걱정 없어요' })
    ).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('청크가 복구되면 다시 열 때 안내 창을 보여 준다', async () => {
    render(<HeaderPrivacyNoticeButton />);
    fireEvent.click(screen.getByRole('button', { name: '개인정보 걱정 없어요' }));
    await screen.findByRole('alert');

    mockState.shouldFail = false;
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    fireEvent.click(screen.getByRole('button', { name: '개인정보 걱정 없어요' }));

    expect(
      await screen.findByRole('dialog', { name: '개인정보 안내 창' })
    ).toBeInTheDocument();
  });
});
