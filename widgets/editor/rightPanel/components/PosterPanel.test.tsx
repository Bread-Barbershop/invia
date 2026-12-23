import { act, fireEvent, render, screen } from '@testing-library/react';
import { useCallback, useRef, useState } from 'react';

import { CompactEditorContext } from '@/features/editor/CompactEditorContext';
import { getInvitationTemplates } from '@/shared/data/invitationTemplates/catalog';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { PosterPanel } from './PosterPanel';

const mockApplyTemplate = jest.fn();
let pendingApplyResolve: (() => void) | null = null;
let holdNextApply = false;

jest.mock('@/widgets/editor/preview/hooks/useInvitationTemplate', () => ({
  useInvitationTemplate: () => {
    const [isApplying, setIsApplying] = useState(false);
    const isApplyingRef = useRef(false);

    const applyTemplate = useCallback(
      async (id: string, options?: { posterOnly?: boolean }) => {
        if (isApplyingRef.current) return false;
        isApplyingRef.current = true;
        setIsApplying(true);
        mockApplyTemplate(id, options);
        try {
          if (holdNextApply) {
            await new Promise<void>(resolve => {
              pendingApplyResolve = resolve;
            });
          }
          return true;
        } finally {
          isApplyingRef.current = false;
          setIsApplying(false);
        }
      },
      []
    );

    return { applyTemplate, isApplying };
  },
}));

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});

