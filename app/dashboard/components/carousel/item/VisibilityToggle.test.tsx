import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import VisibilityToggle from './VisibilityToggle';

/**
 * 카드 공개 상태 컨트롤이 카드마다 달라 보이던 문제(QA 2026-12-13)의 회귀 방지.
 * 하객 그룹이 있든 없든 **같은 컨트롤(같은 마크업·같은 크기)** 을 쓰고,
 * 누르는 순간의 동작만 기존과 같다는 것을 확인한다.
 */
function chipOf(container: HTMLElement) {
  return container.querySelector<HTMLButtonElement>(
    '[data-visibility-control="chip"]'
  );
}

describe('카드 공개 상태 컨트롤 통일', () => {
  it('하객 그룹이 없는 카드도, 있는 카드도 같은 컨트롤을 쓴다', () => {
    const plain = render(
      <VisibilityToggle invitationTitle="봄 결혼식" isPublished />
    );
    const plainChip = chipOf(plain.container);
    expect(plainChip).not.toBeNull();
    const plainClassName = plainChip?.className;
    plain.unmount();

    const audience = render(
      <VisibilityToggle
        hasAudienceGroups
        audienceVisibility="partial"
        invitationTitle="봄 결혼식"
        isPublished
      />
    );
    const audienceChip = chipOf(audience.container);
    expect(audienceChip).not.toBeNull();

    // 같은 컨트롤: 같은 클래스(크기·모양)와 같은 표식, 상태 글자만 다르다.
    expect(audienceChip?.className).toBe(plainClassName);
    expect(audienceChip).toHaveTextContent('일부 공개');
    expect(plainChip).toHaveTextContent('공개');
  });

  it('하객 그룹이 없으면 누르는 즉시 공개 상태를 바꾼다', async () => {
    const onToggle = jest.fn();
    const user = userEvent.setup();
    render(
      <VisibilityToggle
        invitationTitle="봄 결혼식"
        isPublished={false}
        onToggle={onToggle}
      />
    );

    const chip = screen.getByRole('button', { name: '비공개' });
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    await user.click(chip);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('공개 카드를 비공개로 바꿀 때는 기존처럼 확인을 한 번 받는다', async () => {
    const onToggle = jest.fn();
    const user = userEvent.setup();
    render(
      <VisibilityToggle invitationTitle="봄 결혼식" isPublished onToggle={onToggle} />
    );

    await user.click(screen.getByRole('button', { name: '공개' }));
    expect(onToggle).not.toHaveBeenCalled();
    expect(await screen.findByText(/전체를 비공개로 전환할까요/)).toBeVisible();
    await user.click(screen.getByRole('button', { name: '전체 비공개로 전환' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('하객 그룹이 있으면 같은 컨트롤을 눌러 공개 범위 설정을 연다', async () => {
    const onToggle = jest.fn();
    const user = userEvent.setup();
    render(
      <VisibilityToggle
        hasAudienceGroups
        audienceVisibility="partial"
        invitationTitle="봄 결혼식"
        isPublished
        onToggle={onToggle}
      />
    );

    const chip = screen.getByRole('button', {
      name: '공개 범위 설정 · 일부 공개',
    });
    expect(chip).toHaveAttribute('aria-haspopup', 'dialog');
    // 누르는 순간 상태를 바꾸지 않는다(대화상자를 연다).
    expect(chip).not.toHaveAttribute('aria-pressed');
    await user.click(chip);
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/전체를 비공개로 전환할까요/)).toBeNull();
  });
});
