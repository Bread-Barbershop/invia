import { fireEvent, render, screen } from '@testing-library/react';

import AddPageButton from './AddPageButton';

const mockState = { shouldFail: true };
const mockPopupMounts = jest.fn();

jest.mock('./ComponentsPopup', () => ({
  __esModule: true,
  default: ({ open }: { open?: boolean }) => {
    mockPopupMounts();
    if (mockState.shouldFail) {
      throw new Error('Failed to load components popup chunk');
    }
    return <div role="dialog" aria-label="페이지 추가" data-open={String(open)} />;
  },
}));

jest.mock('@/components/molecules/editor-help-callout', () => ({
  EditorHelpCallout: () => null,
}));

describe('AddPageButton 지연 마운트와 오류 격리', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockState.shouldFail = true;
    mockPopupMounts.mockClear();
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('최초로 열기 전에는 ComponentsPopup을 마운트하지 않는다', () => {
    render(<AddPageButton />);

    expect(mockPopupMounts).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('button', { name: '다시 시도' })
    ).not.toBeInTheDocument();
  });

  it('팝업 청크가 실패하면 편집기 전체가 아니라 팝업 자리에서 다시 시도한다', async () => {
    render(<AddPageButton />);

    fireEvent.click(screen.getByRole('button', { name: '+페이지 추가' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '페이지 추가 창을 불러오지 못했어요.'
    );
    const mountsBeforeRetry = mockPopupMounts.mock.calls.length;
    expect(mountsBeforeRetry).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: '+페이지 추가' })
    ).toBeVisible();

    mockState.shouldFail = false;
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(
      await screen.findByRole('dialog', { name: '페이지 추가' })
    ).toBeInTheDocument();
    expect(mockPopupMounts.mock.calls.length).toBeGreaterThan(
      mountsBeforeRetry
    );
  });

  it('팝업을 닫으면 언마운트하고 다시 열 때 새로 마운트한다', async () => {
    mockState.shouldFail = false;
    render(<AddPageButton />);
    const button = screen.getByRole('button', { name: '+페이지 추가' });

    fireEvent.click(button);
    expect(
      await screen.findByRole('dialog', { name: '페이지 추가' })
    ).toBeInTheDocument();
    expect(mockPopupMounts).toHaveBeenCalledTimes(1);

    fireEvent.click(button);
    expect(
      screen.queryByRole('dialog', { name: '페이지 추가' })
    ).not.toBeInTheDocument();

    fireEvent.click(button);
    expect(
      await screen.findByRole('dialog', { name: '페이지 추가' })
    ).toBeInTheDocument();
    expect(mockPopupMounts).toHaveBeenCalledTimes(2);
  });
});
