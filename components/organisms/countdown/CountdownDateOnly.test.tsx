import { render, screen } from '@testing-library/react';

import { CountdownPreview } from './CountdownPreview';

import type { EditorBlock } from '@/shared/types/block';

const baseProps = {
  title: '우리의 특별한 날',
  eventDateTime: '',
  onDayMessage: '오늘은 특별한 날입니다!',
  afterMessage: '함께해 주셔서 감사합니다.',
};

function block(
  props: Partial<EditorBlock<'countdown'>['props']> = {}
): EditorBlock<'countdown'> {
  return {
    id: 'countdown-1',
    component: 'countdown',
    type: 'wedding',
    props: { ...baseProps, ...props } as EditorBlock<'countdown'>['props'],
  };
}

describe('D-Day 블록 날짜와 시간에 따른 표시', () => {
  afterEach(() => jest.restoreAllMocks());

  it('하객 화면에서 사라지지 않고 남은 일수를 표시한다', async () => {
    jest
      .spyOn(Date, 'now')
      .mockReturnValue(Date.parse('2026-12-16T09:00:00+09:00'));

    render(
      <CountdownPreview
        blockInfo={block({
          eventDateTimeDraft: {
            date: '2026-12-17',
            period: '',
            hour: '',
            minute: '',
          },
        })}
        isGuestPage
      />
    );

    const timer = await screen.findByRole('timer');
    // 날짜만 알 때는 시각을 지어내지 않고 남은 일수만 보여 준다.
    expect(timer).toHaveTextContent('01DAYS');
    expect(timer).not.toHaveTextContent('HOURS');
    expect(screen.getByText('우리의 특별한 날')).toBeInTheDocument();
  });

  it.each([
    ['2026-12-17T00:00', baseProps.onDayMessage],
    ['2026-12-17T09:00', baseProps.onDayMessage],
    ['2026-12-17T13:01', baseProps.onDayMessage],
    ['2026-12-17T23:59', baseProps.onDayMessage],
    ['2026-12-18T00:00', baseProps.afterMessage],
  ])(
    '%s에는 행사 시각과 관계없이 한국 날짜에 맞는 문구를 표시한다',
    async (now, message) => {
      jest.spyOn(Date, 'now').mockReturnValue(Date.parse(now + ':00+09:00'));
      render(
        <CountdownPreview
          blockInfo={block({ eventDateTime: '2026-12-17T13:00' })}
          isGuestPage
        />
      );
      expect(await screen.findByText(message)).toBeVisible();
      expect(screen.queryByRole('timer')).toBeNull();
    }
  );

  it('시각까지 입력하면 네 칸 카운트다운을 다시 보여 준다', async () => {
    jest
      .spyOn(Date, 'now')
      .mockReturnValue(Date.parse('2026-12-16T09:00:00+09:00'));

    render(
      <CountdownPreview
        blockInfo={block({ eventDateTime: '2026-12-17T13:00' })}
        isGuestPage
      />
    );

    const timer = await screen.findByRole('timer');
    expect(timer).toHaveTextContent('01DAYS');
    expect(timer).toHaveTextContent('HOURS');
  });
});
