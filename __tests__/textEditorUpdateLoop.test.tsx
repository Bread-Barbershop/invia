import { act, fireEvent, render, screen } from '@testing-library/react';
import type { Editor } from '@tiptap/react';
import { createRef, useEffect } from 'react';

import { TextEditor, type TextEditorRef } from '@/components/molecules/text-editor';
import { BODY_BULK_DATA } from '@/shared/data/sample/bulkData';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

const editorRef = createRef<TextEditorRef>();

const resetStore = () => {
  useEditorStore.setState({ bodyData: { ...BODY_BULK_DATA } });
};

/** 한 번의 커밋(패시브 effect) 안에서 트랜잭션을 연속으로 디스패치한다. */
function TransactionBurst({ count }: { count: number }) {
  useEffect(() => {
    if (count === 0) return;
    const editor = editorRef.current?.getEditor();
    if (!editor) return;

    for (let index = 0; index < count; index += 1) {
      editor.view.dispatch(editor.state.tr.setStoredMarks([]));
    }
  }, [count]);

  return <TextEditor ref={editorRef} value={null} />;
}

/**
 * 다른 컴포넌트가 렌더/커밋 중에 트랜잭션을 일으키는 상황을 재현한다.
 * ProseMirror의 트랜잭션 콜백 안에서 setState를 부르면 React가 "렌더 중 업데이트"
 * (중첩 업데이트)로 잡아내고, 반복되면 "Maximum update depth exceeded"로 죽는다.
 * 렌더 중 ref 접근을 피하려고 모듈 변수로 디스패치 대상을 한 번만 넘긴다.
 */
let pendingTransactionEditor: Editor | null = null;

function TransactionDuringRender({ active }: { active: boolean }) {
  if (active && pendingTransactionEditor) {
    const editor = pendingTransactionEditor;
    pendingTransactionEditor = null;
    editor.view.dispatch(editor.state.tr.setStoredMarks([]));
  }

  return null;
}

describe('TextEditor 업데이트 루프 방지', () => {
  beforeEach(() => {
    resetStore();
  });

  afterEach(() => {
    pendingTransactionEditor = null;
    jest.restoreAllMocks();
  });

  it('한 커밋 안에서 트랜잭션이 수천 번 발생해도 업데이트 깊이 초과 오류가 나지 않는다', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation();
    const { rerender } = render(<TransactionBurst count={0} />);
    await act(async () => {});

    await act(async () => {
      rerender(<TransactionBurst count={500} />);
    });

    expect(
      consoleError.mock.calls.some(call => `${call[0] ?? ''}`.includes('Maximum update depth'))
    ).toBe(false);
    expect(editorRef.current?.getEditor()).toBeTruthy();
  });

  it('렌더 중 발생한 트랜잭션이 React setState를 중첩 호출하지 않는다', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation();
    const { rerender } = render(
      <div>
        <TextEditor ref={editorRef} value={null} />
        <TransactionDuringRender active={false} />
      </div>
    );
    await act(async () => {});
    pendingTransactionEditor = editorRef.current!.getEditor()!;

    await act(async () => {
      rerender(
        <div>
          <TextEditor ref={editorRef} value={null} />
          <TransactionDuringRender active />
        </div>
      );
    });

    const nestedUpdateWarnings = consoleError.mock.calls
      .map(call => call.map(item => `${item ?? ''}`).join(' '))
      .filter(
        message =>
          message.includes('Cannot update a component') ||
          message.includes('Maximum update depth')
      );

    expect(nestedUpdateWarnings).toEqual([]);
  });

  it('빈 에디터에 같은 본문 글꼴 정보가 다시 들어와도 stored mark를 반복 디스패치하지 않는다', async () => {
    render(<TextEditor ref={editorRef} value={null} />);
    await act(async () => {});

    const editor = editorRef.current!.getEditor()!;
    const dispatchSpy = jest.spyOn(editor.view, 'dispatch');

    await act(async () => {
      useEditorStore.setState({ bodyData: { ...BODY_BULK_DATA } });
    });
    await act(async () => {
      useEditorStore.setState({ bodyData: { ...BODY_BULK_DATA } });
    });

    expect(dispatchSpy).not.toHaveBeenCalled();
  });

  it('빈 에디터의 본문 글꼴이 바뀌면 stored mark를 한 번만 갱신한다', async () => {
    render(<TextEditor ref={editorRef} value={null} />);
    await act(async () => {});

    const editor = editorRef.current!.getEditor()!;
    const dispatchSpy = jest.spyOn(editor.view, 'dispatch');

    await act(async () => {
      useEditorStore.setState({
        bodyData: { ...BODY_BULK_DATA, font: 'Pretendard' },
      });
    });

    expect(dispatchSpy).toHaveBeenCalledTimes(1);
  });

  it('트랜잭션 뒤 툴바 상태가 지연 동기화로 정상 반영된다', async () => {
    render(
      <TextEditor
        ref={editorRef}
        value={{
          type: 'doc',
          content: [
            { type: 'paragraph', content: [{ type: 'text', text: '안녕하세요' }] },
          ],
        }}
      />
    );
    await act(async () => {});

    const editor = editorRef.current!.getEditor()!;

    await act(async () => {
      editor.chain().focus().selectAll().setFontSize('18px').run();
    });

    expect(screen.getByRole('combobox', { name: '글자 크기' })).toHaveTextContent(
      '18'
    );
  });

  it.each([
    { mark: 'italic', label: 'Italic' },
    { mark: 'underline', label: 'Underline' },
  ])('$label 서식이 다른 텍스트 사이에서 선택을 옮기면 버튼과 토글이 갱신된다', async ({
    mark,
    label,
  }) => {
    render(
      <TextEditor
        ref={editorRef}
        value={{
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                { type: 'text', text: '기본 ' },
                { type: 'text', text: '서식', marks: [{ type: mark }] },
              ],
            },
          ],
        }}
      />
    );
    await act(async () => {});

    const editor = editorRef.current!.getEditor()!;
    const button = screen.getByRole('button', { name: label });

    await act(async () => {
      editor.commands.setTextSelection({ from: 4, to: 6 });
    });
    expect(button).toHaveAttribute('aria-pressed', 'true');

    await act(async () => {
      editor.commands.setTextSelection({ from: 1, to: 3 });
    });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    await act(async () => {
      editor.commands.setTextSelection({ from: 4, to: 6 });
    });
    expect(button).toHaveAttribute('aria-pressed', 'true');

    await act(async () => {
      fireEvent.click(button);
    });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(editor.isActive(mark)).toBe(false);

    await act(async () => {
      editor.commands.setTextSelection({ from: 1, to: 3 });
      fireEvent.click(button);
    });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(editor.isActive(mark)).toBe(true);
  });

  it('입력할 때 onChange가 문서 JSON과 함께 한 번 호출된다', async () => {
    const onChange = jest.fn();
    render(<TextEditor ref={editorRef} value={null} onChange={onChange} />);
    await act(async () => {});

    const editor = editorRef.current!.getEditor()!;

    await act(async () => {
      editor.commands.insertContent('안녕');
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(
      onChange.mock.calls[0][0].content[0].content[0].text
    ).toBe('안녕');
  });
});
