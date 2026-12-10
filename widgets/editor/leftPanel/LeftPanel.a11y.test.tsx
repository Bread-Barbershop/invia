import { fireEvent, render, screen } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';

import LeftPanel from './LeftPanel';

jest.mock('@/shared/store/editorStore/useEditorStore');
jest.mock('./components/BulkEdit', () => ({
  __esModule: true,
  default: () => <div data-testid="bulk-edit">BulkEdit</div>,
}));
jest.mock('./components/Edit', () => ({
  __esModule: true,
  default: () => <div data-testid="edit">Edit</div>,
}));

const mockEditorStore = ({
  isEdit,
  selectedId = null,
  block = [],
  setIsEdit = jest.fn(),
}: {
  isEdit: boolean;
  selectedId?: string | null;
  block?: EditorBlock[];
  setIsEdit?: jest.Mock;
}) => {
  const state = {
    isEdit,
    setIsEdit,
    selectedId,
    block,
  };
  (useEditorStore as unknown as jest.Mock).mockImplementation(selector =>
    typeof selector === 'function' ? selector(state) : state
  );
  return setIsEdit;
};

describe('LeftPanel 키보드 접근성 및 전환 버튼', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('전체 스타일 접기/펼치기 버튼에 포커스 링을 준다', () => {
    mockEditorStore({ isEdit: false });
    render(<LeftPanel />);

    const toggle = screen.getByRole('button', { name: '전체 스타일' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveClass(
      'focus-visible:outline-2',
      'focus-visible:outline-offset-2',
      'focus-visible:outline-primary'
    );
  });

  it('전체 스타일이 열려 있을 때 하단 편집 버튼에 포커스 링과 푸른 틴트를 준다', () => {
    mockEditorStore({ isEdit: true });
    render(<LeftPanel />);

    const button = screen.getByRole('button', { name: '블록 편집' });
    expect(button).toHaveClass(
      'bg-bg-sub',
      'text-primary',
      'border-primary/25',
      'focus-visible:outline-2',
      'focus-visible:outline-primary'
    );
  });

  it('포스터 선택 시 하단 버튼 문구를 포스터 편집으로 표시한다', () => {
    mockEditorStore({ isEdit: true, selectedId: 'mainPoster' });
    render(<LeftPanel />);

    expect(
      screen.getByRole('button', { name: '포스터 편집' })
    ).toBeInTheDocument();
  });

  it('공유 썸네일 선택 시 하단 버튼 문구를 공유 썸네일 편집으로 표시한다', () => {
    mockEditorStore({ isEdit: true, selectedId: 'shareUrl' });
    render(<LeftPanel />);

    expect(
      screen.getByRole('button', { name: '공유 썸네일 편집' })
    ).toBeInTheDocument();
  });

  it('블록 선택 시 초대장 유형에 맞는 블록 이름 + 편집으로 표시한다', () => {
    mockEditorStore({
      isEdit: true,
      selectedId: 'notice-1',
      block: [
        {
          id: 'notice-1',
          type: 'exhibition',
          component: 'notice',
          props: {} as EditorBlock<'notice'>['props'],
        },
      ],
    });
    render(<LeftPanel />);

    expect(
      screen.getByRole('button', { name: '관람 안내 편집' })
    ).toBeInTheDocument();
  });

  it('하단 편집 버튼을 누르면 전체 스타일을 닫고 개별 편집으로 전환한다', () => {
    const setIsEdit = mockEditorStore({
      isEdit: true,
      selectedId: 'mainPoster',
    });
    render(<LeftPanel />);

    fireEvent.click(screen.getByRole('button', { name: '포스터 편집' }));

    expect(setIsEdit).toHaveBeenCalledWith(false);
  });
});
