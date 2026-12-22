import { act, render, screen } from '@testing-library/react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import { useToastStore } from '@/shared/store/useToastStore';

import { ToastContainer } from './ToastContainer';

function resetToast() {
  act(() => {
    useToastStore.setState({
      message: null,
      variant: 'success',
      isVisible: false,
      options: { animation: 'slide', id: '' },
    });
  });
}

describe('토스트 안내 읽기', () => {
  beforeEach(() => {
    resetToast();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    resetToast();
  });

  it('실패 안내는 alert 영역에서 즉시 읽힌다', () => {
    render(<ToastContainer />);

    act(() => {
      useToastStore
        .getState()
        .showToast('초대장 삭제에 실패했습니다.', 'error');
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      '초대장 삭제에 실패했습니다.'
    );
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('성공 안내는 polite 영역에서 읽힌다', () => {
    render(<ToastContainer />);

    act(() => {
      useToastStore.getState().showToast('초대장이 삭제되었습니다.', 'success');
    });

    expect(screen.getByRole('status')).toHaveTextContent(
      '초대장이 삭제되었습니다.'
    );
    expect(screen.queryByRole('alert')).toBeEmptyDOMElement();
  });

  it('자동 숨김이 끝날 때까지 0.5초간 안내 문구를 유지한다', () => {
    render(<ToastContainer />);
    act(() => useToastStore.getState().showToast('저장 완료'));

    act(() => jest.advanceTimersByTime(3000));
    expect(useToastStore.getState().isVisible).toBe(false);
    act(() => jest.advanceTimersByTime(499));
    expect(screen.getByRole('status')).toHaveTextContent('저장 완료');
    act(() => jest.advanceTimersByTime(1));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('안내가 없어도 live region은 화면에 남아 새 메시지를 기다린다', () => {
    render(<ToastContainer />);

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('서버가 렌더링한 토스트 영역을 오류 없이 연결한다', async () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<ToastContainer />);
    document.body.append(container);
    const onRecoverableError = jest.fn();
    let root: Root | undefined;

    try {
      await act(async () => {
        root = hydrateRoot(container, <ToastContainer />, {
          onRecoverableError,
        });
      });

      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
      expect(screen.getByRole('alert')).toBeEmptyDOMElement();
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });
});
