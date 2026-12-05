import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { CategoryRail } from './CategoryRail';

describe('CategoryRail', () => {
  it('클릭한 탭이 화살표에 가린 만큼만 스크롤한다', () => {
    const { container } = render(
      <CategoryRail revealOnClick>
        <button type="button">전체</button>
        <button type="button">송년·신년</button>
      </CategoryRail>
    );
    const viewport =
      container.querySelector<HTMLDivElement>('.overflow-x-auto')!;
    Object.defineProperties(viewport, {
      clientWidth: { value: 100 },
      scrollWidth: { value: 200 },
    });
    viewport.scrollBy = jest.fn();
    jest
      .spyOn(viewport, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 100, 40));
    fireEvent(window, new Event('resize'));
    Object.defineProperty(
      screen.getByRole('button', { name: '다음 분류 보기' }),
      'offsetWidth',
      { value: 24 }
    );
    const visibleTab = screen.getByRole('button', { name: '전체' });
    const clippedTab = screen.getByRole('button', { name: '송년·신년' });
    jest
      .spyOn(visibleTab, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(5, 0, 44, 40));
    jest
      .spyOn(clippedTab, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(60, 0, 40, 40));

    fireEvent.click(visibleTab);
    expect(viewport.scrollBy).not.toHaveBeenCalled();

    fireEvent.click(clippedTab);
    expect(viewport.scrollBy).toHaveBeenCalledWith({
      left: 24,
      behavior: 'smooth',
    });
  });

  it('확대 제스처는 가로채지 않고 동작 줄이기 설정을 따른다', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    try {
      const { container } = render(
        <CategoryRail>
          <button>분류</button>
        </CategoryRail>
      );
      const viewport = container.querySelector(
        '.overflow-x-auto'
      ) as HTMLDivElement;
      Object.defineProperties(viewport, {
        clientWidth: { configurable: true, value: 100 },
        scrollWidth: { configurable: true, value: 300 },
        scrollLeft: { configurable: true, writable: true, value: 0 },
      });
      viewport.scrollBy = jest.fn();
      fireEvent(window, new Event('resize'));
      const zoom = new WheelEvent('wheel', {
        deltaY: 50,
        ctrlKey: true,
        cancelable: true,
      });
      fireEvent(viewport, zoom);
      expect(zoom.defaultPrevented).toBe(false);
      expect(viewport.scrollLeft).toBe(0);
      fireEvent.click(screen.getByRole('button', { name: '다음 분류 보기' }));
      expect(viewport.scrollBy).toHaveBeenCalledWith({
        left: 70,
        behavior: 'instant',
      });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('스크롤 위치와 크기에 따라 이동할 수 있는 방향만 표시한다', () => {
    const { container } = render(
      <CategoryRail>
        <button>첫 분류</button>
        <button>끝 분류</button>
      </CategoryRail>
    );
    const viewport = container.querySelector(
      '.overflow-x-auto'
    ) as HTMLDivElement;
    Object.defineProperties(viewport, {
      clientWidth: { configurable: true, value: 100 },
      scrollWidth: { configurable: true, value: 300 },
      scrollLeft: { configurable: true, writable: true, value: 0 },
    });
    viewport.scrollBy = jest.fn();
    fireEvent(window, new Event('resize'));
    expect(
      screen.queryByRole('button', { name: '이전 분류 보기' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '다음 분류 보기' }));
    expect(viewport.scrollBy).toHaveBeenCalledWith({
      left: 70,
      behavior: 'smooth',
    });

    viewport.scrollLeft = 100;
    fireEvent.scroll(viewport);
    expect(
      screen.getByRole('button', { name: '이전 분류 보기' })
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: '다음 분류 보기' })
    ).toBeVisible();
    screen.getByRole('button', { name: '다음 분류 보기' }).focus();
    viewport.scrollLeft = 200;
    fireEvent.scroll(viewport);
    expect(screen.getByRole('button', { name: '끝 분류' })).toHaveFocus();
    expect(
      screen.queryByRole('button', { name: '다음 분류 보기' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '이전 분류 보기' }));
    expect(viewport.scrollBy).toHaveBeenLastCalledWith({
      left: -70,
      behavior: 'smooth',
    });
    screen.getByRole('button', { name: '이전 분류 보기' }).focus();
    Object.defineProperty(viewport, 'clientWidth', {
      configurable: true,
      value: 300,
    });
    viewport.scrollLeft = 0;
    fireEvent(window, new Event('resize'));
    expect(screen.getByRole('button', { name: '첫 분류' })).toHaveFocus();
    expect(
      screen.queryByRole('button', { name: /분류 보기/ })
    ).not.toBeInTheDocument();
  });
});
