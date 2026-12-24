import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import ComponentsPopup from './ComponentsPopup';

jest.mock('@floating-ui/dom', () => ({
  autoUpdate: () => () => {},
}));

jest.mock('@/widgets/editor/preview/hooks/useInvitationTemplate', () => ({
  useInvitationTemplate: () => ({
    applyTemplate: jest.fn(),
    isApplying: false,
  }),
}));

jest.mock('@/shared/data/invitationTemplates', () => ({
  getInvitationTemplates: () => [{ id: 'template-1' }],
}));

jest.mock('./InvitationTemplatePicker', () => ({
  __esModule: true,
  default: () => null,
}));

describe('ComponentsPopup 닫기', () => {
  const createAnchorRef = () => {
    const button = document.createElement('button');
    document.body.appendChild(button);
    return { current: button };
  };

  it('헤더의 닫기 버튼으로 패널을 한 번 닫는다', () => {
    const onPopClose = jest.fn();

    render(
      <ComponentsPopup anchorRef={createAnchorRef()} onPopClose={onPopClose} />
    );

    const closeButton = screen.getByRole('button', { name: '페이지 추가 닫기' });
    expect(closeButton).toBeInTheDocument();
    expect(screen.getByPlaceholderText('페이지 검색')).toHaveFocus();
    fireEvent.click(closeButton);

    expect(onPopClose).toHaveBeenCalledTimes(1);
  });

  it('Escape로 한 번 닫는다', () => {
    const onPopClose = jest.fn();

    render(
      <ComponentsPopup anchorRef={createAnchorRef()} onPopClose={onPopClose} />
    );

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onPopClose).toHaveBeenCalledTimes(1);
  });

  it('대화상자 바깥을 누르면 한 번 닫힌다', () => {
    const onPopClose = jest.fn();
    render(
      <ComponentsPopup anchorRef={createAnchorRef()} onPopClose={onPopClose} />
    );
    const backdrop = screen.getByRole('dialog', { name: '페이지 추가' })
      .previousElementSibling as HTMLElement;
    fireEvent(
      backdrop,
      new MouseEvent('pointerdown', { bubbles: true, button: 0 })
    );
    fireEvent(
      backdrop,
      new MouseEvent('pointerup', { bubbles: true, button: 0 })
    );
    fireEvent.click(backdrop);
    expect(onPopClose).toHaveBeenCalledTimes(1);
  });

  it('패널은 블록 추가 대화상자로 읽힌다', () => {
    render(
      <ComponentsPopup anchorRef={createAnchorRef()} onPopClose={jest.fn()} />
    );

    expect(
      screen.getByRole('dialog', { name: '페이지 추가' })
    ).toBeInTheDocument();
  });

  it('템플릿을 고를 때만 배경을 흐리고 블록 추가 메뉴에서는 초대장을 그대로 보여 준다', () => {
    render(
      <ComponentsPopup anchorRef={createAnchorRef()} onPopClose={jest.fn()} />
    );
    const overlay = screen.getByRole('dialog', { name: '페이지 추가' })
      .parentElement as HTMLElement;
    expect(overlay).not.toHaveClass('backdrop-blur-sm');

    fireEvent.click(
      screen.getByRole('button', { name: '결혼식 템플릿 선택 열기' })
    );

    expect(overlay).toHaveClass('bg-black/40', 'backdrop-blur-sm');
  });

  it('전체와 개별 분류를 전환하고 검색은 전체 분류에서 수행한다', () => {
    const { rerender } = render(
      <ComponentsPopup anchorRef={createAnchorRef()} onPopClose={jest.fn()} />
    );
    expect(screen.getByRole('button', { name: '전체' })).toHaveAttribute(
      'aria-current',
      'location'
    );
    expect(screen.getByRole('heading', { name: '결혼식' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '세미나' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '세미나' }));
    expect(screen.getByRole('button', { name: '세미나' })).toHaveAttribute(
      'aria-current',
      'location'
    );
    expect(screen.getByRole('heading', { name: '세미나' })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: '결혼식' })
    ).not.toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('페이지 검색'), {
      target: { value: '결혼식' },
    });
    expect(screen.getByRole('button', { name: '전체' })).toHaveAttribute(
      'aria-current',
      'location'
    );
    expect(screen.getByRole('heading', { name: '결혼식' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '세미나' }));
    expect(screen.getByPlaceholderText('페이지 검색')).toHaveValue('');
    expect(
      screen.queryByRole('heading', { name: '결혼식' })
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '전체' }));
    expect(screen.getByRole('heading', { name: '결혼식' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '세미나' }));
    const anchorRef = createAnchorRef();
    rerender(
      <ComponentsPopup
        open={false}
        anchorRef={anchorRef}
        onPopClose={jest.fn()}
      />
    );
    rerender(
      <ComponentsPopup open anchorRef={anchorRef} onPopClose={jest.fn()} />
    );
    expect(screen.getByRole('button', { name: '전체' })).toHaveAttribute(
      'aria-current',
      'location'
    );
  });
});
