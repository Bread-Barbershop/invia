import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import Preview from './Preview';

jest.mock('@/widgets/mainPoster/components/MainPosterPreview', () => ({
  MainPosterPreview: () => null,
}));
jest.mock('@/components/organisms/bgm/components/EditorBgmOverlay', () => ({
  EditorBgmOverlay: () => null,
}));
jest.mock('@/shared/assets/icons/callout.svg', () => () => null);

const blockOrder = () =>
  Array.from(document.querySelectorAll('[data-preview-block-id]')).map(
    element => element.getAttribute('data-preview-block-id')
  );
const contents = () =>
  Array.from(
    document.querySelectorAll('[data-preview-block-id] .scroll-fade-in-item')
  );

describe('미리보기에서 블록을 끌어 옮길 때 등장 효과', () => {
  const originalObserver = window.IntersectionObserver;
  const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;

  beforeEach(() => {
    HTMLElement.prototype.scrollIntoView = jest.fn();
    // 모든 블록이 화면 안에 있는 상황
    window.IntersectionObserver = jest.fn().mockImplementation(callback => ({
      observe: (target: Element) =>
        callback([{ target, isIntersecting: true }]),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
    jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      // eslint-disable-next-line no-unused-vars -- TypeScript receiver type, not a runtime parameter.
      .mockImplementation(function (this: HTMLElement) {
        const block = this.closest('[data-preview-block-id]');
        const index = block
          ? blockOrder().indexOf(block.getAttribute('data-preview-block-id'))
          : 0;
        return new DOMRect(0, index * 120, 375, 100);
      });
    useEditorStore.getState().reset();
  });

  afterEach(async () => {
    // dnd-kit은 놓은 뒤 50ms 동안 문서의 클릭을 막는다.
    await new Promise(resolve => setTimeout(resolve, 60));
    window.IntersectionObserver = originalObserver;
    HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    jest.restoreAllMocks();
  });

  it('블록을 놓으면 순서만 바뀌고 이미 나온 블록은 다시 등장하지 않는다', async () => {
    const editor = useEditorStore.getState();
    editor.setScrollAnimation({
      ...editor.scrollAnimation,
      animationType: 'fade-up',
    });
    ['first', 'second', 'third'].forEach(id =>
      editor.addBlock('etc', 'mealMenu', id, { title: `${id} 메뉴` })
    );
    render(<Preview />);
    contents().forEach(content =>
      expect(content).toHaveStyle({ transitionDuration: '1200ms' })
    );

    fireEvent.mouseDown(screen.getByRole('heading', { name: 'first 메뉴' }), {
      button: 0,
      clientX: 100,
      clientY: 40,
    });
    fireEvent.mouseMove(document, { clientX: 100, clientY: 60 });
    await waitFor(() =>
      expect(contents()[0]).toHaveStyle({ transitionDuration: '0ms' })
    );
    fireEvent.mouseMove(document, { clientX: 100, clientY: 170 });
    await waitFor(() =>
      expect(
        document.querySelector('[data-preview-block-id="second"]')
      ).toHaveStyle({ transform: 'translate3d(0px, -120px, 0)' })
    );
    fireEvent.mouseUp(document);

    await waitFor(() =>
      expect(blockOrder()).toEqual(['second', 'first', 'third'])
    );
    await waitFor(() =>
      contents().forEach(content =>
        expect(content).not.toHaveClass('transition-none')
      )
    );
    contents().forEach(content => {
      expect(content).toHaveClass('opacity-100');
      expect(content).toHaveStyle({ transitionDuration: '0ms' });
    });
  });
});
