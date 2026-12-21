import { act, render, screen } from '@testing-library/react';
import { track } from '@vercel/analytics';

import EditorCreate from './EditorCreate';

import type { ReactNode } from 'react';

jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}));

// next/dynamic 이 아직 청크를 내려받는 중인 화면만 보여 주도록 고정한다.
jest.mock('next/dynamic', () => ({
  __esModule: true,
  default: (
    _loader: unknown,
    options?: { loading?: () => ReactNode }
  ) => {
    const LoadingDynamic = () => options?.loading?.() ?? null;
    LoadingDynamic.displayName = 'LoadingDynamic';
    return LoadingDynamic;
  },
}));

describe('편집기 청크 로딩 중 editor_entry 계측', () => {
  it('로딩 화면만 보이는 동안 화면을 떠나면 editor_entry를 기록하지 않는다', async () => {
    const view = render(<EditorCreate />);

    expect(
      await screen.findByRole('progressbar', { name: '에디터를 준비하는 중' })
    ).toBeVisible();
    expect(track).not.toHaveBeenCalled();

    view.unmount();
    await act(async () => {
      await Promise.resolve();
    });

    expect(track).not.toHaveBeenCalled();
  });
});
