import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useEditorDirtyTracker } from '@/app/editor/hooks/useEditorDirtyTracker';
import { countdownSchema } from '@/components/organisms/countdown/Countdown.schema';
import { INVITATION_PRIVACY_FIELDS } from '@/features/invitation/privacy/settings';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';

import InvitationSettingsButton from './AdditionalFeaturesButton';

describe('초대장 설정', () => {
  beforeEach(() => {
    useEditorStore.getState().reset();
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
  });

  afterEach(() => jest.restoreAllMocks());

  it('새 초대장의 기본 설정은 안내 문구와 지정된 순서로 모두 켜져 있다', () => {
    render(<InvitationSettingsButton />);
    fireEvent.click(screen.getByRole('button', { name: '초대장 설정' }));

    const mainSwitches = [
      '초대장 확대 방지',
      '큰 글씨 제공',
      '일정이 끝나면 개인정보 가리기',
    ].map(name => screen.getByRole('switch', { name }));
    expect(screen.getAllByRole('switch').slice(0, 3)).toEqual(mainSwitches);
    for (const control of mainSwitches) expect(control).toBeChecked();
    expect(mainSwitches[2]).toHaveAccessibleDescription(
      '일정 다음 날 00:00부터'
    );
    for (const { label, description } of INVITATION_PRIVACY_FIELDS) {
      const field = screen.getByRole('switch', { name: label });
      expect(field).toBeChecked();
      expect(field).toHaveAccessibleDescription(description);
    }
    expect(
      screen.getByRole('button', { name: '일정이 끝나는 날' })
    ).toHaveAccessibleDescription('날짜 선택');
    expect(
      screen.getByText('일정이 끝나는 날을 정하면 다음 날부터 가려져요.')
    ).toBeVisible();
  });

  it('가릴 항목과 글씨·확대 설정을 원래대로 되돌리면 저장할 변경이 없다', () => {
    useEditorStore.setState({
      invitationPrivacy: {
        enabled: true,
        eventDate: '2027-05-15',
        fields: ['phone', 'account'],
      },
    });
    renderHook(() => useEditorDirtyTracker(true));
    render(<InvitationSettingsButton />);
    fireEvent.click(screen.getByRole('button', { name: '초대장 설정' }));
    fireEvent.click(
      screen.getByRole('button', { name: '가릴 정보 옵션 펼치기' })
    );
    const phone = screen.getByRole('switch', { name: '전화번호' });
    fireEvent.click(phone);
    fireEvent.click(phone);
    const zoom = screen.getByRole('switch', { name: '초대장 확대 방지' });
    fireEvent.click(zoom);
    fireEvent.click(zoom);
    const largeText = screen.getByRole('switch', { name: '큰 글씨 제공' });
    fireEvent.click(largeText);
    fireEvent.click(largeText);
    fireEvent.click(screen.getByRole('button', { name: '적용' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(useEditorStore.getState().isDirty).toBe(false);
  });

  it.each([
    { label: '초대장 확대 방지', setting: 'isZoom' },
    { label: '큰 글씨 제공', setting: 'allowLargeText' },
  ] as const)(
    '일정 날짜가 없어도 $label 설정을 적용할 수 있다',
    ({ label, setting }) => {
      const initialPrivacy = useEditorStore.getState().invitationPrivacy;
      renderHook(() => useEditorDirtyTracker(true));
      render(<InvitationSettingsButton />);
      fireEvent.click(screen.getByRole('button', { name: '초대장 설정' }));
      fireEvent.click(screen.getByRole('switch', { name: label }));
      fireEvent.click(screen.getByRole('button', { name: '적용' }));

      expect(useEditorStore.getState()[setting]).toBe(false);
      expect(useEditorStore.getState().isDirty).toBe(true);
      expect(useEditorStore.getState().invitationPrivacy).toBe(initialPrivacy);
      fireEvent.click(screen.getByRole('button', { name: '초대장 설정' }));
      expect(screen.getByRole('switch', { name: label })).not.toBeChecked();
    }
  );

  it('가릴 정보 옵션을 접고 펼쳐도 기능과 항목 선택을 유지한다', () => {
    jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-19T12:00:00Z'));
    render(<InvitationSettingsButton />);
    fireEvent.click(screen.getByRole('button', { name: '초대장 설정' }));
    const enabled = screen.getByRole('switch', {
      name: '일정이 끝나면 개인정보 가리기',
    });
    const media = screen.getByRole('switch', { name: '사진·영상' });
    fireEvent.click(media);
    fireEvent.click(screen.getByRole('button', { name: '일정이 끝나는 날' }));
    fireEvent.click(screen.getByRole('button', { name: '2026년 11월 21일' }));
    fireEvent.click(
      screen.getByRole('button', { name: '가릴 정보 옵션 접기' })
    );
    expect(enabled).toBeChecked();
    expect(
      screen.queryByRole('switch', { name: '사진·영상' })
    ).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: '가릴 정보 옵션 펼치기' })
    );
    expect(media).not.toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: '적용' }));
    expect(useEditorStore.getState().invitationPrivacy).toEqual({
      enabled: true,
      eventDate: '2026-11-21',
      fields: INVITATION_PRIVACY_FIELDS.map(({ key }) => key).filter(
        key => key !== 'media'
      ),
    });
  });

  it.each(['2027-05-15T13:00', '2027-05-15'])(
    'D-Day %s의 날짜는 개인정보 설정을 바꾼 뒤에도 일정 변경을 따른다',
    eventDateTime => {
      const countdown: EditorBlock<'countdown'> = {
        id: 'countdown-1',
        component: 'countdown',
        type: 'wedding',
        props: {
          title: countdownSchema.fields.title.default,
          eventDateTime,
          onDayMessage: countdownSchema.fields.onDayMessage.default,
          afterMessage: countdownSchema.fields.afterMessage.default,
        },
      };
      useEditorStore.setState({
        invitationPrivacy: undefined,
        block: [countdown],
      });
      render(<InvitationSettingsButton />);
      fireEvent.click(screen.getByRole('button', { name: '초대장 설정' }));
      const privacy = screen.getByRole('switch', {
        name: '일정이 끝나면 개인정보 가리기',
      });
      expect(privacy).not.toBeChecked();

      fireEvent.click(privacy);
      expect(
        screen.getByRole('button', { name: '일정이 끝나는 날' })
      ).toHaveAccessibleDescription('2027년 5월 15일');
      fireEvent.click(screen.getByRole('switch', { name: '전화번호' }));
      fireEvent.click(screen.getByRole('button', { name: '적용' }));
      expect(useEditorStore.getState().invitationPrivacy).toEqual({
        enabled: true,
        eventDate: '',
        fields: INVITATION_PRIVACY_FIELDS.map(({ key }) => key).filter(
          key => key !== 'phone'
        ),
      });

      useEditorStore.setState({
        block: [
          {
            ...countdown,
            props: { ...countdown.props, eventDateTime: '2027-05-16T13:00' },
          },
        ],
      });
      fireEvent.click(screen.getByRole('button', { name: '초대장 설정' }));
      fireEvent.click(
        screen.getByRole('button', { name: '가릴 정보 옵션 펼치기' })
      );
      expect(
        screen.getByRole('button', { name: '일정이 끝나는 날' })
      ).toHaveAccessibleDescription('2027년 5월 16일');
    }
  );

  it('스페이스 키로 스위치를 전환한 뒤 취소하면 변경을 버리고 버튼으로 돌아간다', async () => {
    const user = userEvent.setup();
    render(<InvitationSettingsButton />);
    const trigger = screen.getByRole('button', { name: '초대장 설정' });
    await user.click(trigger);
    const zoom = screen.getByRole('switch', { name: '초대장 확대 방지' });
    expect(zoom).toHaveFocus();

    await user.keyboard('[Space]');

    expect(zoom).not.toBeChecked();
    await user.click(screen.getByRole('switch', { name: '큰 글씨 제공' }));
    await user.click(screen.getByRole('button', { name: '취소' }));
    expect(trigger).toHaveFocus();
    expect(useEditorStore.getState()).toMatchObject({
      isZoom: true,
      allowLargeText: true,
    });
  });

  it('달력에서 키보드로 날짜를 이동하고 Escape로 달력만 닫는다', () => {
    useEditorStore.setState({
      invitationPrivacy: {
        enabled: true,
        eventDate: '2026-11-30',
        fields: ['birthday'],
      },
    });
    render(<InvitationSettingsButton />);
    fireEvent.click(screen.getByRole('button', { name: '초대장 설정' }));
    fireEvent.click(
      screen.getByRole('button', { name: '가릴 정보 옵션 펼치기' })
    );
    const trigger = screen.getByRole('button', { name: '일정이 끝나는 날' });
    fireEvent.click(trigger);

    const selected = screen.getByRole('button', { name: '2026년 11월 30일' });
    expect(selected).toHaveFocus();
    expect(screen.getByRole('gridcell', { selected: true })).toContainElement(
      selected
    );
    fireEvent.keyDown(selected, { key: 'ArrowRight' });
    expect(
      screen.getByRole('grid', { name: '2026년 12월' })
    ).toBeInTheDocument();
    const nextDay = screen.getByRole('button', { name: '2026년 12월 1일' });
    expect(nextDay).toHaveFocus();
    fireEvent.keyDown(nextDay, { key: 'Escape' });

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAccessibleDescription('2026년 11월 30일');
    expect(
      screen.getByRole('dialog', { name: '초대장 설정' })
    ).toBeInTheDocument();
  });

  it('날짜를 비우면 적용할 수 없으며 취소하면 기존 날짜를 유지한다', () => {
    useEditorStore.setState({
      invitationPrivacy: {
        enabled: true,
        eventDate: '2026-11-21',
        fields: ['birthday'],
      },
    });
    render(<InvitationSettingsButton />);
    fireEvent.click(screen.getByRole('button', { name: '초대장 설정' }));
    fireEvent.click(
      screen.getByRole('button', { name: '가릴 정보 옵션 펼치기' })
    );
    const trigger = screen.getByRole('button', { name: '일정이 끝나는 날' });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('button', { name: '날짜 지우기' }));

    expect(trigger).toHaveAccessibleDescription('날짜 선택');
    expect(screen.getByRole('button', { name: '적용' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(useEditorStore.getState().invitationPrivacy?.eventDate).toBe(
      '2026-11-21'
    );
  });
});
