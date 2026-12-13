import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { OPENING_MESSAGE_MAX_LENGTH } from '@/shared/utils/invitationOpenings';

import { OpeningPhraseCombobox } from './OpeningPhraseCombobox';

function setup(initialValue = '') {
  const onChange = jest.fn();
  const user = userEvent.setup();

  function Harness() {
    const [value, setValue] = useState(initialValue);
    return (
      <>
        <OpeningPhraseCombobox
          blocks={[]}
          value={value}
          onChange={next => {
            onChange(next);
            setValue(next);
          }}
        />
        <button type="button">다음 설정</button>
      </>
    );
  }

  render(<Harness />);
  return {
    input: screen.getByRole<HTMLInputElement>('combobox', {
      name: '오프닝 문구',
    }),
    nextSetting: screen.getByRole('button', { name: '다음 설정' }),
    onChange,
    user,
  };
}

describe('오프닝 문구 편집', () => {
  it('프리셋을 고른 뒤 같은 입력에서 문구를 자유롭게 편집한다', async () => {
    const { input, onChange, user } = setup('저장된 문구');
    await user.click(screen.getByRole('button', { name: '추천 문구 보기' }));
    const list = screen.getByRole('listbox', { name: '오프닝 문구' });
    expect(input).toHaveAttribute('aria-controls', list.id);
    expect(input).toHaveValue('저장된 문구');
    const wedding = within(list).getByRole('group', { name: '결혼식' });

    await user.click(
      within(wedding).getByRole('option', { name: 'Together, Forever' })
    );
    expect(input).toHaveValue('Together, Forever');
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{End}!');
    expect(input).toHaveValue('Together, Forever!');
    expect(onChange).toHaveBeenLastCalledWith('Together, Forever!');
  });

  it('방향키로 이동하고 Enter를 누른 경우에만 현재 프리셋을 선택한다', async () => {
    const { input, onChange, user } = setup('직접 입력');
    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowDown}');

    const option = screen.getByRole('option', {
      name: "We're Getting Married",
    });
    expect(input).toHaveAttribute('aria-activedescendant', option.id);
    expect(input).toHaveValue('직접 입력');
    expect(onChange).not.toHaveBeenCalled();

    await user.keyboard('{ArrowUp}{ArrowDown}{Enter}');
    expect(input).toHaveValue("We're Getting Married");
    expect(onChange).toHaveBeenLastCalledWith("We're Getting Married");
    expect(input).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{ArrowDown}{Enter}');
    expect(input).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith('');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('포커스로 입력을 바꾸지 않고 Escape, Tab, 바깥 클릭으로 목록을 닫는다', async () => {
    const { input, nextSetting, onChange, user } = setup('사용자 문구');
    await user.tab();
    input.setSelectionRange(2, 2);
    await user.keyboard('{ArrowDown}{Escape}');
    expect(input.selectionStart).toBe(2);
    expect(input).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{ArrowDown}{Tab}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(nextSetting).toHaveFocus();

    await user.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    await user.click(nextSetting);
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue('사용자 문구');
  });

  it('한글 조합 중 재렌더링과 탐색 키에 입력을 잃지 않고 조합 완료 시 저장한다', () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <OpeningPhraseCombobox blocks={[]} value="" onChange={onChange} />
    );
    const input = screen.getByRole('combobox', { name: '오프닝 문구' });
    fireEvent.click(input);
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: 'ㅎ' } });

    rerender(
      <OpeningPhraseCombobox
        blocks={[]}
        value="이전 문구"
        onChange={onChange}
      />
    );
    fireEvent.keyDown(input, { key: 'ArrowDown', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Escape', isComposing: true });
    expect(input).toHaveValue('ㅎ');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '함께' } });
    fireEvent.compositionEnd(input, { data: '함께' });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('함께');
  });

  it('직접 작성한 문구의 최대 길이를 제한하고 빈 값도 저장한다', async () => {
    const { input, onChange, user } = setup();
    const limit = '가'.repeat(OPENING_MESSAGE_MAX_LENGTH);
    expect(input).toHaveAttribute(
      'maxlength',
      String(OPENING_MESSAGE_MAX_LENGTH)
    );
    fireEvent.change(input, { target: { value: `${limit}나` } });
    expect(input).toHaveValue(limit);

    await user.clear(input);
    expect(input).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith('');
  });
});
