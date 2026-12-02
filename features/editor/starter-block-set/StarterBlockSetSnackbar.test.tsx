import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getStarterBlockSet } from '@/shared/data/starterBlockSets';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useStarterBlockSetStore } from '@/shared/store/useStarterBlockSetStore';
import { useToastStore } from '@/shared/store/useToastStore';

import { applyStarterBlockSet } from './applyStarterBlockSet';
import StarterBlockSetSnackbar, {
  STARTER_BLOCK_SET_NOTICE_MS,
} from './StarterBlockSetSnackbar';

const weddingSet = getStarterBlockSet('wedding-basic')!;

beforeEach(() => {
  jest.useRealTimers();
  useEditorStore.setState({ block: [], selectedId: null, isEdit: false });
  useStarterBlockSetStore.setState({ lastInsertion: null });
  useToastStore.setState({ message: null, isVisible: false });
});

describe('StarterBlockSetSnackbar', () => {
  it('넣은 세트가 없으면 아무것도 그리지 않는다', () => {
    const { container } = render(<StarterBlockSetSnackbar />);

    expect(container).toBeEmptyDOMElement();
  });

  it('세트를 넣은 직후 몇 개를 넣었는지 알려 준다', () => {
    applyStarterBlockSet(weddingSet);
    render(<StarterBlockSetSnackbar />);

    expect(
      screen.getByText('결혼식 기본 구성 6개 블록을 넣었어요.')
    ).toBeInTheDocument();
  });

  it('실행 취소를 누르면 넣었던 블록이 모두 사라진다', async () => {
    applyStarterBlockSet(weddingSet);
    render(<StarterBlockSetSnackbar />);

    await userEvent.click(screen.getByRole('button', { name: '실행 취소' }));

    expect(useEditorStore.getState().block).toEqual([]);
    expect(useStarterBlockSetStore.getState().lastInsertion).toBeNull();
    expect(useToastStore.getState().message).toBe('6개 블록을 되돌렸어요.');
  });

  it('안내 닫기를 누르면 블록은 그대로 두고 안내만 닫는다', async () => {
    applyStarterBlockSet(weddingSet);
    render(<StarterBlockSetSnackbar />);

    await userEvent.click(screen.getByRole('button', { name: '안내 닫기' }));

    expect(useEditorStore.getState().block).toHaveLength(6);
    expect(useStarterBlockSetStore.getState().lastInsertion).toBeNull();
  });

  it('일정 시간이 지나면 안내가 저절로 사라진다', () => {
    jest.useFakeTimers();
    applyStarterBlockSet(weddingSet);
    render(<StarterBlockSetSnackbar />);

    act(() => {
      jest.advanceTimersByTime(STARTER_BLOCK_SET_NOTICE_MS);
    });

    expect(useStarterBlockSetStore.getState().lastInsertion).toBeNull();
  });

  it('다른 초대장으로 이동해 스낵바가 내려가면 새 캔버스에서 이전 안내가 다시 뜨지 않는다', () => {
    applyStarterBlockSet(weddingSet);
    const { unmount } = render(<StarterBlockSetSnackbar />);

    expect(
      screen.getByText('결혼식 기본 구성 6개 블록을 넣었어요.')
    ).toBeInTheDocument();

    unmount();
    expect(useStarterBlockSetStore.getState().lastInsertion).toBeNull();

    render(<StarterBlockSetSnackbar />);
    expect(
      screen.queryByText('결혼식 기본 구성 6개 블록을 넣었어요.')
    ).not.toBeInTheDocument();
  });

  it('편집기 상태가 초기화되면 떠 있던 실행 취소 안내도 바로 지워진다', () => {
    applyStarterBlockSet(weddingSet);
    render(<StarterBlockSetSnackbar />);

    expect(
      screen.getByText('결혼식 기본 구성 6개 블록을 넣었어요.')
    ).toBeInTheDocument();

    act(() => {
      useEditorStore.getState().reset();
    });

    expect(
      screen.queryByText('결혼식 기본 구성 6개 블록을 넣었어요.')
    ).not.toBeInTheDocument();
    expect(useStarterBlockSetStore.getState().lastInsertion).toBeNull();
  });
});
