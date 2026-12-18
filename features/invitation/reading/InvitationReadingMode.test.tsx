import { fireEvent, render, screen } from '@testing-library/react';

import { ReadingModeToggle } from './InvitationReadingMode';

describe('ReadingModeToggle 접근성 이름', () => {
  it('기본 글씨 상태에서는 큰 글씨로 바꾸는 동작 이름으로 읽힌다', () => {
    const onToggle = jest.fn();
    render(<ReadingModeToggle large={false} onToggle={onToggle} />);

    const button = screen.getByRole('button', { name: '큰 글씨로 보기' });
    // 보이는 라벨이 접근성 이름에 포함돼 음성 명령으로 조작할 수 있다.
    expect(button).toHaveTextContent('큰 글씨');
    expect(button).not.toHaveAttribute('aria-pressed');

    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('큰 글씨 상태에서는 기본 글씨로 되돌리는 동작 이름으로 읽힌다', () => {
    render(<ReadingModeToggle large onToggle={jest.fn()} />);

    const button = screen.getByRole('button', { name: '기본 글씨로 보기' });
    expect(button).toHaveTextContent('기본 글씨');
    // aria-pressed가 없어 '기본 글씨, 눌림'처럼 반대 뜻으로 읽히지 않는다.
    expect(button).not.toHaveAttribute('aria-pressed');
  });
});
