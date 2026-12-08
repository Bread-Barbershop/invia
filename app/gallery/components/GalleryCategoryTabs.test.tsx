import { render, screen } from '@testing-library/react';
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
  it('모든 분류를 줄바꿈 가능한 칩으로 보여 준다', () => {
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

  it('화면 폭에 맞춰 모든 칩을 줄바꿈하고 가로 스크롤을 만들지 않는다', () => {
    const group = renderTabs();

    expect(group).toHaveClass('flex', 'flex-wrap');
    expect(group).toHaveClass('gap-2', 'min-[480px]:gap-3');
    expect(group).not.toHaveClass('overflow-x-auto', 'snap-x', 'flex-nowrap');
  });

  it('칩은 최소 44픽셀 높이의 흰색 그림자 버튼으로 보인다', () => {
    renderTabs();

    const chip = screen.getByRole('link', { name: '전시·팝업' });
    const pill = chip.querySelector('span');
    expect(chip).toHaveClass(
      'min-h-11',
      'min-w-11',
      'max-[360px]:min-w-[25%]',
      'min-[360px]:max-md:min-w-[17%]'
    );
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
