import { fireEvent, render, screen } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import Edit from './Edit';

const mockEditState = { shouldThrow: true };

jest.mock('@/shared/data/registry/editComponents', () => ({
  BlockEditLoading: () => null,
  blockEditComponents: {
    greeting: () => {
      if (mockEditState.shouldThrow) {
        throw new Error('block editor chunk failed');
      }
      return <div>인사말 편집</div>;
    },
  },
}));

jest.mock('@/shared/data/registry/blockAvailability', () => ({
  isBlockEnabled: () => true,
}));

jest.mock('./SectionStyleControls', () => ({
  SectionStyleControls: () => null,
}));

describe('Edit 블록 편집 도구 오류 격리', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockEditState.shouldThrow = true;
    useEditorStore.getState().reset();
    useEditorStore.setState({
      block: [
        {
          id: 'greeting-1',
          type: 'wedding',
          component: 'greeting',
          props: {} as never,
        },
      ],
      selectedId: 'greeting-1',
    });
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('블록 편집 도구가 실패해도 다시 시도로 복구할 수 있다', () => {
    render(<Edit />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      '편집 도구를 불러오지 못했어요.'
    );
    expect(useEditorStore.getState().selectedId).toBe('greeting-1');

    mockEditState.shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(screen.getByText('인사말 편집')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
