import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getStarterBlockSet } from '@/shared/data/starterBlockSets';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useStarterBlockSetStore } from '@/shared/store/useStarterBlockSetStore';
import { useToastStore } from '@/shared/store/useToastStore';

import StarterBlockSetPicker from './StarterBlockSetPicker';

const seminarSet = getStarterBlockSet('seminar-basic')!;

beforeEach(() => {
  useEditorStore.setState({ block: [], selectedId: null, isEdit: false });
  useStarterBlockSetStore.setState({ lastInsertion: null });
  useToastStore.setState({ message: null, isVisible: false });
});

describe('StarterBlockSetPicker', () => {
  it('스타터 세트 안내와 유형별 버튼을 보여 준다', () => {
    render(<StarterBlockSetPicker />);

    expect(
      screen.getByRole('heading', { name: '기본 구성으로 한 번에 시작하기' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '결혼식 기본 구성 넣기' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '전시·팝업 기본 구성 넣기' })
    ).toBeInTheDocument();
  });

  it('지금 편집 중인 유형의 세트를 맨 앞에 둔다', () => {
    render(<StarterBlockSetPicker currentType="seminar" />);

    const buttons = screen.getAllByRole('button');

    expect(buttons[0]).toHaveAccessibleName('세미나·모임 기본 구성 넣기');
  });

  it('카테고리 옵션에서 기본 구성과 전체 추가를 고를 수 있다', async () => {
    const onAddAll = jest.fn();
    render(
      <StarterBlockSetPicker
        variant="compact"
        set={seminarSet}
        onAddAll={onAddAll}
      />
    );

    const options = screen.getByRole('button', {
      name: '세미나·모임 블록 추가 옵션',
    });
    expect(options).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.queryByRole('button', { name: '세미나·모임 기본 구성 추가' })
    ).not.toBeInTheDocument();

    await userEvent.click(options);

    expect(options).toHaveAttribute('aria-expanded', 'true');
    const addBasic = screen.getByRole('button', {
      name: '세미나·모임 기본 구성 추가',
    });
    expect(
      screen.getByRole('button', { name: '세미나·모임 모두 추가하기' })
    ).toBeInTheDocument();

    await userEvent.click(addBasic);

    expect(options).toHaveAttribute('aria-expanded', 'false');
    expect(options).toHaveFocus();
    expect(
      useEditorStore.getState().block.map(block => block.component)
    ).toEqual([...seminarSet.components]);
  });

  it('전체 추가를 선택하면 옵션을 닫고 기존 동작을 호출한다', async () => {
    const onAddAll = jest.fn();
    render(
      <StarterBlockSetPicker
        variant="compact"
        set={seminarSet}
        onAddAll={onAddAll}
      />
    );

    const options = screen.getByRole('button', {
      name: '세미나·모임 블록 추가 옵션',
    });
    await userEvent.click(options);
    await userEvent.click(
      screen.getByRole('button', { name: '세미나·모임 모두 추가하기' })
    );

    expect(options).toHaveAttribute('aria-expanded', 'false');
    expect(options).toHaveFocus();
    expect(onAddAll).toHaveBeenCalledTimes(1);
  });

  it('세트를 누르면 블록이 캔버스에 들어가고 결과를 알려 준다', async () => {
    const onApplied = jest.fn();
    render(<StarterBlockSetPicker onApplied={onApplied} />);

    await userEvent.click(
      screen.getByRole('button', { name: '세미나·모임 기본 구성 넣기' })
    );

    expect(
      useEditorStore.getState().block.map(block => block.component)
    ).toEqual([...seminarSet.components]);
    expect(useToastStore.getState().message).toBe(
      '세미나·모임 기본 구성 6개 블록을 넣었어요.'
    );
    expect(onApplied).toHaveBeenCalledTimes(1);
  });

  it('이미 있는 블록은 건너뛴다고 알려 준다', async () => {
    useEditorStore.getState().addBlock('seminar', 'greeting', 'first-block');
    render(<StarterBlockSetPicker />);

    await userEvent.click(
      screen.getByRole('button', { name: '세미나·모임 기본 구성 넣기' })
    );

    expect(useToastStore.getState().message).toBe(
      '이미 있던 1개는 그대로 두고, 5개 블록을 넣었어요.'
    );
    expect(useToastStore.getState().variant).toBe('success');
  });

  it('세트가 이미 다 들어 있으면 중복으로 넣지 않고 안내만 한다', async () => {
    render(<StarterBlockSetPicker />);
    const button = screen.getByRole('button', {
      name: '세미나·모임 기본 구성 넣기',
    });

    await userEvent.click(button);
    const blockCount = useEditorStore.getState().block.length;
    await userEvent.click(button);

    expect(useEditorStore.getState().block).toHaveLength(blockCount);
    expect(useToastStore.getState().message).toBe(
      '이미 세미나·모임 기본 구성의 블록이 모두 들어 있어요.'
    );
    expect(useToastStore.getState().variant).toBe('info');
  });
});
