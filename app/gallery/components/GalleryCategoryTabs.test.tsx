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
  beforeAll(() => {
    // jsdom에는 scrollIntoView가 없다. 선택된 칩을 화면 안으로 끌어오는 데만 쓴다.
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('열려 있는 분류를 모두 한 줄 칩으로 보여 준다', () => {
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

  it('좁은 화면에서는 한 줄 가로 스크롤, 넓은 화면에서는 줄바꿈으로 편다', () => {
    const group = renderTabs();

    // '전시·팝업'·'송년·신년' 같은 긴 칩이 폭에 갇혀 글자가 쪼개지지 않도록,
    // 좁은 화면은 줄바꿈 대신 가로 스크롤 한 줄로 둔다. (NEW-38 · IDEA-28)
    expect(group).toHaveClass('flex', 'overflow-x-auto', 'flex-nowrap');
    expect(group).toHaveClass('md:flex-wrap', 'md:overflow-visible');
    expect(group).not.toHaveClass('flex-wrap');
  });

  it('칩은 폭에 눌리지 않고 글자도 줄바꿈하지 않는다', () => {
    renderTabs();

    const chip = screen.getByRole('link', { name: '전시·팝업' });
    expect(chip).toHaveClass('shrink-0');
    expect(chip.querySelector('span')).toHaveClass('whitespace-nowrap');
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
  });

  it('분류를 고르면 다른 조건(검색어·큰 글씨)은 그대로 이어 간다', () => {
    renderTabs('q=꽃&largePrint=1');

    expect(screen.getByRole('link', { name: '송년·신년' })).toHaveAttribute(
      'href',
      '/gallery?q=%EA%BD%83&largePrint=1&category=yearEnd'
    );
  });
});
