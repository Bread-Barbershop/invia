import { act, fireEvent, render, screen } from '@testing-library/react';

import InvitationPreviewModal from './InvitationPreviewModal';
import { createPreviewSnapshot, PREVIEW_MESSAGE } from './previewSnapshot';

import type { PreviewSnapshot } from './previewSnapshot';

jest.mock('@/shared/hooks/useBackdropDismiss', () => ({
  useBackdropDismiss: () => ({}),
}));

function createSnapshot(): PreviewSnapshot {
  return createPreviewSnapshot(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
  ).snapshot;
}

describe('InvitationPreviewModal 불러오기 안내', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('준비 전에는 iframe의 빈 화면을 감추고 안내만 보여 준다', () => {
    render(
      <InvitationPreviewModal
        snapshot={createSnapshot()}
        source="draft"
        onClose={jest.fn()}
      />
    );

    const frame = screen.getByTitle('초대장 미리보기');
    expect(frame).toHaveClass('invisible');
    expect(screen.getByRole('status')).toHaveTextContent(
      '초대장을 준비하고 있어요.'
    );
    // iframe 쪽 안내 문구가 겹쳐 보이지 않는다.
    expect(
      screen.queryByText('편집 화면에서 미리보기를 열어주세요.')
    ).not.toBeInTheDocument();
  });

  it('12초가 지나도 준비 중이면 늦어지는 이유와 다시 불러오기를 안내한다', () => {
    render(
      <InvitationPreviewModal
        snapshot={createSnapshot()}
        source="draft"
        onClose={jest.fn()}
      />
    );

    act(() => {
      jest.advanceTimersByTime(12_000);
    });

    expect(
      screen.getByText(
        '처음 여는 화면이라 조금 오래 걸리고 있어요. 곧 표시돼요.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '다시 불러오기' })
    ).toBeInTheDocument();
  });

  it('끝내 준비되지 않으면 원인과 함께 실패를 알리고 다시 불러오기를 준다', () => {
    render(
      <InvitationPreviewModal
        snapshot={createSnapshot()}
        source="draft"
        onClose={jest.fn()}
      />
    );

    act(() => {
      jest.advanceTimersByTime(45_000);
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      '미리보기를 불러오지 못했어요.'
    );
    expect(screen.getByRole('alert').closest('div')).toHaveTextContent(
      '네트워크가 느리거나 처음 여는 화면이라 시간이 걸렸어요'
    );
    expect(
      screen.getByRole('button', { name: '다시 불러오기' })
    ).toBeInTheDocument();
  });
});

describe('InvitationPreviewModal 핸드셰이크', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  function dispatchFromFrame(
    frame: HTMLIFrameElement,
    data: Record<string, unknown>
  ) {
    const event = new MessageEvent('message', {
      data,
      origin: window.location.origin,
    });
    // jsdom 은 MessageEvent 의 source 를 null 로 두므로 iframe 창을 직접 지정한다.
    Object.defineProperty(event, 'source', {
      value: frame.contentWindow,
    });
    act(() => {
      window.dispatchEvent(event);
    });
  }

  it('iframe이 ready를 다시 알릴 때마다 snapshot을 같은 순번으로 다시 보낸다', () => {
    const snapshot = createSnapshot();
    render(
      <InvitationPreviewModal
        snapshot={snapshot}
        source="draft"
        onClose={jest.fn()}
      />
    );

    const frame = screen.getByTitle('초대장 미리보기') as HTMLIFrameElement;
    const postMessage = jest.spyOn(frame.contentWindow!, 'postMessage');

    dispatchFromFrame(frame, { type: PREVIEW_MESSAGE.ready });
    dispatchFromFrame(frame, { type: PREVIEW_MESSAGE.ready });

    expect(postMessage).toHaveBeenCalledTimes(2);
    const [first, second] = postMessage.mock.calls;
    expect(first[0]).toMatchObject({
      type: PREVIEW_MESSAGE.snapshot,
      seq: expect.any(Number),
    });
    // 같은 snapshot을 다시 보낼 때는 순번이 늘지 않아 iframe이 중복으로 그리지 않는다.
    expect((first[0] as { seq: number }).seq).toBe(
      (second[0] as { seq: number }).seq
    );
  });

  it('iframe이 그렸다고 알리면 안내를 거두고 초대장을 보여 준다', () => {
    render(
      <InvitationPreviewModal
        snapshot={createSnapshot()}
        source="draft"
        onClose={jest.fn()}
      />
    );

    const frame = screen.getByTitle('초대장 미리보기') as HTMLIFrameElement;
    dispatchFromFrame(frame, { type: PREVIEW_MESSAGE.rendered });

    expect(frame).not.toHaveClass('invisible');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  function preview(source: 'draft' | 'saved', withOpening = false) {
    const snapshot = createSnapshot();
    snapshot.payload.blocks = [
      {
        id: 'first',
        type: 'wedding',
        component: 'greeting',
        props: { title: '인사말' },
      },
      {
        id: 'another',
        type: 'wedding',
        component: 'greeting',
        props: { title: '두 번째 인사' },
      },
    ];
    const onEdit = jest.fn();
    render(
      <InvitationPreviewModal
        snapshot={snapshot}
        source={source}
        onEdit={onEdit}
        onClose={jest.fn()}
      />
    );
    const frame = screen.getByTitle('초대장 미리보기') as HTMLIFrameElement;
    const doc = frame.contentDocument!;
    doc.open();
    doc.write(
      '<body><img data-opening-poster><div data-preview-section="another"><p>본문</p></div></body>'
    );
    doc.close();
    if (withOpening) {
      const opening = doc.createElement('dialog');
      opening.open = true;
      doc.body.append(opening);
    }
    const atCenter = jest.fn(
      () => doc.querySelector('dialog[open]') ?? doc.querySelector('img')
    );
    doc.elementFromPoint = atCenter;
    dispatchFromFrame(frame, { type: PREVIEW_MESSAGE.rendered });
    return { doc, onEdit, atCenter };
  }

  it('오프닝이 닫히면 스크롤하지 않아도 표지를 바로 편집할 수 있다', () => {
    const { doc, onEdit } = preview('draft', true);
    expect(screen.queryByRole('button', { name: '표지 편집' })).toBeNull();
    const opening = doc.querySelector('dialog')!;
    act(() => {
      opening.remove();
      fireEvent(opening, new Event('close'));
      jest.advanceTimersByTime(32);
    });
    fireEvent.click(screen.getByRole('button', { name: '표지 편집' }));
    expect(onEdit).toHaveBeenCalledWith('mainPoster');
  });

  it('스크롤하면 같은 종류의 블록도 지금 읽는 페이지로 구별한다', () => {
    const { doc, onEdit, atCenter } = preview('draft');
    expect(screen.getByRole('button', { name: '표지 편집' })).toBeVisible();
    atCenter.mockReturnValue(doc.querySelector('p'));
    act(() => {
      fireEvent.scroll(doc);
      jest.advanceTimersByTime(32);
    });
    expect(onEdit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '두 번째 인사 편집' }));
    expect(onEdit).toHaveBeenCalledWith('another');
  });

  it('처음부터 다시 볼 때 이전 화면의 선택과 리스너를 정리한다', () => {
    const { doc, atCenter } = preview('draft');
    fireEvent.click(screen.getByRole('button', { name: '처음부터 보기' }));
    atCenter.mockClear();
    act(() => {
      fireEvent.scroll(doc);
      jest.advanceTimersByTime(32);
    });
    expect(atCenter).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('button', { name: /편집$/ })
    ).not.toBeInTheDocument();
  });

  it('저장된 초대장에는 편집 동작을 연결하지 않는다', () => {
    const { atCenter } = preview('saved');
    expect(atCenter).not.toHaveBeenCalled();
    expect(
      screen.queryByRole('button', { name: /편집$/ })
    ).not.toBeInTheDocument();
  });
});
