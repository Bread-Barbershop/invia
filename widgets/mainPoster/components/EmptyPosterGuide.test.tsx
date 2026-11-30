import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import EmptyPosterGuide from './EmptyPosterGuide';

describe('EmptyPosterGuide', () => {
  it('표지가 비어 있다는 안내와 표지 고르기 버튼을 보여 준다', () => {
    render(<EmptyPosterGuide onChoosePoster={jest.fn()} />);

    expect(
      screen.getByRole('heading', { name: '표지를 아직 고르지 않았어요' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        '표지를 고르면 하객이 가장 먼저 보는 초대장 첫 화면이 채워져요.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '표지 고르기' })
    ).toBeInTheDocument();
  });

  it('표지 고르기를 누르면 표지 패널을 여는 콜백을 호출한다', async () => {
    const onChoosePoster = jest.fn();
    render(<EmptyPosterGuide onChoosePoster={onChoosePoster} />);

    await userEvent.click(screen.getByRole('button', { name: '표지 고르기' }));

    expect(onChoosePoster).toHaveBeenCalledTimes(1);
  });
});
