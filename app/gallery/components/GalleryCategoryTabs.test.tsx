import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSearchParams, type ReadonlyURLSearchParams } from 'next/navigation';

import GalleryCategoryTabs from './GalleryCategoryTabs';

jest.mock('next/navigation', () => ({
  usePathname: () => '/gallery',
  useRouter: () => ({ replace: jest.fn() }),
  useSearchParams: jest.fn(),
}));

function renderTabs(query = '') {
  jest
    .mocked(useSearchParams)
    .mockReturnValue(
      new URLSearchParams(query) as unknown as ReadonlyURLSearchParams
    );
  render(<GalleryCategoryTabs />);
  return screen.getByRole('group', { name: '디자인 종류' });
}

describe('갤러리 분류 칩', () => {
  it('모든 분류를 해당 갤러리 주소에 연결한다', () => {
    const group = renderTabs();

    [
      ['전체', '/gallery'],
      ['결혼식', '/gallery?category=wedding'],
      ['생일', '/gallery?category=birthday'],
      ['세미나', '/gallery?category=seminar'],
      ['돌잔치', '/gallery?category=firstBirthday'],
      ['브라이덜샤워', '/gallery?category=bridalShower'],
      ['홈파티', '/gallery?category=homeParty'],
      ['전시·팝업', '/gallery?category=exhibition'],
      ['송년·신년', '/gallery?category=yearEnd'],
    ].forEach(([label, href]) => {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute(
        'href',
        href
      );
    });

    expect(group).toBeInTheDocument();
  });

  it('모바일과 데스크톱 모두 한 줄에서 분류를 가로로 탐색한다', () => {
    const group = renderTabs();

    expect(group).toHaveClass('flex-nowrap', 'overflow-x-auto');
    expect(group).not.toHaveClass('xl:flex-wrap', 'xl:overflow-visible');
  });

  it('마우스 드래그는 목록만 옮기고 다음 클릭은 분류를 선택한다', async () => {
    const user = userEvent.setup();
    const width = jest
      .spyOn(Element.prototype, 'clientWidth', 'get')
      .mockReturnValue(300);
    const contentWidth = jest
      .spyOn(Element.prototype, 'scrollWidth', 'get')
      .mockReturnValue(600);
    try {
      const group = renderTabs();
      const link = screen.getByRole('link', { name: '결혼식' });
      link.setPointerCapture = jest.fn();
      const select = jest.fn((event: Event) => event.preventDefault());
      link.addEventListener('click', select);

      await user.pointer([
        { target: link, keys: '[MouseLeft>]', coords: { clientX: 150 } },
        { target: link, coords: { clientX: 60 } },
        { target: link, keys: '[/MouseLeft]' },
      ]);
      expect(group.scrollLeft).toBe(90);
      expect(select).not.toHaveBeenCalled();

      await user.click(link);
      expect(select).toHaveBeenCalledTimes(1);
    } finally {
      width.mockRestore();
      contentWidth.mockRestore();
    }
  });

  it('칩은 최소 44픽셀 높이의 흰색 그림자 버튼으로 보인다', () => {
    renderTabs();

    const chip = screen.getByRole('link', { name: '전시·팝업' });
    const pill = chip.querySelector('span');
    expect(chip).toHaveClass('min-h-11', 'min-w-11', 'shrink-0');
    expect(pill).toHaveClass(
      'min-h-11',
      'whitespace-nowrap',
      'font-semibold',
      'shadow-edit',
      'bg-white'
    );
    expect(pill).toHaveTextContent('전시·팝업');
  });

  it('지금 고른 분류에 aria-current를 남긴다', () => {
    renderTabs('category=exhibition');

    expect(screen.getByRole('link', { name: '전시·팝업' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByRole('link', { name: '전체' })).not.toHaveAttribute(
      'aria-current'
    );
    expect(
      screen.getByRole('link', { name: '전시·팝업' }).querySelector('span')
    ).toHaveClass('bg-black', 'text-white');
  });

  it('분류를 고르면 검색어와 source 매개변수를 유지한다', () => {
    renderTabs('q=꽃&source=shared');

    expect(screen.getByRole('link', { name: '송년·신년' })).toHaveAttribute(
      'href',
      '/gallery?q=%EA%BD%83&source=shared&category=yearEnd'
    );
  });
});
