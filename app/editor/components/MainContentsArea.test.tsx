import { act, fireEvent, render, screen } from '@testing-library/react';

import { EditorBgmPlayerProvider } from '@/components/organisms/bgm/context/EditorBgmPlayerContext';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { FabricProvider } from '@/widgets/mainPoster/context/FabricContext';

import MainContentsArea from './MainContentsArea';

import type { ReactNode } from 'react';

const mockPanelState = {
  failLeft: false,
  failRight: false,
  failMenu: false,
};

const mockInitEditStore = jest.fn().mockResolvedValue(undefined);
const mockInitBgmStore = jest.fn();
const mockInitBulkData = jest.fn();

jest.mock('@/app/editor/[id]/hooks/useInitData', () => ({
  useInitData: () => ({
    initEditStore: mockInitEditStore,
    initBgmStore: mockInitBgmStore,
    initBulkData: mockInitBulkData,
  }),
}));

jest.mock('@/shared/hooks/usePreventBack', () => ({
  usePreventBack: jest.fn(),
}));

jest.mock('@/app/editor/hooks/useEditorDirtyTracker', () => ({
  useEditorDirtyTracker: jest.fn(),
}));

jest.mock('@/shared/store/useEditorCalloutStore', () => ({
  useEditorCalloutStore: (selector: CallableFunction) =>
    selector({
      showEntryCalloutsFor: jest.fn(),
      hideAllCallouts: jest.fn(),
    }),
}));

jest.mock('@/components/organisms/bgm/context/EditorBgmPlayerContext', () => ({
  EditorBgmPlayerProvider: ({ children }: { children: ReactNode }) => (
    <>{children}</>
  ),
}));

jest.mock('@/widgets/mainPoster/context/FabricContext', () => ({
  FabricProvider: ({ children }: { children: ReactNode }) => (
    <div data-testid="fabric-provider">{children}</div>
  ),
}));

jest.mock('@/widgets/editor/leftPanel/LeftPanel', () => ({
  __esModule: true,
  default: () => {
    if (mockPanelState.failLeft) throw new Error('left panel chunk failed');
    return <div data-testid="left-panel">왼쪽 편집 패널</div>;
  },
}));

jest.mock('@/widgets/editor/menuPanel/OrderPanel', () => ({
  __esModule: true,
  default: () => {
    if (mockPanelState.failMenu) throw new Error('menu panel chunk failed');
    return <div data-testid="menu-panel">저장·공유 메뉴</div>;
  },
}));

jest.mock('@/widgets/editor/preview/Preview', () => ({
  __esModule: true,
  default: () => <div data-testid="preview">미리보기</div>,
}));

jest.mock('@/widgets/editor/rightPanel/RightPanel', () => ({
  __esModule: true,
  default: () => {
    if (mockPanelState.failRight) throw new Error('right panel chunk failed');
    return <div data-testid="right-panel">우측 설정 패널</div>;
  },
}));

function renderEditor() {
  return render(
    <FabricProvider initialData={JSON.stringify({ objects: [] })}>
      <EditorBgmPlayerProvider>
        <MainContentsArea savedData={null} draftKey="editor-create" />
      </EditorBgmPlayerProvider>
    </FabricProvider>
  );
}

describe('MainContentsArea 편집 패널 오류 격리', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    mockPanelState.failLeft = false;
    mockPanelState.failRight = false;
    mockPanelState.failMenu = false;
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    useEditorStore.getState().reset();
    useEditorStore.getState().addBlock('wedding', 'greeting', 'greeting-1', {});
    useEditorStore.getState().setIsDirty(true);
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('왼쪽 패널이 실패해도 스토어와 다른 패널은 유지되고 다시 시도할 수 있다', () => {
    mockPanelState.failLeft = true;

    renderEditor();

    expect(screen.getByRole('alert')).toHaveTextContent(
      '왼쪽 편집 패널을 불러오지 못했어요.'
    );
    expect(screen.getByTestId('right-panel')).toBeInTheDocument();
    expect(screen.getByTestId('menu-panel')).toBeInTheDocument();
    expect(screen.getByTestId('fabric-provider')).toBeInTheDocument();
    expect(useEditorStore.getState().isDirty).toBe(true);
    expect(useEditorStore.getState().block).toHaveLength(1);

    mockPanelState.failLeft = false;
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(screen.getByTestId('left-panel')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('우측 패널이 실패해도 왼쪽 패널과 저장 메뉴는 유지된다', () => {
    mockPanelState.failRight = true;

    renderEditor();

    expect(screen.getByRole('alert')).toHaveTextContent(
      '우측 설정 패널을 불러오지 못했어요.'
    );
    expect(screen.getByTestId('left-panel')).toBeInTheDocument();
    expect(screen.getByTestId('menu-panel')).toBeInTheDocument();
    expect(screen.getByTestId('fabric-provider')).toBeInTheDocument();
    expect(useEditorStore.getState().isDirty).toBe(true);
  });

  it('저장·공유 메뉴가 실패해도 편집기 스토어는 초기화되지 않는다', () => {
    mockPanelState.failMenu = true;

    renderEditor();

    expect(screen.getByRole('alert')).toHaveTextContent(
      '저장·공유 메뉴를 불러오지 못했어요.'
    );
    expect(screen.getByTestId('left-panel')).toBeInTheDocument();
    expect(screen.getByTestId('right-panel')).toBeInTheDocument();
    expect(screen.getByTestId('fabric-provider')).toBeInTheDocument();
    expect(useEditorStore.getState().isDirty).toBe(true);
    expect(useEditorStore.getState().block).toHaveLength(1);
  });
  it('템플릿·샘플·복원 초안은 스토어 초기화가 끝나기 전까지 편집기 패널과 저장 버튼을 마운트하지 않는다', async () => {
    let resolveInit: () => void = () => {};
    mockInitEditStore.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          resolveInit = resolve;
        })
    );
    mockInitBulkData.mockClear();
    mockInitBgmStore.mockClear();

    render(
      <FabricProvider initialData={JSON.stringify({ objects: [] })}>
        <EditorBgmPlayerProvider>
          <MainContentsArea
            savedData={{
              blocks: [],
              bulkData: {},
              mainPoster: JSON.stringify({ objects: [] }),
              bgm: { bgmInfo: {}, bgmFile: null },
            } as never}
            draftKey="template:showcase-18"
          />
        </EditorBgmPlayerProvider>
      </FabricProvider>
    );

    expect(
      screen.getByRole('progressbar', { name: '에디터를 준비하는 중' })
    ).toBeVisible();
    expect(screen.queryByTestId('left-panel')).not.toBeInTheDocument();
    expect(screen.queryByTestId('menu-panel')).not.toBeInTheDocument();
    expect(screen.queryByTestId('right-panel')).not.toBeInTheDocument();
    expect(mockInitBulkData).toHaveBeenCalledTimes(1);
    expect(mockInitBgmStore).not.toHaveBeenCalled();

    await act(async () => {
      resolveInit();
      await Promise.resolve();
    });

    expect(await screen.findByTestId('left-panel')).toBeInTheDocument();
    expect(screen.getByTestId('menu-panel')).toBeInTheDocument();
    expect(screen.getByTestId('right-panel')).toBeInTheDocument();
    expect(mockInitBgmStore).toHaveBeenCalledTimes(1);
  });
});

