import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import { useCompactEditor } from '@/features/editor/CompactEditorContext';

import EditorViewportGuard from './EditorViewportGuard';

const mockHideAllCallouts = jest.fn();
jest.mock('@/shared/store/useEditorCalloutStore', () => ({
  useEditorCalloutStore: (selector: unknown) =>
    (selector as CallableFunction)({ hideAllCallouts: mockHideAllCallouts }),
}));

function Editor() {
  const compact = useCompactEditor();
  return (
    <>
      <input aria-label="문구" data-split={compact?.split} />
      <button type="button" onClick={() => compact?.open('edit')}>
        {compact ? (compact.tool ?? '모바일') : '데스크톱'}
      </button>
    </>
  );
}

describe('EditorViewportGuard', () => {
  const initialWidth = window.innerWidth;
  afterEach(() => {
    window.innerWidth = initialWidth;
    mockHideAllCallouts.mockClear();
  });

  it('서버 렌더에서는 준비 안내를 한 번만 그린다', () => {
    const html = renderToString(
      <EditorViewportGuard>
        <Editor />
      </EditorViewportGuard>
    );
    expect(html).toContain('에디터를 준비하는 중');
    expect(html.match(/role="status"/g)).toHaveLength(1);
    expect(html).not.toContain('문구');
  });
  it.each([320, 390, 768, 1339])(
    '폭 %i에서 모바일 도구를 사용할 수 있다',
    width => {
      window.innerWidth = width;
      render(
        <EditorViewportGuard>
          <Editor />
        </EditorViewportGuard>
      );
      fireEvent.click(screen.getByText('모바일'));
      expect(screen.getByText('edit')).toBeInTheDocument();
      expect(mockHideAllCallouts).toHaveBeenCalled();
    }
  );
  it('휴대폰에서 태블릿 폭으로 바꾸면 편집 중인 패널은 열린 채 옆으로 이동한다', () => {
    window.innerWidth = 679;
    render(
      <EditorViewportGuard>
        <Editor />
      </EditorViewportGuard>
    );
    fireEvent.click(screen.getByText('모바일'));
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('data-split', 'false');
    act(() => {
      window.innerWidth = 680;
      window.dispatchEvent(new Event('resize'));
    });
    expect(input).toHaveAttribute('data-split', 'true');
    expect(screen.getByText('edit')).toBeInTheDocument();
  });

  it('경계에서 레이아웃만 바뀌고 작성 중인 화면은 유지된다', () => {
    window.innerWidth = 1340;
    render(
      <EditorViewportGuard>
        <Editor />
      </EditorViewportGuard>
    );
    const input = screen.getByRole('textbox');
    expect(screen.getByText('데스크톱')).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '함께하는 날' } });
    act(() => {
      window.innerWidth = 390;
      window.dispatchEvent(new Event('resize'));
    });
    expect(screen.getByText('모바일')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBe(input);
    expect(input).toHaveValue('함께하는 날');
  });
});
