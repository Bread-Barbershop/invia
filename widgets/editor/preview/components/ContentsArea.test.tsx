import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import ContentsArea from './ContentsArea';

jest.mock('@/shared/store/editorStore/useEditorStore');

describe('ContentsArea 컴포넌트', () => {
  const mockAddBlock = jest.fn();
  const mockSelectedBlock = jest.fn();
  const mockAddAllBlock = jest.fn();
  const mockSetIsEdit = jest.fn();
  const mockOpenTemplatePicker = jest.fn();
  const mockOpenMealMenuPicker = jest.fn();

  const scrollContainerRef = { current: document.createElement('div') };

  beforeEach(() => {
    jest.clearAllMocks();
    (useEditorStore as unknown as jest.Mock).mockReturnValue({
      addBlock: mockAddBlock,
      selectedBlock: mockSelectedBlock,
      addAllBlock: mockAddAllBlock,
      setIsEdit: mockSetIsEdit,
    });
  });

  it('검색어가 없을 때 기본 카테고리와 컴포넌트들이 렌더링된다', () => {
    render(
      <ContentsArea
        scrollContainerRef={scrollContainerRef}
        searchQuery=""
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );

    expect(screen.getByText('결혼식')).toBeInTheDocument();
    expect(screen.getAllByText('인사말').length).toBeGreaterThan(0);
  });

  it('검색어 입력 시 일치하는 컴포넌트만 필터링되어 렌더링된다', () => {
    render(
      <ContentsArea
        scrollContainerRef={scrollContainerRef}
        searchQuery="신랑신부"
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );

    expect(screen.getByText('신랑신부소개')).toBeInTheDocument();
    // '신랑신부소개'가 없는 생일, 세미나 등은 노출되지 않음
    expect(screen.queryByText('생일')).not.toBeInTheDocument();
  });

  it('일치하는 결과가 없으면 검색 결과 없음 안내가 렌더링된다', () => {
    render(
      <ContentsArea
        scrollContainerRef={scrollContainerRef}
        searchQuery="일치하지않는컴포넌트명xyz"
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );

    expect(screen.getByText('검색 결과가 없습니다.')).toBeInTheDocument();
  });

  it('컴포넌트 클릭 시 addBlock 및 selectedBlock이 호출된다', () => {
    render(
      <ContentsArea
        scrollContainerRef={scrollContainerRef}
        searchQuery="신랑신부"
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );

    const item = screen.getByRole('button', { name: '신랑신부소개' });
    fireEvent.click(item);

    expect(mockAddBlock).toHaveBeenCalledWith(
      'wedding',
      'coupleIntroduction',
      expect.any(String)
    );
    expect(mockSelectedBlock).toHaveBeenCalledWith(expect.any(String));
    expect(mockSetIsEdit).toHaveBeenCalledWith(false);
  });

  it('검색 중 모두 추가하기는 현재 검색 결과에 직접 추가한다', () => {
    render(
      <ContentsArea
        scrollContainerRef={scrollContainerRef}
        searchQuery="신랑신부"
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: '결혼식 모두 추가하기' })
    );

    expect(mockAddBlock).toHaveBeenCalledTimes(1);
    expect(mockAddBlock).toHaveBeenCalledWith(
      'wedding',
      'coupleIntroduction',
      expect.any(String)
    );
    expect(mockAddAllBlock).not.toHaveBeenCalled();
  });

  it('기본 구성이 없는 분류에서는 기존 전체 추가 버튼을 유지한다', () => {
    render(
      <ContentsArea
        scrollContainerRef={scrollContainerRef}
        activeCategory="etc"
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );

    expect(
      screen.queryByRole('button', { name: '기타 블록 추가 옵션' })
    ).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: '기타 모두 추가하기' })
    );

    expect(mockAddAllBlock).toHaveBeenCalledWith('etc');
  });

  it('행사 분류마다 템플릿 선택을 제공하고 기타 분류는 제외한다', () => {
    render(
      <ContentsArea
        scrollContainerRef={scrollContainerRef}
        searchQuery=""
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );

    const templateButtons = screen.getAllByRole('button', {
      name: /템플릿 선택 열기/,
    });
    expect(templateButtons).toHaveLength(7);

    fireEvent.click(
      screen.getByRole('button', { name: '돌잔치 템플릿 선택 열기' })
    );
    expect(mockOpenTemplatePicker).toHaveBeenCalledWith('firstBirthday');

    fireEvent.click(
      screen.getByRole('button', { name: '브라이덜샤워 템플릿 선택 열기' })
    );
    expect(mockOpenTemplatePicker).toHaveBeenCalledWith('bridalShower');

    fireEvent.click(
      screen.getByRole('button', { name: '홈파티 템플릿 선택 열기' })
    );
    expect(mockOpenTemplatePicker).toHaveBeenCalledWith('homeParty');
    fireEvent.click(
      screen.getByRole('button', { name: '전시·팝업 템플릿 선택 열기' })
    );
    expect(mockOpenTemplatePicker).toHaveBeenCalledWith('exhibition');
  });

  it('지금 만드는 초대장 분류를 맨 앞에 두고 표시를 붙인다', () => {
    render(
      <ContentsArea
        scrollContainerRef={scrollContainerRef}
        searchQuery=""
        currentType="birthday"
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );

    const headings = screen.getAllByRole('heading', { level: 2 });
    expect(headings[0]).toHaveTextContent('생일');
    expect(headings[1]).toHaveTextContent('결혼식');
    expect(screen.getByText('현재 초대장')).toBeInTheDocument();
  });

  it('검색 중에는 분류 순서를 바꾸지 않고 결과만 보여준다', () => {
    render(
      <ContentsArea
        scrollContainerRef={scrollContainerRef}
        searchQuery="인사말"
        currentType="birthday"
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );

    const headings = screen.getAllByRole('heading', { level: 2 });
    expect(headings[0]).toHaveTextContent('결혼식');
    expect(screen.queryByText('현재 초대장')).not.toBeInTheDocument();
  });
});
