import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import React from 'react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';
import { useToastStore } from '@/shared/store/useToastStore';

import OrderPanel from './OrderPanel';

import type { EditorBlock } from '@/shared/types/block';
import type { EmblaCarouselType, EmblaOptionsType } from 'embla-carousel';

let latestWatchDrag: EmblaOptionsType['watchDrag'];

jest.mock('@/components/molecules/editor-callout', () => ({
  EditorCallout: () => null,
}));

jest.mock('@/widgets/editor/preview/components/ChipCarousel', () => ({
  __esModule: true,
  default: ({
    children,
    options,
  }: {
    children: React.ReactNode;
    options?: EmblaOptionsType;
  }) => {
    latestWatchDrag = options?.watchDrag;
    return <div>{children}</div>;
  },
}));

jest.mock('./DeleteModal', () => ({
  __esModule: true,
  default: () => null,
}));

const addBlocks = (...blocks: [string, string][]) => {
  act(() => {
    const state = useEditorStore.getState();
    blocks.forEach(([component, id]) =>
      state.addBlock('wedding', component as EditorBlock['component'], id)
    );
  });
};

const getBlockIds = () =>
  useEditorStore.getState().block.map(block => block.id);

describe('순서 패널 그랩 버튼 드래그 통합 테스트', () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    window.innerWidth = 1440;
    latestWatchDrag = undefined;
    act(() => useEditorStore.getState().reset());
    useEditorCalloutStore.getState().resetCallouts();
    useToastStore.setState({ message: null, isVisible: false });
    addBlocks(['greeting', 'greeting-1'], ['gallery', 'gallery-1']);

    jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      // eslint-disable-next-line no-unused-vars -- TypeScript receiver type, not a runtime parameter.
      .mockImplementation(function (this: HTMLElement) {
        const nodes = Array.from(
          document.querySelectorAll('[data-order-block-id]')
        );
        const block = this.closest('[data-order-block-id]');
        const top = block ? nodes.indexOf(block) * 48 : 0;
        return {
          x: 0,
          y: top,
          top,
          left: 0,
          bottom: top + 40,
          right: 96,
          width: 96,
          height: 40,
          toJSON: () => ({}),
        };
      });
  });

  afterEach(async () => {
    jest.useRealTimers();
    // dnd-kit removes its document click suppression 50ms after a pointer drop.
    await new Promise(resolve => setTimeout(resolve, 60));
    jest.restoreAllMocks();
    window.innerWidth = originalInnerWidth;
    act(() => useEditorStore.getState().reset());
  });

  it('그랩 버튼을 누르고 바로 끌면 300ms를 기다리지 않고 순서가 바뀐다', async () => {
    render(<OrderPanel />);
    const handle = document.querySelector(
      '[data-order-drag-handle="greeting-1"]'
    )!;

    fireEvent.mouseDown(handle, { button: 0, clientX: 8, clientY: 20 });

    await waitFor(() =>
      expect(
        document.querySelector('[data-order-block-id="greeting-1"]')
      ).toHaveAttribute('aria-pressed', 'true')
    );

    fireEvent.mouseMove(document, { clientX: 8, clientY: 70 });
    fireEvent.mouseUp(document);

    await waitFor(() =>
      expect(getBlockIds()).toEqual(['gallery-1', 'greeting-1'])
    );
  });

  it('그랩 버튼 안쪽 아이콘을 누르고 바로 끌어도 순서가 바뀐다', async () => {
    render(<OrderPanel />);
    const icon = document.querySelector(
      '[data-order-drag-handle="greeting-1"] svg'
    )!;

    fireEvent.mouseDown(icon, { button: 0, clientX: 8, clientY: 20 });

    await waitFor(() =>
      expect(
        document.querySelector('[data-order-block-id="greeting-1"]')
      ).toHaveAttribute('aria-pressed', 'true')
    );

    fireEvent.mouseMove(document, { clientX: 8, clientY: 70 });
    fireEvent.mouseUp(document);

    await waitFor(() =>
      expect(getBlockIds()).toEqual(['gallery-1', 'greeting-1'])
    );
  });

  it('그랩 버튼이 아닌 본체를 바로 끌면 드래그가 시작되지 않는다', () => {
    render(<OrderPanel />);

    fireEvent.mouseDown(screen.getByText('인사말'), {
      button: 0,
      clientX: 48,
      clientY: 20,
    });
    fireEvent.mouseMove(document, { clientX: 48, clientY: 70 });

    expect(
      document.querySelector('[data-order-block-id="greeting-1"]')
    ).not.toHaveAttribute('aria-pressed', 'true');

    fireEvent.mouseUp(document);
    expect(getBlockIds()).toEqual(['greeting-1', 'gallery-1']);
  });

  it('본체는 300ms 이상 꾹 누른 뒤 끌어야 순서가 바뀐다', async () => {
    jest.useFakeTimers();
    render(<OrderPanel />);

    fireEvent.mouseDown(screen.getByText('인사말'), {
      button: 0,
      clientX: 48,
      clientY: 20,
    });
    expect(
      document.querySelector('[data-order-block-id="greeting-1"]')
    ).not.toHaveAttribute('aria-pressed', 'true');

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() =>
      expect(
        document.querySelector('[data-order-block-id="greeting-1"]')
      ).toHaveAttribute('aria-pressed', 'true')
    );

    fireEvent.mouseMove(document, { clientX: 48, clientY: 70 });
    fireEvent.mouseUp(document);

    expect(getBlockIds()).toEqual(['gallery-1', 'greeting-1']);

    act(() => {
      jest.advanceTimersByTime(60);
    });
  });

  it('그랩 버튼에서는 목록 캐러셀 드래그를 막고 Escape로 취소하면 다시 허용한다', async () => {
    render(<OrderPanel />);
    const handle = document.querySelector(
      '[data-order-drag-handle="greeting-1"]'
    )!;
    const itemLabel = screen.getByText('인사말');
    const mockEmblaApi = {} as EmblaCarouselType;

    expect(typeof latestWatchDrag).toBe('function');
    if (typeof latestWatchDrag === 'function') {
      expect(
        latestWatchDrag(mockEmblaApi, {
          target: handle,
        } as unknown as MouseEvent)
      ).toBe(false);
      expect(
        latestWatchDrag(mockEmblaApi, {
          target: itemLabel,
        } as unknown as MouseEvent)
      ).toBe(true);
    }

    fireEvent.mouseDown(handle, { button: 0, clientX: 8, clientY: 20 });

    await waitFor(() => expect(latestWatchDrag).toBe(false));

    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

    await waitFor(() => expect(typeof latestWatchDrag).toBe('function'));
    if (typeof latestWatchDrag === 'function') {
      expect(
        latestWatchDrag(mockEmblaApi, {
          target: itemLabel,
        } as unknown as MouseEvent)
      ).toBe(true);
    }
  });
});
