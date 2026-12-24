import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import GoogleLoginButton from './GoogleLoginButton';

describe('GoogleLoginButton', () => {
  it('아이콘을 읽지 않고 버튼 글자만 이름으로 쓴다', () => {
    render(<GoogleLoginButton />);

    expect(
      screen.getByRole('button', { name: 'Google로 계속하기' })
    ).toBeEnabled();
  });

  it('누르면 전달받은 동작을 실행한다', async () => {
    const onClick = jest.fn();
    render(<GoogleLoginButton onClick={onClick} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Google로 계속하기' })
    );

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('로그인 중에는 버튼을 잠그고 진행 상태를 알린다', () => {
    render(<GoogleLoginButton isLoading />);

    const button = screen.getByRole('button', { name: '로그인 중…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});
