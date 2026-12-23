import { fireEvent, render, screen } from '@testing-library/react';

import {
  EditorDynamicLoading,
  EditorErrorBoundary,
} from './EditorErrorBoundary';

function ThrowingChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('청크를 불러오지 못했습니다.');
  return <p>복구된 내용</p>;
}

describe('EditorErrorBoundary', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('오류가 없으면 자식을 그대로 렌더링한다', () => {
    render(
      <EditorErrorBoundary label="왼쪽 편집 패널">
        <p>정상 패널</p>
      </EditorErrorBoundary>
    );

    expect(screen.getByText('정상 패널')).toBeInTheDocument();
  });

  it('하위 패널이 실패하면 영역 안에서 다시 시도 UI를 보여 주고 복구할 수 있다', () => {
    const { rerender } = render(
      <EditorErrorBoundary
        label="왼쪽 편집 패널"
        title="왼쪽 편집 패널을 불러오지 못했어요."
      >
        <ThrowingChild shouldThrow />
      </EditorErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      '왼쪽 편집 패널을 불러오지 못했어요.'
    );
    expect(
      screen.getByRole('button', { name: '다시 시도' })
    ).toBeInTheDocument();

    rerender(
      <EditorErrorBoundary
        label="왼쪽 편집 패널"
        title="왼쪽 편집 패널을 불러오지 못했어요."
      >
        <ThrowingChild shouldThrow={false} />
      </EditorErrorBoundary>
    );
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(screen.getByText('복구된 내용')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('선택 대상(resetKey)이 바뀌면 오류 상태를 풀고 새 내용을 렌더링한다', () => {
    const { rerender } = render(
      <EditorErrorBoundary label="블록 편집 도구" resetKey="block-a">
        <ThrowingChild shouldThrow />
      </EditorErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();

    rerender(
      <EditorErrorBoundary label="블록 편집 도구" resetKey="block-b">
        <ThrowingChild shouldThrow={false} />
      </EditorErrorBoundary>
    );

    expect(screen.getByText('복구된 내용')).toBeInTheDocument();
  });

  it('모달 오류에서는 닫기 동작을 함께 제공한다', () => {
    const onDismiss = jest.fn();
    render(
      <EditorErrorBoundary
        label="저장·공유 창"
        title="저장·공유 창을 불러오지 못했어요."
        presentation="modal"
        onDismiss={onDismiss}
        dismissLabel="닫기"
      >
        <ThrowingChild shouldThrow />
      </EditorErrorBoundary>
    );

    expect(document.body.querySelector('[data-editor-error-boundary="저장·공유 창"]')).toHaveClass(
      'fixed'
    );
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('하단 시트 안에서 난 모달 오류도 화면 전체를 덮도록 body에 바로 그린다', () => {
    render(
      <div data-testid="bottom-sheet">
        <EditorErrorBoundary label="하객별 구분" presentation="modal">
          <ThrowingChild shouldThrow />
        </EditorErrorBoundary>
      </div>
    );

    const notice = document.querySelector(
      '[data-editor-error-boundary="하객별 구분"]'
    );
    expect(screen.getByTestId('bottom-sheet')).not.toContainElement(
      notice as HTMLElement
    );
    expect(notice?.parentElement).toBe(document.body);
  });
});

describe('EditorDynamicLoading', () => {
  it('오류가 없으면 로딩 표시를 보여 준다', () => {
    render(
      <EditorDynamicLoading
        label="설정 패널"
        loading={<p>불러오는 중</p>}
      />
    );

    expect(screen.getByText('불러오는 중')).toBeInTheDocument();
  });

  it('청크 오류가 나면 다시 시도 버튼을 누르면 retry를 호출한다', () => {
    const retry = jest.fn();
    render(
      <EditorDynamicLoading
        label="설정 패널"
        error={new Error('ChunkLoadError')}
        retry={retry}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      '설정 패널 불러오지 못했어요.'
    );
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
