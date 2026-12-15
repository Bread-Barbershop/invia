import { act, render, screen, within } from '@testing-library/react';

import { DDayCountdown } from './DDayCountdown';

function advance(milliseconds = 0) {
  act(() => {
    jest.advanceTimersByTime(milliseconds);
  });
}

describe('일정 카운트다운', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('이미 종료된 일정은 카운트다운과 남은 일수 대신 종료 문구만 표시한다', () => {
    jest.setSystemTime(new Date(2028, 2, 1));
    render(
      <DDayCountdown
        date="2028-02-29"
        time="오후 01:00"
        showCountdown
        isDefaultMessage
        messageHtml="<p>(D-Day)일이 남았습니다.</p>"
      />
    );
    advance();

    expect(screen.getByText('종료된 일정이에요')).toBeInTheDocument();
    expect(screen.queryByText('DAYS')).not.toBeInTheDocument();
    expect(screen.queryByText(/남았습니다/)).not.toBeInTheDocument();
  });

  it.each<[string | undefined, number]>([
    ['12:00', 12],
    ['오전 12:00', 0],
    ['오후 01:00', 13],
    ['1:00 PM', 13],
    [undefined, 12],
    ['25:61', 12],
  ])('%s 시간이 되는 순간 열린 화면에서도 종료 문구로 바뀐다', (time, hour) => {
    const target = new Date(2028, 1, 29, hour);
    jest.setSystemTime(target.getTime() - 500);
    render(
      <DDayCountdown
        date="2028-02-29"
        time={time}
        showCountdown
        isDefaultMessage
        messageHtml="<p>(D-Day)일 남았습니다.</p>"
      />
    );
    advance();

    expect(screen.getByText('DAYS')).toBeInTheDocument();
    expect(
      screen.getByText(`${hour === 0 ? 1 : 0}일 남았습니다.`)
    ).toBeInTheDocument();

    advance(500);

    expect(screen.getByText('종료된 일정이에요')).toBeInTheDocument();
    expect(screen.queryByText('DAYS')).not.toBeInTheDocument();
    expect(screen.queryByText(/남았습니다/)).not.toBeInTheDocument();
  });

  it('열린 화면에서 자정이 지나면 디데이 문구의 남은 날짜를 갱신한다', () => {
    jest.setSystemTime(new Date(2028, 1, 28, 23, 59, 59));
    render(
      <DDayCountdown
        date="2028-02-29"
        time="09:00"
        showCountdown
        isDefaultMessage
        messageHtml="<p>(D-Day)일이 남았습니다.</p>"
      />
    );
    advance();
    expect(screen.getByText('1일이 남았습니다.')).toBeInTheDocument();

    advance(1000);

    expect(screen.getByText('0일이 남았습니다.')).toBeInTheDocument();
    expect(screen.getByText('DAYS')).toBeInTheDocument();
  });

  it('DAYS 세그먼트와 (D-Day) 문구가 같은 달력일을 쓴다', () => {
    // 예식 2026-12-17 13:00, 현재 2026-12-16 14:30.
    // 남은 시간은 22시간 30분이지만 달력일은 1일이다.
    jest.setSystemTime(new Date(2026, 11, 16, 14, 30));
    render(
      <DDayCountdown
        date="2026-12-17"
        time="13:00"
        showCountdown
        isDefaultMessage
        messageHtml="<p>(D-Day)일이 남았습니다.</p>"
      />
    );
    advance();

    const countdown = screen.getByRole('group', { name: '디데이 카운트다운' });
    expect(within(countdown).getByText('01')).toBeInTheDocument();
    expect(within(countdown).getByText('22')).toBeInTheDocument();
    expect(within(countdown).getByText('30')).toBeInTheDocument();
    // 같은 블록의 문구도 같은 일수를 읽어야 한다(예전에는 DAYS 00 / 문구 1일).
    expect(screen.getByText('1일이 남았습니다.')).toBeInTheDocument();
  });

  it('화면 낭독기에는 카운트다운 숫자 한 벌만 문장으로 읽힌다', () => {
    jest.setSystemTime(new Date(2026, 11, 16, 14, 30));
    render(
      <DDayCountdown
        date="2026-12-17"
        time="13:00"
        showCountdown
        isDefaultMessage
        messageHtml="<p>(D-Day)일이 남았습니다.</p>"
      />
    );
    advance();

    const countdown = screen.getByRole('group', { name: '디데이 카운트다운' });
    const summaries = within(countdown).getAllByText(/디데이 남은 시간/);
    expect(summaries).toHaveLength(1);
    expect(summaries[0]).toHaveTextContent('디데이 남은 시간: 1일 22시간 30분');

    // 화면에 보이는 숫자 그리드는 접근성 트리에서 한 번만 읽히도록 숨긴다.
    const hiddenDigits = countdown.querySelector('[aria-hidden="true"]');
    expect(hiddenDigits).not.toBeNull();
    expect(hiddenDigits).toHaveTextContent('DAYS01HOUR22MIN30SEC');
  });
});
