import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import {
  normalizeInvitationEffects,
  resolveInvitationEffects,
} from '@/shared/utils/invitationEffects';

import { AmbientStylePanel } from './AmbientStylePanel';

function activeAmbient() {
  const { block, invitationEffects } = useEditorStore.getState();
  return resolveInvitationEffects(invitationEffects, block).ambient;
}

describe('전역 스타일 배경 효과', () => {
  beforeEach(() => useEditorStore.getState().reset());

  it('효과를 그룹으로 표시하고 기본값으로 없음을 선택한다', () => {
    render(<AmbientStylePanel />);

    const gallery = within(
      screen.getByRole('group', { name: '배경 효과 카드' })
    );
    expect(gallery.getByRole('button', { name: '없음' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(
      within(gallery.getByRole('region', { name: '자연' })).getByRole(
        'button',
        {
          name: '벚꽃잎',
        }
      )
    ).toBeVisible();
    expect(screen.queryByRole('combobox', { name: '표시 시점' })).toBeNull();
  });

  it.each(['포인터', '키보드'] as const)(
    '%s로 고른 효과가 설정을 펼친 뒤에도 카드 목록에 보이도록 스크롤한다',
    async input => {
      const user = userEvent.setup();
      render(<AmbientStylePanel />);

      const gallery = screen.getByRole('group', { name: '배경 효과 카드' });
      const card = within(gallery).getByRole('button', { name: '크레용 별' });
      jest
        .spyOn(gallery, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, 50, 300, 380));
      jest
        .spyOn(card, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, 500, 70, 68));

      if (input === '키보드') {
        card.focus();
        await user.keyboard('[Enter]');
      } else {
        await user.click(card);
      }

      expect(card).toHaveAttribute('aria-pressed', 'true');
      expect(gallery.scrollTop).toBeGreaterThanOrEqual(138);
    }
  );

  it('효과를 고르고 표시 범위와 시점, 입자 속도를 조정한다', () => {
    render(<AmbientStylePanel />);

    const card = screen.getByRole('button', { name: '빛망울' });
    fireEvent.click(card);
    expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.queryByRole('checkbox', { name: '배경 효과 사용' })
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: '배경 효과 미리보기' })
    ).toBeNull();
    expect(screen.queryByRole('button', { name: '미리보기 멈춤' })).toBeNull();

    fireEvent.click(screen.getByRole('combobox', { name: '표시 범위' }));
    fireEvent.click(screen.getByRole('option', { name: '화면 전체에' }));
    fireEvent.click(screen.getByRole('combobox', { name: '표시 시점' }));
    fireEvent.click(screen.getByRole('option', { name: '오프닝에서만' }));
    fireEvent.click(screen.getByRole('combobox', { name: '표시 시점' }));
    fireEvent.click(screen.getByRole('option', { name: '본문에서만' }));
    fireEvent.change(screen.getByRole('slider', { name: '속도' }), {
      target: { value: '1.25' },
    });

    expect(useEditorStore.getState().invitationEffects).toMatchObject({
      ambientEffect: 'bokeh',
      ambientScope: 'screen',
      ambientPhase: 'body',
      ambientMotion: { speed: 1.25 },
    });
  });

  it('입자 색상을 추가, 변경, 삭제하고 고급 설정을 초기화한다', () => {
    useEditorStore.getState().setInvitationEffects({ ambientEffect: 'petals' });
    render(<AmbientStylePanel />);

    fireEvent.click(screen.getByRole('button', { name: '색상 추가' }));
    fireEvent.change(screen.getByLabelText('입자 색상 4'), {
      target: { value: '#112233' },
    });
    fireEvent.click(screen.getByRole('button', { name: '색상 3 삭제' }));
    expect(screen.getByLabelText('입자 색상 3')).toHaveValue('#112233');

    fireEvent.click(screen.getByText('배경 효과 고급 설정'));
    fireEvent.click(screen.getByRole('combobox', { name: '이동 방향' }));
    fireEvent.click(screen.getByRole('option', { name: '오른쪽으로' }));
    expect(
      useEditorStore.getState().invitationEffects?.ambientMotion
    ).toMatchObject({
      direction: 0,
      palette: expect.arrayContaining(['#112233']),
    });

    fireEvent.click(
      screen.getByRole('button', { name: '기본값으로 되돌리기' })
    );
    expect(
      useEditorStore.getState().invitationEffects?.ambientMotion
    ).toBeUndefined();
  });

  it('비활성 상태로 저장된 효과를 다시 선택하면 기존 설정을 복원한다', () => {
    useEditorStore.getState().setInvitationEffects({
      ambientEffect: 'snow',
      ambientEnabled: false,
      ambientMotion: { speed: 1.5, palette: ['#112233'] },
    });
    render(<AmbientStylePanel />);

    const none = screen.getByRole('button', { name: '없음' });
    const snow = screen.getByRole('button', { name: '눈송이' });
    expect(none).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(snow);
    expect(snow).toHaveAttribute('aria-pressed', 'true');
    expect(activeAmbient()).toMatchObject([
      { effect: 'snow', tuning: { speed: 1.5, palette: ['#112233'] } },
    ]);

    fireEvent.click(none);
    expect(none).toHaveAttribute('aria-pressed', 'true');
    expect(activeAmbient()).toEqual([]);
    const settings = useEditorStore.getState().invitationEffects;
    expect(settings?.ambientEffect).toBe('none');
    expect(settings?.ambientEnabled).toBeUndefined();
    expect(settings?.ambientMotion).toBeUndefined();

    fireEvent.click(snow);
    expect(screen.getByRole('slider', { name: '속도' })).toHaveValue('1');
  });

  it('없음으로 껐다가 이전 블록 효과 조합을 다시 선택한다', () => {
    const state = useEditorStore.getState();
    state.setInvitationEffects(
      normalizeInvitationEffects(
        { ambientEffect: 'blocks', ambientScope: 'screen' },
        ['petals', 'snow'].map(effect => ({
          component: 'visualEffects',
          props: { effect },
        }))
      )
    );
    expect(activeAmbient().map(({ effect }) => effect)).toEqual([
      'petals',
      'snow',
    ]);
    render(<AmbientStylePanel />);

    const blocks = screen.getByRole('button', { name: '기존 효과 조합' });
    expect(blocks).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: '없음' }));
    expect(activeAmbient()).toEqual([]);

    fireEvent.click(blocks);
    expect(activeAmbient().map(({ effect }) => effect)).toEqual([
      'petals',
      'snow',
    ]);
    expect(
      screen.getByRole('combobox', { name: '표시 범위' })
    ).toHaveTextContent('화면 전체에');
  });
});
