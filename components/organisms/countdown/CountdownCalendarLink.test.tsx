import { fireEvent, render, screen } from '@testing-library/react';

import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import { CountdownBlock } from './CountdownBlock';
import { countdownSchema } from './Countdown.schema';

import type { EditorBlock } from '@/shared/types/block';

jest.mock('@/shared/data/registry/registry', () => ({
  blockRegistry: {
    countdown: jest.requireActual('./Countdown.schema').countdownSchema,
  },
}));

const calendarBlock: EditorBlock<'calendar'> = {
  id: 'calendar-1',
  component: 'calendar',
  type: 'wedding',
  props: {
    title: '',
    subTitle: '',
    date: '2026-12-17',
    time: '오후 01:00',
    showStringDate: true,
    template: 'calendarType1',
    showCalendar: true,
    showDday: true,
    messageJson: null,
    messageHtml: null,
    isSubTitle: true,
  },
};

function countdownBlock(
  props: Partial<EditorBlock<'countdown'>['props']> = {}
): EditorBlock<'countdown'> {
  return {
    id: 'countdown-1',
    component: 'countdown',
    type: 'wedding',
    props: {
      title: countdownSchema.fields.title.default,
      eventDateTime: '',
      eventDateTimeDraft: null,
      onDayMessage: countdownSchema.fields.onDayMessage.default,
      afterMessage: countdownSchema.fields.afterMessage.default,
      ...props,
    },
  };
}

function Editor() {
  const current = useEditorStore(state =>
    state.block.find(block => block.component === 'countdown')
  ) as EditorBlock<'countdown'>;

  return <CountdownBlock blockInfo={current} id={current.id} />;
}

function savedCountdown() {
  return useEditorStore
    .getState()
    .block.find(
      block => block.component === 'countdown'
    ) as EditorBlock<'countdown'>;
}

describe('D-Day 행사 일시와 달력 예식 일시 연동', () => {
  beforeEach(() => useEditorStore.getState().reset());

  it('달력에 예식 일시가 있으면 D-Day 기본값으로 채운다', () => {
    useEditorStore.getState().setBlock([calendarBlock]);
    useEditorStore.getState().addBlock('wedding', 'countdown', 'countdown-1');
    render(<Editor />);

    expect(screen.getByLabelText('행사 날짜')).toHaveValue('2026-12-17');
    expect(
      screen.getByRole('combobox', { name: '오전/오후' })
    ).toHaveTextContent('오후');
    expect(screen.getByRole('combobox', { name: '시' })).toHaveTextContent(
      '1시'
    );
    expect(savedCountdown().props.eventDateTime).toBe('2026-12-17T13:00');
  });

  it('이미 입력한 값은 유지하고 편집기에 불일치 안내를 중복 표시하지 않는다', () => {
    useEditorStore.getState().setBlock([
      calendarBlock,
      countdownBlock({
        eventDateTime: '2026-12-18T10:00',
        eventDateTimeDraft: {
          date: '2026-12-18',
          period: '오전',
          hour: '10',
          minute: '00',
        },
      }),
    ]);

    render(<Editor />);

    expect(screen.getByLabelText('행사 날짜')).toHaveValue('2026-12-18');
    expect(savedCountdown().props.eventDateTime).toBe('2026-12-18T10:00');
    expect(screen.queryByText(/D-Day 일시가 다릅니다/)).toBeNull();
  });

  it('날짜만 입력해 둔 상태도 사용자 입력으로 보고 자동 채움하지 않는다', () => {
    useEditorStore.getState().setBlock([
      calendarBlock,
      countdownBlock({
        eventDateTimeDraft: {
          date: '2026-12-20',
          period: '',
          hour: '',
          minute: '',
        },
      }),
    ]);

    render(<Editor />);

    expect(screen.getByLabelText('행사 날짜')).toHaveValue('2026-12-20');
    expect(savedCountdown().props.eventDateTime).toBe('');
  });

  it('D-Day 날짜를 지우고 다시 열어도 입력한 대로 유지한다', () => {
    const store = useEditorStore.getState();
    store.setBlock([calendarBlock]);
    store.addBlock('wedding', 'countdown', 'countdown-1');
    const editor = render(<Editor />);
    fireEvent.change(screen.getByLabelText('행사 날짜'), {
      target: { value: '' },
    });
    expect(savedCountdown().props.eventDateTime).toBe('');
    editor.unmount();
    render(<Editor />);
    expect(screen.getByLabelText('행사 날짜')).toHaveValue('');
  });

  it('달력에 시간이 없으면 날짜만 복사하고 새 블록에 지정한 날짜를 존중한다', () => {
    const store = useEditorStore.getState();
    store.setBlock([
      { ...calendarBlock, props: { ...calendarBlock.props, time: '' } },
    ]);
    store.addBlock('wedding', 'countdown', 'first');
    expect(savedCountdown().props.eventDateTime).toBe('2026-12-17');
    store.deleteBlock('first');
    store.addBlock('wedding', 'countdown', 'second', {
      eventDateTime: '2026-12-22',
    });
    expect(savedCountdown().props.eventDateTime).toBe('2026-12-22');
  });

  it('달력이 여러 개면 임의로 선택하지 않는다', () => {
    const store = useEditorStore.getState();
    store.setBlock([calendarBlock, { ...calendarBlock, id: 'second' }]);
    store.addBlock('wedding', 'countdown', 'new');
    expect(savedCountdown().props.eventDateTime).toBe('');
  });

  it('달력에 날짜가 없으면 D-Day 를 비워 둔다', () => {
    useEditorStore
      .getState()
      .setBlock([
        { ...calendarBlock, props: { ...calendarBlock.props, date: '' } },
      ]);
    useEditorStore.getState().addBlock('wedding', 'countdown', 'new');

    render(<Editor />);

    expect(screen.getByLabelText('행사 날짜')).toHaveValue('');
    expect(savedCountdown().props.eventDateTime).toBe('');
  });
});
