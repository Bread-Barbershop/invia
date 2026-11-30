import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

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

const createAnchorRef = () => {
  const button = document.createElement('button');
  document.body.appendChild(button);
  return { current: button };
};

describe('ComponentsPopup 스타터 세트', () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    window.innerWidth = 1440;
    useEditorStore.setState({ block: [], selectedId: null, isEdit: false });
  });

  afterEach(() => {
    window.innerWidth = originalInnerWidth;
  });

  it('블록 추가 패널 위쪽에 스타터 세트를 보여 준다', () => {
    render(
      <ComponentsPopup anchorRef={createAnchorRef()} onPopClose={jest.fn()} />
    );

    expect(
      screen.getByRole('heading', { name: '스타터 세트' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '결혼식 기본 구성 넣기' })
    ).toBeInTheDocument();
  });

  it('스타터 세트를 누르면 블록이 캔버스에 들어가고 패널이 닫힌다', async () => {
    const onPopClose = jest.fn();
    render(
      <ComponentsPopup anchorRef={createAnchorRef()} onPopClose={onPopClose} />
    );

    await userEvent.click(
      screen.getByRole('button', { name: '결혼식 기본 구성 넣기' })
    );

    expect(
      useEditorStore.getState().block.map(block => block.component)
    ).toEqual([
      'greeting',
      'coupleIntroduction',
      'calendar',
      'place',
      'gallery',
      'closingComment',
    ]);
    expect(onPopClose).toHaveBeenCalledTimes(1);
  });
});
