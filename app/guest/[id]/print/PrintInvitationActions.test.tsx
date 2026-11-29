import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { PrintInvitationActions } from './PrintInvitationActions';

jest.mock('./prepareInvitationPrint', () => ({
  prepareInvitationPrint: jest.fn(() => Promise.resolve()),
}));

const { prepareInvitationPrint } = jest.requireMock('./prepareInvitationPrint') as {
  prepareInvitationPrint: jest.Mock;
};

describe('PrintInvitationActions', () => {
  const printSpy = jest.fn();

  beforeEach(() => {
    prepareInvitationPrint.mockClear();
    printSpy.mockClear();
    window.print = printSpy;
  });

  it('인쇄할 수 있는 초대장은 준비가 끝나면 인쇄 창을 한 번 연다', async () => {
    render(
      <PrintInvitationActions printable invitationHref="/i/qs8J" />
    );

    await waitFor(() => expect(printSpy).toHaveBeenCalledTimes(1));
    expect(prepareInvitationPrint).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('link', { name: /초대장으로/ })
    ).toHaveAttribute('href', '/i/qs8J');
  });

  it('인쇄하기 버튼은 준비 후 다시 인쇄 창을 연다', async () => {
    const user = userEvent.setup();
    render(
      <PrintInvitationActions
        printable
        autoPrint={false}
        invitationHref="/i/qs8J"
      />
    );

    const button = screen.getByRole('button', { name: /인쇄하기/ });
    await user.click(button);

    await waitFor(() => expect(printSpy).toHaveBeenCalledTimes(1));
    expect(prepareInvitationPrint).toHaveBeenCalledTimes(1);
  });

  it('인쇄할 수 없는 상태에서는 인쇄 버튼을 노출하지 않는다', () => {
    render(
      <PrintInvitationActions
        printable={false}
        invitationHref="/i/qs8J"
      />
    );

    expect(screen.queryByRole('button', { name: /인쇄하기/ })).toBeNull();
    expect(
      screen.getByText('지금은 인쇄할 수 있는 초대장이 아니에요.')
    ).toBeInTheDocument();
    expect(printSpy).not.toHaveBeenCalled();
  });
});
