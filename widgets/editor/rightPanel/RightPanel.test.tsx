import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import RightPanel from './RightPanel';
import { useComponentType } from './hooks/useComponentType';

jest.mock('@/shared/store/editorStore/useEditorStore');
jest.mock('./hooks/useComponentType');

const mockTypePanelState = { shouldThrow: false };

jest.mock('./components/TypePanel', () => ({
  __esModule: true,
  default: () => {
    if (mockTypePanelState.shouldThrow) {
      throw new Error('type panel chunk failed');
    }
    return <div data-testid="type-panel">TypePanel</div>;
  },
}));
jest.mock('./components/PosterPanel', () => ({
  __esModule: true,
  PosterPanel: () => <div data-testid="poster-panel">PosterPanel</div>,
}));

const STABLE_TYPE_ARRAY = ['type1'];
const STABLE_EMPTY_ARRAY: string[] = [];

describe('RightPanel 컴포넌트 테스트', () => {
  const mockUseEditorStore = useEditorStore as jest.MockedFunction<
    typeof useEditorStore
  >;
  const mockUseComponentType = useComponentType as jest.MockedFunction<
    typeof useComponentType
  >;

  beforeEach(() => {
    jest.clearAllMocks();
    mockTypePanelState.shouldThrow = false;
  });

  it('포스터 선택 시 포스터·타입 탭 없이 표지 선택 패널만 보여준다', async () => {
    mockUseEditorStore.mockReturnValue({
      block: [],
      selectedId: 'mainPoster',
    });
    mockUseComponentType.mockReturnValue({
      typeArray: STABLE_EMPTY_ARRAY,
    });

    const { container } = render(<RightPanel />);

    expect(container.firstChild).toHaveClass('visible');
    expect(container.firstChild).not.toHaveAttribute('aria-hidden');
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByRole('tab', { name: '포스터' })).toBeNull();
    expect(screen.queryByRole('tab', { name: '타입' })).toBeNull();
    expect(await screen.findByTestId('poster-panel')).toBeInTheDocument();
    expect(screen.queryByTestId('type-panel')).toBeNull();
  });

  it.each(['gallery', 'calendar'])(
    '%s 블록 선택 시 포스터·타입 탭 없이 타입 선택 패널만 보여준다',
    async component => {
      mockUseEditorStore.mockReturnValue({
        block: [{ id: 'component-1', component }],
        selectedId: 'component-1',
      } as unknown as ReturnType<typeof useEditorStore>);
      mockUseComponentType.mockReturnValue({
        typeArray: STABLE_TYPE_ARRAY,
      });

      const { container } = render(<RightPanel />);

      expect(container.firstChild).toHaveClass('visible');
      expect(container.firstChild).not.toHaveAttribute('aria-hidden');
      expect(screen.queryByRole('tablist')).toBeNull();
      expect(screen.queryByRole('tab', { name: '포스터' })).toBeNull();
      expect(screen.queryByRole('tab', { name: '타입' })).toBeNull();
      expect(await screen.findByTestId('type-panel')).toBeInTheDocument();
      expect(screen.queryByTestId('poster-panel')).toBeNull();
    }
  );

  it('타입이 없는 일반 블록 선택 시 우측 패널을 숨긴다', () => {
    mockUseEditorStore.mockReturnValue({
      block: [{ id: 'component-1', component: 'greeting' }],
      selectedId: 'component-1',
    } as unknown as ReturnType<typeof useEditorStore>);
    mockUseComponentType.mockReturnValue({
      typeArray: STABLE_EMPTY_ARRAY,
    });

    const { container } = render(<RightPanel />);

    expect(container.firstChild).toHaveClass('invisible');
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByTestId('poster-panel')).toBeNull();
    expect(screen.queryByTestId('type-panel')).toBeNull();
  });

  it('선택 대상이 변경되면 패널 내용이 대상에 맞게 전환된다', async () => {
    mockUseEditorStore.mockReturnValue({
      block: [{ id: 'comp-1', component: 'gallery' }],
      selectedId: 'comp-1',
    } as unknown as ReturnType<typeof useEditorStore>);
    mockUseComponentType.mockReturnValue({ typeArray: STABLE_TYPE_ARRAY });

    const { rerender } = render(<RightPanel />);
    expect(await screen.findByTestId('type-panel')).toBeInTheDocument();

    mockUseEditorStore.mockReturnValue({
      block: [{ id: 'comp-1', component: 'gallery' }],
      selectedId: 'mainPoster',
    } as unknown as ReturnType<typeof useEditorStore>);
    mockUseComponentType.mockReturnValue({ typeArray: STABLE_EMPTY_ARRAY });

    rerender(<RightPanel />);

    await waitFor(() => {
      expect(screen.getByTestId('poster-panel')).toBeInTheDocument();
    });
    expect(screen.queryByTestId('type-panel')).toBeNull();
  });

  it('타입 패널이 실패해도 패널 틀은 유지되고 다시 시도할 수 있다', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    mockTypePanelState.shouldThrow = true;
    mockUseEditorStore.mockReturnValue({
      block: [{ id: 'comp-1', component: 'gallery' }],
      selectedId: 'comp-1',
    } as unknown as ReturnType<typeof useEditorStore>);
    mockUseComponentType.mockReturnValue({ typeArray: STABLE_TYPE_ARRAY });

    try {
      render(<RightPanel />);

      expect(await screen.findByRole('alert')).toHaveTextContent(
        '설정 패널을 불러오지 못했어요.'
      );

      mockTypePanelState.shouldThrow = false;
      fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

      expect(await screen.findByTestId('type-panel')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });
});
