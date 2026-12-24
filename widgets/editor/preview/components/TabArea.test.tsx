import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import TabArea from './TabArea';

describe('TabArea 컴포넌트', () => {
  const defaultProps = {
    active: 'wedding',
    tabClick: jest.fn(),
    searchQuery: '',
    onSearchChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('탭 목록과 검색 인풋이 정상적으로 렌더링되고 닫기 버튼은 표시하지 않는다', () => {
    render(<TabArea {...defaultProps} />);

    expect(screen.getByText('결혼식')).toBeInTheDocument();
    expect(screen.getByText('돌잔치')).toBeInTheDocument();
    expect(screen.getByText('레이아웃')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('페이지 검색')).toHaveFocus();
    expect(
      screen.queryByRole('button', { name: '페이지 추가 닫기' })
    ).not.toBeInTheDocument();
  });

  it('검색 인풋에 텍스트 입력 시 onSearchChange가 호출된다', () => {
    render(<TabArea {...defaultProps} />);

    const input = screen.getByPlaceholderText('페이지 검색');
    fireEvent.change(input, { target: { value: '인사말' } });

    expect(defaultProps.onSearchChange).toHaveBeenCalledWith('인사말');
  });

  it('Tab으로 모든 분류를 거쳐 검색창으로 가고 Enter와 Space로 분류를 선택한다', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">닫기</button>
        <TabArea {...defaultProps} />
      </>
    );
    await user.click(screen.getByRole('button', { name: '닫기' }));
    const list = screen.getByRole('list', { name: '페이지 분류' });
    const categories = within(list).getAllByRole('button');
    expect(
      within(list).getByRole('button', { name: '결혼식' })
    ).toHaveAttribute('aria-current', 'location');
    for (const category of categories) {
      await user.tab();
      expect(category).toHaveFocus();
      if (category.textContent === '세미나') {
        await user.keyboard('{Enter}');
        await user.keyboard(' ');
      }
    }
    expect(defaultProps.tabClick.mock.calls).toEqual([
      ['seminar'],
      ['seminar'],
    ]);
    await user.tab();
    expect(screen.getByPlaceholderText('페이지 검색')).toHaveFocus();
    await user.tab({ shift: true });
    expect(categories[categories.length - 1]).toHaveFocus();
  });

  it('검색어가 있을 때 검색어 지우기(X) 버튼을 눌러도 빈 문자열로 초기화된다', () => {
    render(<TabArea {...defaultProps} searchQuery="갤러리" />);

    const clearBtn = screen.getByRole('button', { name: '검색어 지우기' });
    expect(clearBtn).toBeInTheDocument();

    fireEvent.click(clearBtn);
    expect(defaultProps.onSearchChange).toHaveBeenCalledWith('');
  });

  it('지금 만드는 초대장 분류의 탭을 맨 앞에 두고 표시한다', () => {
    render(<TabArea {...defaultProps} currentType="seminar" />);

    const tabs = screen.getAllByRole('listitem');
    expect(tabs[0]).toHaveTextContent('전체');
    expect(tabs[1]).toHaveTextContent('세미나');
    expect(within(tabs[1]).getByText('현재 초대장')).toBeInTheDocument();
    expect(within(tabs[2]).queryByText('현재 초대장')).not.toBeInTheDocument();
  });
});
