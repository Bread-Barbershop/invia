import { fireEvent, render, screen } from '@testing-library/react';

import PhonePreviewPopup from './PhonePreviewPopup';

jest.mock('framer-motion', () => {
  const React = require('react');
  const strip = ({ initial, animate, exit, transition, ...props }: any) =>
    props;
  return {
    AnimatePresence: ({ children }: any) => <>{children}</>,
    motion: {
      dialog: React.forwardRef((props: any, ref: any) =>
        React.createElement('dialog', { ...strip(props), ref })
      ),
      section: (props: any) =>
        React.createElement('section', strip(props)),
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
  HTMLDialogElement.prototype.showModal = jest.fn(function (
    this: HTMLDialogElement
  ) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = jest.fn(function (
    this: HTMLDialogElement
  ) {
    this.open = false;
  });
});

describe('연락처 모달', () => {
  it('닫기 버튼으로 닫으면 포커스가 연락처 버튼으로 돌아온다', () => {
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

    const close = screen.getByRole('button', { name: '연락처 닫기' });
    expect(close.className).toContain('size-11');
    // 큰 글씨에서 폰트만 커져도 줄이 겹치지 않도록 고정 line-height를 쓰지 않는다.
    expect(screen.getByText('아주 긴 명칭의 연락처').className).toContain(
      'leading-[1.4]'
    );
    expect(screen.getByText('010-1234-5678').className).toContain(
      'leading-[1.4]'
    );

    fireEvent.click(close);
    expect(
      screen.queryByRole('button', { name: '연락처 닫기' })
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
