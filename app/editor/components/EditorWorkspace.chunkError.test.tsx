import { render, screen } from '@testing-library/react';
import { track } from '@vercel/analytics';

import EditorCreate from './EditorCreate';

jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('./EditorWorkspace', () => {
  throw new Error('Failed to load script chunk');
});

describe('편집기 청크 로딩 실패', () => {
  it('청크를 내려받지 못하면 editor_entry를 기록하지 않고 다시 시도를 제공한다', async () => {
    render(<EditorCreate />);

    expect(
      await screen.findByText('편집기를 불러오지 못했어요.')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '다시 시도' })
    ).toBeInTheDocument();
    expect(track).not.toHaveBeenCalled();
  });
});
