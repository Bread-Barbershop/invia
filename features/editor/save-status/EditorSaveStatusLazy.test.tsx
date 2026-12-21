import { fireEvent, render, screen } from '@testing-library/react';

import EditorSaveStatusLazy from './EditorSaveStatusLazy';

const mockState = { shouldFail: true };

jest.mock('./EditorSaveStatus', () => {
  if (mockState.shouldFail) {
    throw new Error('Failed to load save status chunk');
  }
  return {
    __esModule: true,
    default: () => <span data-testid="save-status">저장됨</span>,
  };
});

describe('EditorSaveStatusLazy 헤더 청크 오류 격리', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockState.shouldFail = true;
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('저장 상태 청크가 실패해도 헤더가 깨지지 않고 다시 시도로 복구한다', async () => {
    render(<EditorSaveStatusLazy />);

    const retry = await screen.findByRole('button', {
      name: '저장 상태 다시 불러오기',
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    mockState.shouldFail = false;
    fireEvent.click(retry);

    expect(await screen.findByTestId('save-status')).toBeInTheDocument();
  });
});
