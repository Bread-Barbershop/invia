import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ComponentPropsWithoutRef, PropsWithChildren } from 'react';

import PhonePreviewPopup from './PhonePreviewPopup';

jest.mock('framer-motion', () => {
  const reactRuntime = jest.requireActual<typeof import('react')>('react');
  const animationProps = new Set(['initial', 'animate', 'exit', 'transition']);
  type MotionProps = {
    initial?: unknown;
    animate?: unknown;
    exit?: unknown;
    transition?: unknown;
  };
  const strip = <T extends MotionProps>(props: T) =>
    Object.fromEntries(
      Object.entries(props).filter(([key]) => !animationProps.has(key))
    ) as Omit<T, keyof MotionProps>;

  function MockMotionSection(
    props: ComponentPropsWithoutRef<'section'> & MotionProps
  ) {
    return reactRuntime.createElement('section', strip(props));
  }

  return {
    AnimatePresence: ({ children }: PropsWithChildren) =>
      reactRuntime.createElement(reactRuntime.Fragment, null, children),
    motion: {
      dialog: reactRuntime.forwardRef<
        HTMLDialogElement,
        ComponentPropsWithoutRef<'dialog'> & MotionProps
      >(function MockMotionDialog(props, ref) {
        return reactRuntime.createElement('dialog', {
          ...strip(props),
          ref,
        });
      }),
      section: MockMotionSection,
    },
  };
});
jest.mock('@/shared/assets/icons/message.svg', () => () => null);
jest.mock('@/shared/assets/icons/phone.svg', () => () => null);
jest.mock('@/shared/assets/icons/phoneIcon.svg', () => () => null);
jest.mock('@/shared/hooks/useBackdropDismiss', () => ({
  useBackdropDismiss: () => ({}),
}));
jest.mock('@/shared/hooks/useBodyFontInfo', () => ({
  useBodyFontInfo: () => ({ fontFamily: undefined, color: undefined }),
}));
jest.mock('@/shared/hooks/useTitleFontInfo', () => ({
  useTitleFontInfo: () => ({ mainStyle: { color: undefined } }),
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.tabIndex = -1;
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

describe('연락처 모달', () => {
  it('상단 헤더 없이 그룹부터 표시하고 닫으면 포커스가 연락처 버튼으로 돌아온다', () => {
    render(
      <PhonePreviewPopup
        groups={[
          {
            id: 'g1',
            name: '신랑측',
            contacts: [
              { id: 'c1', label: '아주 긴 명칭의 연락처', number: '01012345678' },
            ],
          },
        ]}
      />
    );
    const trigger = screen.getByRole('button', { name: '연락처' });
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog', { name: '연락처' });
    const close = screen.getByRole('button', { name: '연락처 닫기' });
    expect(dialog).toHaveFocus();
    expect(close).toHaveClass('sr-only', 'focus-visible:not-sr-only');
    expect(close).toHaveTextContent('닫기');
    expect(close.querySelector('svg')).not.toBeInTheDocument();
    expect(dialog.querySelector('section')?.firstElementChild).toBe(close);
    expect(within(dialog).queryByText('연락처', { exact: true })).not.toBeInTheDocument();
    expect(screen.getByText('신랑측').className).toContain('break-keep');
    expect(close.closest('section')).toHaveClass(
      'max-h-[calc(100dvh-32px)]',
      'overflow-hidden'
    );
    expect(close.closest('section')?.querySelector('ul')).toHaveClass(
      'min-h-0',
      'overflow-y-auto'
    );
    // 큰 글씨에서 폰트만 커져도 줄이 겹치지 않도록 고정 line-height를 쓰지 않는다.
    for (const text of ['아주 긴 명칭의 연락처', '010-1234-5678']) {
      expect(screen.getByText(text).className).toContain('leading-[1.4]');
      expect(screen.getByText(text).className).not.toContain('truncate');
      expect(screen.getByText(text).className).toContain(
        '[overflow-wrap:anywhere]'
      );
    }

    fireEvent.click(close);
    expect(
      screen.queryByRole('button', { name: '연락처 닫기' })
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
