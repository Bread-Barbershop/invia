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

  it('모바일 일괄 추가는 첫 블록을 열고 연속 탭에도 한 묶음만 만든다', () => {
    const onAdded = jest.fn();
    render(
      <ContentsArea
        activeCategory="wedding"
        onAdded={onAdded}
        scrollContainerRef={scrollContainerRef}
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );
    const all = screen.getByRole('button', { name: '모두 추가하기' });
    fireEvent.click(all);
    fireEvent.click(all);
    const ids = onAdded.mock.calls[0][0];
    expect(onAdded).toHaveBeenCalledTimes(1);
    expect(ids.length).toBeGreaterThan(1);
    expect(mockAddBlock).toHaveBeenCalledTimes(ids.length);
    expect(mockSelectedBlock).toHaveBeenCalledWith(ids[0]);
  });

  it('모바일 검색은 현재 행사부터 보여주고 다른 행사는 펼쳐서 고른다', () => {
    render(
      <ContentsArea
        onAdded={jest.fn()}
        currentType="firstBirthday"
        searchQuery="갤러리"
        scrollContainerRef={scrollContainerRef}
        onOpenTemplatePicker={mockOpenTemplatePicker}
        onOpenMealMenuPicker={mockOpenMealMenuPicker}
      />
    );
    expect(screen.getByText('돌잔치')).toBeVisible();
    expect(screen.queryByText('결혼식')).not.toBeInTheDocument();
    expect(screen.queryByText('모두 추가하기')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('다른 행사 결과 보기'));
    expect(screen.getByText('결혼식')).toBeVisible();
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
    expect(templateButtons).toHaveLength(8);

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

    fireEvent.click(
      screen.getByRole('button', { name: '송년·신년 템플릿 선택 열기' })
    );
    expect(mockOpenTemplatePicker).toHaveBeenCalledWith('yearEnd');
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
