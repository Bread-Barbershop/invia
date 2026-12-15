import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import { ToastContainer } from '@/components/molecules/toast/ToastContainer';
import { useToastStore } from '@/shared/store/useToastStore';
import { copyClipboardText } from '@/shared/utils/copyClipboardText';

import ShowcaseShareButton from './ShowcaseShareButton';

jest.mock('@/shared/utils/copyClipboardText', () => ({
  copyClipboardText: jest.fn(),
}));

const copy = jest.mocked(copyClipboardText);
const originalShare = Object.getOwnPropertyDescriptor(navigator, 'share');
const originalMatchMedia = Object.getOwnPropertyDescriptor(
  window,
  'matchMedia'
);

function setCoarsePointer(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: jest.fn().mockReturnValue({ matches }),
  });
}

function setShare(share: Navigator['share'] | undefined) {
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value: share,
  });
}

describe('템플릿 공유 버튼', () => {
  beforeEach(() => {
    setShare(undefined);
    setCoarsePointer(true);
    copy.mockReset();
    copy.mockResolvedValue(undefined);
  });

  afterEach(() => {
    useToastStore.getState().hideToast();
    if (originalMatchMedia) {
      Object.defineProperty(window, 'matchMedia', originalMatchMedia);
    } else {
      Reflect.deleteProperty(window, 'matchMedia');
    }
    if (originalShare) {
      Object.defineProperty(navigator, 'share', originalShare);
    } else {
      Reflect.deleteProperty(navigator, 'share');
    }
  });

  it('공유를 지원하면 선택한 템플릿의 공개 주소를 전달한다', async () => {
    const share = jest.fn().mockResolvedValue(undefined);
    setShare(share);
    render(<ShowcaseShareButton id="showcase-2" name="블루 스카이" />);

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));

    await waitFor(() =>
      expect(share).toHaveBeenCalledWith({
        title: '블루 스카이',
        url: 'https://invia.co.kr/showcase/showcase-2',
      })
    );
    expect(copy).not.toHaveBeenCalled();
  });

  it('정밀 포인터 환경에서는 시스템 공유 대신 링크를 복사한다', async () => {
    setCoarsePointer(false);
    const share = jest.fn().mockResolvedValue(undefined);
    setShare(share);
    render(<ShowcaseShareButton id="showcase-2" name="블루 스카이" />);

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));

    expect(await screen.findByText('템플릿 링크를 복사했어요.')).toBeVisible();
    expect(share).not.toHaveBeenCalled();
    expect(copy).toHaveBeenCalledWith(
      'https://invia.co.kr/showcase/showcase-2',
      undefined
    );
  });

  it('포인터 정보를 지원하지 않으면 시스템 공유를 사용한다', async () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: undefined,
    });
    const share = jest.fn().mockResolvedValue(undefined);
    setShare(share);
    render(<ShowcaseShareButton id="showcase-2" name="블루 스카이" />);

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(copy).not.toHaveBeenCalled();
  });

  it('공유 대기 중 미리보기를 닫으면 실패 후 링크를 복사하지 않는다', async () => {
    let rejectShare!: () => void;
    setShare(
      jest.fn(
        () =>
          new Promise<void>((_, reject) => {
            rejectShare = () => reject(new Error('공유 실패'));
          })
      )
    );
    const { unmount } = render(
      <dialog open>
        <ShowcaseShareButton id="showcase-0" name="클래식 모먼트" />
      </dialog>
    );

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));
    unmount();
    await act(async () => rejectShare());

    expect(copy).not.toHaveBeenCalled();
  });

  it('모달이 닫힌 뒤 공유가 실패하면 복사하지 않는다', async () => {
    let rejectShare!: () => void;
    setShare(
      jest.fn(
        () =>
          new Promise<void>((_, reject) => {
            rejectShare = () => reject(new Error('공유 실패'));
          })
      )
    );
    render(
      <dialog open>
        <ShowcaseShareButton id="showcase-0" name="클래식 모먼트" />
      </dialog>
    );
    const dialog = screen.getByRole('dialog') as HTMLDialogElement;

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));
    dialog.removeAttribute('open');
    await act(async () => rejectShare());

    expect(copy).not.toHaveBeenCalled();
  });

  it('공유를 취소하면 복사하지 않는다', async () => {
    setShare(
      jest.fn().mockRejectedValue(new DOMException('취소', 'AbortError'))
    );
    render(<ShowcaseShareButton id="showcase-0" name="클래식 모먼트" />);

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: '템플릿 공유' })).toBeEnabled()
    );
    expect(copy).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('공유를 지원하지 않으면 모달 안에서 링크를 복사하고 안내한다', async () => {
    render(
      <dialog open>
        <ShowcaseShareButton id="showcase-2" name="블루 스카이" />
      </dialog>
    );
    const dialog = screen.getByRole('dialog');

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));

    await waitFor(() =>
      expect(copy).toHaveBeenCalledWith(
        'https://invia.co.kr/showcase/showcase-2',
        dialog
      )
    );
    expect(
      (await screen.findByText('템플릿 링크를 복사했어요.')).closest(
        '[role="status"]'
      )
    ).toBeInTheDocument();
  });

  it('복사 대기 중 모달을 닫으면 늦은 안내를 표시하지 않는다', async () => {
    let finishCopy!: () => void;
    copy.mockImplementation(
      () =>
        new Promise<void>(resolve => {
          finishCopy = resolve;
        })
    );
    render(
      <dialog open>
        <ShowcaseShareButton id="showcase-2" name="블루 스카이" />
      </dialog>
    );
    const dialog = screen.getByRole('dialog');

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));
    dialog.removeAttribute('open');
    await act(async () => finishCopy());

    expect(dialog).not.toHaveTextContent('템플릿 링크를 복사했어요.');
  });

  it('공통 토스트를 모달 안에 표시하고 전역 토스트는 유지한다', async () => {
    const { unmount } = render(
      <>
        <ToastContainer />
        <dialog open>
          <ShowcaseShareButton id="showcase-2" name="블루 스카이" />
        </dialog>
      </>
    );
    act(() => {
      useToastStore.getState().showToast('다른 안내', 'info');
    });

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));

    expect(await screen.findByText('템플릿 링크를 복사했어요.')).toBeVisible();
    expect(screen.getAllByText('템플릿 링크를 복사했어요.')).toHaveLength(1);
    expect(screen.getByText('다른 안내')).toBeVisible();
    expect(useToastStore.getState().message).toBe('다른 안내');
    unmount();
    expect(useToastStore.getState().message).toBe('다른 안내');
  });

  it('공유 오류가 발생하면 링크를 복사한다', async () => {
    setShare(jest.fn().mockRejectedValue(new Error('공유 실패')));
    render(<ShowcaseShareButton id="showcase-0" name="클래식 모먼트" />);

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));

    expect(await screen.findByText('템플릿 링크를 복사했어요.')).toBeVisible();
    expect(copy).toHaveBeenCalledWith(
      'https://invia.co.kr/showcase/showcase-0',
      undefined
    );
  });

  it('복사에 실패하면 오류를 안내한다', async () => {
    copy.mockRejectedValue(new Error('복사 실패'));
    render(<ShowcaseShareButton id="showcase-0" name="클래식 모먼트" />);

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));

    expect(await screen.findByText('링크 복사에 실패했어요.')).toBeVisible();
  });

  it('공유 중에는 중복 요청을 막는다', async () => {
    let resolveShare!: () => void;
    const share = jest.fn(
      () =>
        new Promise<void>(resolve => {
          resolveShare = resolve;
        })
    );
    setShare(share);
    render(<ShowcaseShareButton id="showcase-0" name="클래식 모먼트" />);
    const button = screen.getByRole('button', { name: '템플릿 공유' });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(button).toBeDisabled();
    expect(share).toHaveBeenCalledTimes(1);
    await act(async () => resolveShare());
    expect(button).toBeEnabled();
  });

  it('다른 템플릿으로 바뀌면 새 주소를 복사한다', async () => {
    const { rerender } = render(
      <ShowcaseShareButton id="showcase-0" name="클래식 모먼트" />
    );
    rerender(<ShowcaseShareButton id="showcase-2" name="블루 스카이" />);

    fireEvent.click(screen.getByRole('button', { name: '템플릿 공유' }));

    await waitFor(() =>
      expect(copy).toHaveBeenCalledWith(
        'https://invia.co.kr/showcase/showcase-2',
        undefined
      )
    );
  });
});
