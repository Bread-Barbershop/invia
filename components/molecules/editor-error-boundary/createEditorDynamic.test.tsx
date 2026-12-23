import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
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

  it.each([
    ['편집 패널', '편집 패널을 불러오지 못했어요.'],
    ['편집 도구', '편집 도구를 불러오지 못했어요.'],
  ])('오류 제목에 %s에 맞는 조사를 붙인다', async (label, title) => {
    const Panel = createEditorDynamic(
      jest.fn().mockRejectedValue(new Error('chunk failed')),
      { label }
    );
    render(<Panel />);
    expect(await screen.findByText(title)).toBeInTheDocument();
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

/** 실패한 파일을 지우지 않고 기억하는 Turbopack 런타임(Next.js 16.1)을 흉내 낸다. */
function createChunkRuntime() {
  const chunks = new Map<
    string,
    { promise: Promise<void>; resolve: () => void }
  >();

  const load = (url: string) => {
    const known = chunks.get(url);
    if (known) return known.promise;

    let resolve = () => {};
    const promise = new Promise<void>((done, reject) => {
      resolve = done;
      const isCss = url.endsWith('.css');
      const element = document.createElement(isCss ? 'link' : 'script');
      if (element instanceof HTMLLinkElement) {
        element.rel = 'stylesheet';
        element.href = url;
        element.onload = () => done();
      } else {
        element.src = url;
      }
      element.onerror = () => reject(new Error(`Failed to load chunk ${url}`));
      document.head.appendChild(element);
    });
    chunks.set(url, { promise, resolve });
    return promise;
  };

  return {
    importing: (urls: string[], component: ComponentType) =>
      jest.fn(() => Promise.all(urls.map(load)).then(() => component)),
    /** 받은 script는 실행되면서 스스로 완료를 알린다. */
    run: (url: string) => chunks.get(url)?.resolve(),
  };
}

describe('createEditorDynamic 파일 다시 받기', () => {
  const tags = (url: string) =>
    Array.from(
      document.head.querySelectorAll<HTMLElement>(
        `script[src="${url}"], link[href="${url}"]`
      )
    );
  const fail = (url: string) =>
    act(async () => {
      fireEvent.error(tags(url)[0]);
    });

  let runtime: ReturnType<typeof createChunkRuntime>;
  const succeed = (url: string) =>
    act(async () => {
      if (url.endsWith('.js')) runtime.run(url);
      fireEvent.load(tags(url)[0]);
    });

  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    runtime = createChunkRuntime();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.head.innerHTML = '';
  });

  it('받지 못한 파일을 다시 시도할 때마다 새로 요청해 창을 연다', async () => {
    const Panel = createEditorDynamic(
      runtime.importing(['/retry-a.js', '/retry-b.js'], () => <p>열린 창</p>),
      { label: '창' }
    );
    render(<Panel />);

    await succeed('/retry-b.js');
    const first = tags('/retry-a.js')[0];
    await fail('/retry-a.js');
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(tags('/retry-a.js')).toHaveLength(1);
    expect(tags('/retry-a.js')[0]).not.toBe(first);
    // 이미 받은 파일은 다시 요청하지 않는다.
    expect(tags('/retry-b.js')).toHaveLength(1);

    await fail('/retry-a.js');
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    await succeed('/retry-a.js');
    expect(await screen.findByText('열린 창')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('스타일 파일을 받지 못해도 다시 요청해 창을 연다', async () => {
    const Panel = createEditorDynamic(
      runtime.importing(['/style.css'], () => <p>열린 창</p>),
      { label: '창' }
    );
    render(<Panel />);
    await fail('/style.css');

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    await succeed('/style.css');
    expect(await screen.findByText('열린 창')).toBeInTheDocument();
  });

  it('같은 파일을 쓰는 두 창은 모두 오류를 알리고 한 번에 복구할 수 있다', async () => {
    const First = createEditorDynamic(
      runtime.importing(['/shared.js'], () => <p>첫 창</p>),
      { label: '첫 창' }
    );
    const Second = createEditorDynamic(
      runtime.importing(['/shared.js'], () => <p>둘째 창</p>),
      { label: '둘째 창' }
    );
    render(
      <>
        <First />
        <Second />
      </>
    );

    await fail('/shared.js');
    await waitFor(() => expect(screen.getAllByRole('alert')).toHaveLength(2));

    for (const button of screen.getAllByRole('button', { name: '다시 시도' })) {
      fireEvent.click(button);
    }
    expect(tags('/shared.js')).toHaveLength(1);
    await succeed('/shared.js');
    expect(await screen.findByText('첫 창')).toBeInTheDocument();
    expect(await screen.findByText('둘째 창')).toBeInTheDocument();
  });

  it('파일 하나가 실패하면 응답 없는 다른 파일을 기다리지 않고 알린다', async () => {
    const Panel = createEditorDynamic(
      runtime.importing(['/fails.js', '/hangs.js'], () => <p>열린 창</p>),
      { label: '창' }
    );
    render(<Panel />);

    await fail('/fails.js');
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    await fail('/fails.js');
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    await succeed('/fails.js');
    await succeed('/hangs.js');
    expect(await screen.findByText('열린 창')).toBeInTheDocument();
  });

  it('다른 창의 파일이 실패해도 상관없는 창은 그대로 연다', async () => {
    const First = createEditorDynamic(
      runtime.importing(['/first.js'], () => <p>첫 창</p>),
      { label: '첫 창' }
    );
    const Second = createEditorDynamic(
      runtime.importing(['/second.js'], () => <p>둘째 창</p>),
      { label: '둘째 창' }
    );
    render(
      <>
        <First />
        <Second />
      </>
    );

    await fail('/first.js');
    expect(screen.getAllByRole('alert')).toHaveLength(1);

    await succeed('/second.js');
    expect(await screen.findByText('둘째 창')).toBeInTheDocument();
    expect(screen.getAllByRole('alert')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    await succeed('/first.js');
    expect(await screen.findByText('첫 창')).toBeInTheDocument();
  });

  it('연결이 돌아오면 받지 못한 파일을 미리 다시 요청한다', async () => {
    const Panel = createEditorDynamic(
      runtime.importing(['/online.js'], () => <p>열린 창</p>),
      { label: '창' }
    );
    render(<Panel />);
    await fail('/online.js');
    expect(tags('/online.js')).toHaveLength(0);

    fireEvent(window, new Event('online'));
    expect(tags('/online.js')).toHaveLength(1);
    await succeed('/online.js');

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText('열린 창')).toBeInTheDocument();
  });
});
