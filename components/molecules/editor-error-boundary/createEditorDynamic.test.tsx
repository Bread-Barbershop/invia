import { fireEvent, render, screen } from '@testing-library/react';
import { createPortal } from 'react-dom';

import { createEditorDynamic } from './createEditorDynamic';

import type { ComponentType } from 'react';

describe('createEditorDynamic 명시적 재시도', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('청크 로딩이 실패하면 다시 시도 시 로더를 두 번째로 호출해 복구한다', async () => {
    const loader = jest
      .fn<Promise<ComponentType>, []>()
      .mockRejectedValueOnce(new Error('Failed to load script chunk'))
      .mockResolvedValueOnce(() => <div>편집 패널</div>);

    const Panel = createEditorDynamic(loader, {
      label: '편집 패널',
      loading: <span>불러오는 중</span>,
    });

    render(<Panel />);

    // 첫 시도: 로더가 실패하면 독립 경계가 오류 안내와 다시 시도를 보여 준다.
    expect(await screen.findByRole('alert')).toHaveTextContent(
      '편집 패널을 불러오지 못했어요.'
    );
    expect(loader).toHaveBeenCalledTimes(1);

    // 다시 시도: Fragment key만 바꾸는 대신 새 React.lazy와 새 로더 호출을 만든다.
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findByText('편집 패널')).toBeInTheDocument();
    expect(loader).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('로딩 중에는 loading UI를 보여 주고 성공하면 다시 로더를 호출하지 않는다', async () => {
    let resolveLoader = (value: ComponentType) => {
      void value;
    };
    const loader = jest.fn(
      () =>
        new Promise<ComponentType>(resolve => {
          resolveLoader = resolve;
        })
    );
    const Panel = createEditorDynamic(loader, {
      label: '편집 패널',
      loading: <span role="status">불러오는 중</span>,
    });

    render(<Panel />);
    expect(screen.getByRole('status')).toHaveTextContent('불러오는 중');

    resolveLoader(() => <div>편집 패널</div>);
    expect(await screen.findByText('편집 패널')).toBeInTheDocument();
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('정상 로드한 포털은 열림 상태가 바뀌어도 다시 로드하지 않고 닫힌다', async () => {
    function Notice({ open }: { open: boolean }) {
      return open ? createPortal(<div role="dialog" />, document.body) : null;
    }
    const loader = jest.fn(async () => Notice);
    const Modal = createEditorDynamic(loader, { label: '개인정보 안내' });
    const { rerender } = render(<Modal open errorResetKey />);
    await screen.findByRole('dialog');

    rerender(<Modal open={false} errorResetKey={false} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(<Modal open errorResetKey />);
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('fallback을 넘기면 오류 안내 대신 최소 정적 대체 UI를 보여 준다', async () => {
    const loader = jest
      .fn<Promise<ComponentType>, []>()
      .mockRejectedValue(new Error('lottie chunk failed'));
    const Lottie = createEditorDynamic(loader, {
      label: '저장 애니메이션',
      loading: null,
      fallback: <span data-testid="static-lottie" />,
    });

    render(<Lottie />);

    expect(await screen.findByTestId('static-lottie')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('모달형 청크 오류에서는 닫기로 안내를 닫을 수 있다', async () => {
    const loader = jest
      .fn<Promise<ComponentType>, []>()
      .mockRejectedValue(new Error('modal chunk failed'));
    const onErrorDismiss = jest.fn();
    const Modal = createEditorDynamic(loader, {
      label: '공유 창',
      presentation: 'modal',
      loading: null,
    });

    render(<Modal onErrorDismiss={onErrorDismiss} errorDismissLabel="닫기" />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '공유 창을 불러오지 못했어요.'
    );
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(onErrorDismiss).toHaveBeenCalledTimes(1);
  });
});