describe('카테고리별 실제 편집 가능한 표지 목록', () => {
  beforeEach(() => {
    mockApplyTemplate.mockClear();
    pendingApplyResolve = null;
    holdNextApply = false;
    useEditorStore.setState({ block: [] });
  });
  it('카탈로그 전체를 제공하고 웨딩 표지와 생일 표지를 선택해 표지만 적용한다', () => {
    render(<PosterPanel />);
    expect(
      screen.getAllByRole('button', { name: /(?<!추천 )표지 미리보기$/ })
    ).toHaveLength(getInvitationTemplates('all').length);

    fireEvent.click(
      screen.getByRole('button', { name: '결혼식', exact: true })
    );
    expect(
      screen.getAllByRole('button', { name: /(?<!추천 )표지 미리보기$/ })
    ).toHaveLength(getInvitationTemplates('wedding').length);
    for (const [name, id] of [
      ['알파인 프로미스', 'showcase-23'],
      ['브릭 시티 웨딩', 'showcase-24'],
      ['책방 마당의 작은 결혼식', 'showcase-66'],
    ]) {
      fireEvent.click(
        screen.getByRole('button', { name: `${name} 표지 미리보기` })
      );
      expect(mockApplyTemplate).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: '이 표지 선택' }));
      expect(mockApplyTemplate).toHaveBeenCalledWith(id, { posterOnly: true });
      mockApplyTemplate.mockClear();
    }

    fireEvent.click(screen.getByRole('button', { name: '생일', exact: true }));
    expect(
      screen.getAllByRole('button', { name: /(?<!추천 )표지 미리보기$/ })
    ).toHaveLength(getInvitationTemplates('birthday').length);
    expect(
      screen.queryByRole('button', { name: '클래식 모먼트 표지 미리보기' })
    ).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: '마이 데이 포토 표지 미리보기' })
    );
    expect(mockApplyTemplate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '이 표지 선택' }));
    expect(mockApplyTemplate).toHaveBeenCalledWith('showcase-18', {
      posterOnly: true,
    });
  });

  it('표지 이름·분위기로 검색하고 결과 수와 빈 상태를 보여준다', () => {
    render(<PosterPanel />);

    expect(
      screen.getByText(`총 ${getInvitationTemplates('all').length}개`)
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText('표지 검색');
    fireEvent.change(searchInput, { target: { value: '클래식' } });

    expect(
      screen.getAllByRole('button', { name: /(?<!추천 )표지 미리보기$/ })
    ).toHaveLength(1);
    expect(screen.getByText('검색 결과 1개')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '클래식 모먼트 표지 미리보기' })
    ).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '없는검색어xyz' } });

    expect(screen.getByText('검색 결과가 없어요')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /(?<!추천 )표지 미리보기$/ })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '검색 초기화' }));

    expect(
      screen.getAllByRole('button', { name: /(?<!추천 )표지 미리보기$/ })
    ).toHaveLength(getInvitationTemplates('all').length);
    expect(screen.getByLabelText('표지 검색')).toHaveValue('');
  });

  it('검색어는 고른 분류 안에서만 적용된다', () => {
    render(<PosterPanel />);

    fireEvent.click(screen.getByRole('button', { name: '세미나' }));
    fireEvent.change(screen.getByLabelText('표지 검색'), {
      target: { value: '웨딩' },
    });

    expect(
      screen.queryByRole('button', { name: /(?<!추천 )표지 미리보기$/ })
    ).not.toBeInTheDocument();
    expect(screen.getByText('검색 결과가 없어요')).toBeInTheDocument();
  });

  it('표지를 넘겨 보고 닫으면 초대장과 목록을 유지한다', () => {
    render(<PosterPanel />);
    const list = screen.getAllByRole('button', {
      name: /(?<!추천 )표지 미리보기$/,
    });
    fireEvent.click(list[0]);
    fireEvent.click(screen.getByRole('button', { name: '다음 표지' }));
    expect(screen.getByRole('dialog')).toHaveAccessibleName(
      getInvitationTemplates('all')[1].name
    );
    fireEvent.click(screen.getByRole('button', { name: '미리보기 닫기' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockApplyTemplate).not.toHaveBeenCalled();
    expect(list[0]).toBeInTheDocument();
  });

  it('추천 표지를 적용하는 동안 일반 표지 목록과 추천 목록이 함께 잠긴다', async () => {
    holdNextApply = true;
    useEditorStore.setState({
      block: [
        {
          id: 'greeting-1',
          component: 'greeting',
          type: 'wedding',
          props: { title: '겨울 정원에서' },
        } as never,
        {
          id: 'gallery-1',
          component: 'gallery',
          type: 'wedding',
          props: {},
        } as never,
      ],
    });

    render(<PosterPanel />);

    const recommendationButtons = screen.getAllByRole('button', {
      name: /추천 표지 미리보기$/,
    });
    const listButtons = screen.getAllByRole('button', {
      name: /(?<!추천 )표지 미리보기$/,
    });

    fireEvent.click(recommendationButtons[0]);
    expect(mockApplyTemplate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '이 표지 선택' }));

    expect(mockApplyTemplate).toHaveBeenCalledTimes(1);
    recommendationButtons.forEach(button => expect(button).toBeDisabled());
    listButtons.forEach(button => expect(button).toBeDisabled());
    expect(
      screen.getByRole('button', { name: '결혼식', exact: true })
    ).toBeDisabled();

    fireEvent.click(listButtons[0]);
    expect(mockApplyTemplate).toHaveBeenCalledTimes(1);

    await act(async () => {
      pendingApplyResolve?.();
    });

    recommendationButtons.forEach(button => expect(button).toBeEnabled());
    listButtons.forEach(button => expect(button).toBeEnabled());
  });
  it('작은 화면에서 분류나 검색 결과와 추천 표지를 섞지 않고, 검색을 닫으면 복원한다', () => {
    useEditorStore.setState({
      block: [
        {
          id: 'g',
          component: 'greeting',
          type: 'wedding',
          props: { title: '겨울 정원에서' },
        } as never,
      ],
    });
    render(
      <CompactEditorContext.Provider
        value={{ split: false, tool: 'design', open: jest.fn() }}
      >
        <PosterPanel />
      </CompactEditorContext.Provider>
    );
    const recommendations = () =>
      screen.queryByRole('list', { name: '추천 표지 목록' });
    expect(recommendations()).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '생일' }));
    expect(recommendations()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '표지 검색 열기' }));
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: '클래식' },
    });
    expect(screen.getByText('생일 검색 결과 0개')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: '표지 검색 닫기' }));
    fireEvent.click(screen.getByRole('button', { name: '전체' }));
    fireEvent.click(screen.getByRole('button', { name: '표지 검색 열기' }));
    const search = screen.getByRole('searchbox');
    expect(search).toHaveFocus();
    expect(recommendations()).toBeNull();
    fireEvent.change(search, { target: { value: '없는검색어xyz' } });
    expect(screen.getByText('검색 결과가 없어요')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: '검색 초기화' }));
    fireEvent.change(search, { target: { value: '클래식' } });
    fireEvent.click(
      screen.getByRole('button', { name: '클래식 모먼트 표지 미리보기' })
    );
    expect(screen.queryByRole('button', { name: '다음 표지' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '미리보기 닫기' }));
    fireEvent.keyDown(search, { key: 'Escape' });
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(recommendations()).toBeInTheDocument();
    expect(mockApplyTemplate).not.toHaveBeenCalled();
  });

  it('가로로 충분히 넘긴 표지만 미리 보고 선택 전에는 적용하지 않는다', () => {
    render(<PosterPanel />);
    const [first, second] = getInvitationTemplates('all');
    fireEvent.click(
      screen.getByRole('button', { name: first.name + ' 표지 미리보기' })
    );
    function drag(x: number, y: number, abort = false) {
      const poster = screen.getByRole('dialog').querySelector('img')!;
      const send = (type: string, clientX: number, clientY: number) => {
        const event = new MouseEvent(type, { bubbles: true, clientX, clientY });
        Object.assign(event, { pointerId: 1, isPrimary: true });
        fireEvent(poster, event);
      };
      send('pointerdown', 150, 200);
      send('pointermove', 150 + x, 200 + y);
      if (abort) send('pointercancel', 150 + x, 200 + y);
      send('pointerup', 150 + x, 200 + y);
    }
    drag(-8, 0);
    drag(-45, 100);
    drag(-90, 0, true);
    expect(screen.getByRole('dialog')).toHaveAccessibleName(first.name);
    drag(-100, 10);
    expect(screen.getByRole('dialog')).toHaveAccessibleName(second.name);
    drag(100, 0);
    expect(screen.getByRole('dialog')).toHaveAccessibleName(first.name);
    expect(mockApplyTemplate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '이 표지 선택' }));
    expect(mockApplyTemplate).toHaveBeenCalledWith(first.id, {
      posterOnly: true,
    });
  });
});
