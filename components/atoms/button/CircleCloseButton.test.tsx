import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import { CircleCloseButton } from './CircleCloseButton';

describe('CircleCloseButton', () => {
  it('이름을 읽을 수 있고 Enter와 Space로 닫기 동작을 실행한다', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(<CircleCloseButton label="블록 추가 닫기" onClick={onClick} />);

    await user.tab();
    expect(screen.getByRole('button', { name: '블록 추가 닫기' })).toHaveFocus();
    await user.keyboard('{Enter} ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
