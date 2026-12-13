import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';

import { TextEditor, type TextEditorRef } from '.';

import type { JSONContent } from '@tiptap/react';

it('팔레트 밖을 눌러도 이전에 선택한 텍스트에만 색을 적용하고 같은 색으로 다시 연다', async () => {
  const editorRef = createRef<TextEditorRef>();
  const onChange = jest.fn();
  const originalResizeObserver = global.ResizeObserver;
  global.ResizeObserver = jest.fn(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));

  function EditorWithOutsideControl() {
    const [value, setValue] = useState<JSONContent>({
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: '파란 글씨' }] },
      ],
    });

    return (
      <>
        <TextEditor
          ref={editorRef}
          value={value}
          onChange={next => {
            onChange(next);
            setValue(next);
          }}
        />
        <button type="button">다른 패널 열기</button>
      </>
    );
  }

  try {
    const user = userEvent.setup();
    render(<EditorWithOutsideControl />);
    await act(async () => {
      editorRef.current
        ?.getEditor()
        ?.commands.setTextSelection({ from: 1, to: 3 });
    });

    const trigger = screen.getByRole('button', { name: '글자 색' });
    await user.click(trigger);
    const pickerInput = screen.getByRole('textbox', { name: '색상 코드(HEX)' });
    await user.click(pickerInput);
    fireEvent.change(pickerInput, { target: { value: '#224466' } });
    expect(pickerInput).toHaveFocus();

    const outside = screen.getByRole('button', { name: '다른 패널 열기' });
    await user.click(outside);
    expect(trigger).toHaveAttribute('aria-pressed', 'false');
    expect(outside).toHaveFocus();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.lastCall?.[0].content[0].content).toEqual([
      expect.objectContaining({
        text: '파란',
        marks: [
          expect.objectContaining({
            attrs: expect.objectContaining({ color: 'rgba(34, 68, 102, 1)' }),
          }),
        ],
      }),
      { type: 'text', text: ' 글씨' },
    ]);

    await waitFor(() => expect(pickerInput).not.toBeInTheDocument());
    await user.click(trigger);
    expect(screen.getByRole('textbox', { name: '색상 코드(HEX)' })).toHaveValue(
      '#224466'
    );
  } finally {
    global.ResizeObserver = originalResizeObserver;
  }
});
