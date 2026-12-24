import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';
import { useToastStore } from '@/shared/store/useToastStore';

import OrderPanel from './OrderPanel';

import type { EditorBlock } from '@/shared/types/block';

jest.mock('@/components/molecules/editor-callout', () => ({
  EditorCallout: () => null,
}));

jest.mock('@/widgets/editor/preview/components/ChipCarousel', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

jest.mock('./DeleteModal', () => ({
  __esModule: true,
  default: ({ onDelete }: { onDelete: () => void }) => (
    <button type="button" onClick={onDelete}>
      삭제 확인 모달
    </button>
  ),
}));

jest.mock('./SortableItems', () => ({
  __esModule: true,
  default: ({ id, onContextMenu }: any) => (
    <div>
      <button type="button" data-order-block-id={id} data-testid={`item-${id}`}>
        {id}
      </button>
      <button
        type="button"
        aria-label={`${id} 우클릭`}
        onClick={event => onContextMenu(event, id)}
      />
    </div>
  ),
}));

const addBlocks = (...blocks: [string, string][]) => {
  act(() => {
    const state = useEditorStore.getState();
    blocks.forEach(([component, id]) =>
      state.addBlock('wedding', component as EditorBlock['component'], id)
    );
  });
};

const announcement = () => screen.getByTestId('order-announcement');

describe('순서 패널 스크린리더 안내', () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    window.innerWidth = 1440;
    jest.useFakeTimers();
    act(() => useEditorStore.getState().reset());
    useEditorCalloutStore.getState().resetCallouts();
    useToastStore.setState({ message: null, isVisible: false });
    addBlocks(['greeting', 'greeting-1'], ['transportation', 'transportation-1']);
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    window.innerWidth = originalInnerWidth;
    act(() => useEditorStore.getState().reset());
  });

  it('안내 문구는 잠시 뒤 저절로 지워져 다음 조작 뒤에도 남지 않는다', () => {
    act(() => useEditorStore.getState().selectedBlock('transportation-1'));
    render(<OrderPanel />);

    fireEvent.keyDown(window, { key: 'ArrowUp', altKey: true });
    expect(announcement()).toHaveTextContent('교통 / 주차 위로 옮겼어요.');

    act(() => jest.advanceTimersByTime(6000));

    expect(announcement()).toHaveTextContent('');
  });

  it('Delete 키로 확인 창을 열고 블록을 지우면 삭제 안내를 남긴다', () => {
    act(() => useEditorStore.getState().selectedBlock('transportation-1'));
    render(<OrderPanel />);

    fireEvent.keyDown(window, { key: 'Delete' });
    expect(announcement()).toHaveTextContent('');
    fireEvent.click(screen.getByRole('button', { name: '삭제 확인 모달' }));

    expect(announcement()).toHaveTextContent('교통 / 주차 페이지를 삭제했어요.');

    act(() => jest.advanceTimersByTime(6000));
    expect(announcement()).toHaveTextContent('');
  });

  it('블록 관리 메뉴에서 지워도 삭제 안내를 남긴다', () => {
    render(<OrderPanel />);

    fireEvent.click(
      screen.getByRole('button', { name: 'transportation-1 우클릭' })
    );
    fireEvent.click(screen.getByRole('menuitem', { name: '삭제하기' }));
    fireEvent.click(screen.getByRole('button', { name: '삭제 확인 모달' }));

    expect(announcement()).toHaveTextContent('교통 / 주차 페이지를 삭제했어요.');
  });

  it('6초 안에 같은 종류의 블록을 연달아 삭제해도 라이브 영역이 새로 갱신된다', () => {
    addBlocks(['gallery', 'gallery-1'], ['gallery', 'gallery-2']);
    act(() => useEditorStore.getState().selectedBlock('gallery-1'));
    render(<OrderPanel />);

    fireEvent.keyDown(window, { key: 'Delete' });
    fireEvent.click(screen.getByRole('button', { name: '삭제 확인 모달' }));
    expect(announcement()).toHaveTextContent('갤러리 페이지를 삭제했어요.');
    const firstAnnouncementNode = announcement().firstChild;
    expect(firstAnnouncementNode).not.toBeNull();

    act(() => jest.advanceTimersByTime(3000));
    act(() => useEditorStore.getState().selectedBlock('gallery-2'));
    fireEvent.keyDown(window, { key: 'Delete' });
    fireEvent.click(screen.getByRole('button', { name: '삭제 확인 모달' }));

    expect(announcement()).toHaveTextContent('갤러리 페이지를 삭제했어요.');
    expect(announcement().firstChild).not.toBe(firstAnnouncementNode);

    act(() => jest.advanceTimersByTime(3000));
    expect(announcement()).toHaveTextContent('갤러리 페이지를 삭제했어요.');

    act(() => jest.advanceTimersByTime(3000));
    expect(announcement()).toHaveTextContent('');
  });
});
