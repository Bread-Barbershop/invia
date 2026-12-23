import { fireEvent, render, screen, within } from '@testing-library/react';

import { getInvitationTemplates } from '@/shared/data/invitationTemplates';

import InvitationTemplatePicker from './InvitationTemplatePicker';

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});

describe('InvitationTemplatePicker', () => {
  const templates = getInvitationTemplates('wedding');

  it.each([
    ['firstBirthday', '첫돌 우체국', 'showcase-31'],
    ['birthday', '별 아래 생일 캠프', 'showcase-36'],
    ['seminar', '커피 감각 연구소', 'showcase-40'],
    ['bridalShower', '시티 호텔 파자마 파티', 'showcase-46'],
    ['homeParty', '와인과 재즈의 밤', 'showcase-53'],
    ['yearEnd', '한 해의 마지막 병', 'showcase-60'],
    ['exhibition', '손의 시간, 도자', 'showcase-56'],
  ] as const)('%s 탭에서 템플릿을 선택할 수 있다', (type, name, id) => {
    const onSelect = jest.fn();
    render(
      <InvitationTemplatePicker
        type={type}
        selectedId={null}
        isApplying={false}
        onSelect={onSelect}
        onTypeChange={jest.fn()}
        onBack={jest.fn()}
        onClose={jest.fn()}
        onApply={jest.fn()}
      />
    );
    expect(
      screen.getAllByRole('button', { name: /템플릿 선택$/ })
    ).toHaveLength(getInvitationTemplates(type).length);
    fireEvent.click(
      screen.getByRole('button', { name: `${name} 템플릿 선택` })
    );
    expect(onSelect).toHaveBeenCalledWith(id);
  });

  it('포스터와 설명을 보여주고 카드 선택 상태를 접근성 속성으로 표시한다', () => {
    const onSelect = jest.fn();

    render(
      <InvitationTemplatePicker
        type="wedding"
        selectedId={templates[0].id}
        isApplying={false}
        onSelect={onSelect}
        onTypeChange={jest.fn()}
        onBack={jest.fn()}
        onClose={jest.fn()}
        onApply={jest.fn()}
      />
    );

    const selectedCard = screen.getByRole('button', {
      name: `${templates[0].name} 템플릿 선택`,
    });
    expect(selectedCard).toHaveAttribute('data-template-id', templates[0].id);
    expect(selectedCard).toHaveAttribute('aria-pressed', 'true');
    const poster = screen.getByRole('img', {
      name: `${templates[0].name} 포스터 미리보기`,
    });
    expect(poster).toBeInTheDocument();
    expect(poster).toHaveAttribute('draggable', 'false');
    expect(screen.getByText('포함 페이지')).toBeInTheDocument();
    expect(screen.getByText('색상 팔레트')).toBeInTheDocument();
    expect(screen.getByText('포스터 글꼴')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: `${templates[1].name} 템플릿 선택`,
      })
    );

    expect(onSelect).toHaveBeenCalledWith(templates[1].id);
  });

  it('큰 글씨 필터 없이 분류의 모든 템플릿을 보여 준다', () => {
    render(
      <InvitationTemplatePicker
        type="wedding"
        selectedId={null}
        isApplying={false}
        onSelect={jest.fn()}
        onTypeChange={jest.fn()}
        onBack={jest.fn()}
        onClose={jest.fn()}
        onApply={jest.fn()}
      />
    );
    expect(
      screen.getAllByRole('button', { name: /템플릿 선택$/ })
    ).toHaveLength(templates.length);
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(screen.queryByText(/큰 글씨/)).not.toBeInTheDocument();
  });

  it('분류를 바꾸면 새 분류 템플릿과 선택 상태를 보여 준다', () => {
    const props = {
      selectedId: null,
      isApplying: false,
      onSelect: jest.fn(),
      onTypeChange: jest.fn(),
      onBack: jest.fn(),
      onClose: jest.fn(),
      onApply: jest.fn(),
    };
    const { rerender } = render(
      <InvitationTemplatePicker {...props} type="birthday" />
    );
    const categories = within(
      screen.getByRole('navigation', { name: '초대장 종류' })
    );
    fireEvent.click(categories.getByRole('button', { name: '송년·신년' }));
    expect(props.onTypeChange).toHaveBeenCalledWith('yearEnd');

    rerender(<InvitationTemplatePicker {...props} type="yearEnd" />);
    expect(categories.getByRole('button', { pressed: true })).toHaveTextContent(
      '송년·신년'
    );
    expect(
      screen.getAllByRole('button', { name: /템플릿 선택$/ })
    ).toHaveLength(getInvitationTemplates('yearEnd').length);
  });

  it('카드를 열고 다른 디자인을 미리 본 후 닫아도 적용하지 않는다', () => {
    const props = {
      type: 'wedding' as const,
      isApplying: false,
      onSelect: jest.fn(),
      onTypeChange: jest.fn(),
      onBack: jest.fn(),
      onClose: jest.fn(),
      onApply: jest.fn(),
    };
    const { rerender } = render(
      <InvitationTemplatePicker {...props} selectedId={templates[0].id} />
    );
    fireEvent.click(
      screen.getByRole('button', { name: templates[1].name + ' 템플릿 선택' })
    );
    expect(props.onSelect).toHaveBeenCalledWith(templates[1].id);
    rerender(
      <InvitationTemplatePicker {...props} selectedId={templates[1].id} />
    );
    expect(
      screen.getByTitle(templates[1].name + ' 초대장 내용')
    ).toHaveAttribute('src', '/showcase/' + templates[1].id);
    fireEvent.click(screen.getByRole('button', { name: '다음 템플릿' }));
    expect(props.onSelect).toHaveBeenLastCalledWith(templates[2].id);
    fireEvent.click(screen.getByRole('button', { name: '미리보기 닫기' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(props.onClose).not.toHaveBeenCalled();
    expect(props.onApply).not.toHaveBeenCalled();
  });

  it('분류 이동과 돌아가기, 적용 동작을 별도 버튼으로 제공한다', () => {
    const onTypeChange = jest.fn();
    const onBack = jest.fn();
    const onClose = jest.fn();
    const onApply = jest.fn();

    render(
      <InvitationTemplatePicker
        type="wedding"
        selectedId={templates[0].id}
        isApplying={false}
        onSelect={jest.fn()}
        onTypeChange={onTypeChange}
        onBack={onBack}
        onClose={onClose}
        onApply={onApply}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: '돌잔치' }));
    fireEvent.click(
      screen.getByRole('button', { name: '블록 추가로 돌아가기' })
    );
    fireEvent.click(screen.getByRole('button', { name: '템플릿 선택 닫기' }));
    fireEvent.click(
      screen.getByRole('button', { name: '선택한 템플릿 미리보기' })
    );
    expect(onApply).not.toHaveBeenCalled();
    expect(
      screen.getByTitle(templates[0].name + ' 초대장 내용')
    ).toHaveAttribute('src', '/showcase/' + templates[0].id);
    fireEvent.click(screen.getByRole('button', { name: '이 템플릿 선택' }));

    expect(onTypeChange).toHaveBeenCalledWith('firstBirthday');
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledTimes(1);
  });
});
