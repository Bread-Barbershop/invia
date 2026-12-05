import { fireEvent, render, screen } from '@testing-library/react';
import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';

import GalleryLargePrintFilter from './GalleryLargePrintFilter';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  usePathname: () => '/gallery',
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: jest.fn(),
}));

function renderFilter(query = '') {
  jest
    .mocked(useSearchParams)
    .mockReturnValue(
      new URLSearchParams(query) as unknown as ReadonlyURLSearchParams
    );
  render(<GalleryLargePrintFilter />);
  return screen.getByRole('checkbox', { name: '큰 글씨 표지만 보기' });
}

function lastReplaceHref() {
  const calls = mockReplace.mock.calls;
  const [href] = calls[calls.length - 1] ?? [];
  return String(href);
}

describe('갤러리 큰 글씨 필터', () => {
  beforeEach(() => {
    mockReplace.mockClear();
  });

  it('주소에 없으면 꺼진 상태로 보인다', () => {
    const checkbox = renderFilter('category=birthday');

    expect(checkbox).not.toBeChecked();
  });

  it('켜면 주소에 필터를 남기고 검색어·분류는 유지한다', () => {
    const checkbox = renderFilter('category=birthday&q=꽃');

    fireEvent.click(checkbox);

    expect(lastReplaceHref()).toBe(
      '/gallery?category=birthday&q=%EA%BD%83&largePrint=1'
    );
  });

  it('끄면 주소에서 필터만 지운다', () => {
    const checkbox = renderFilter('category=birthday&largePrint=1');

    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox);

    expect(lastReplaceHref()).toBe('/gallery?category=birthday');
  });

  it('남길 주소가 없으면 경로만 남긴다', () => {
    const checkbox = renderFilter('largePrint=1');

    fireEvent.click(checkbox);

    expect(lastReplaceHref()).toBe('/gallery');
  });
});
