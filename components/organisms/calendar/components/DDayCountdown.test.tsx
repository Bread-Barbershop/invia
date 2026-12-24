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

  it('이미 종료된 일정은 카운트다운과 남은 일수 대신 감사 문구만 표시한다', () => {
    jest.setSystemTime(new Date('2028-03-01T00:00:00+09:00'));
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

    expect(
      screen.queryByRole('group', { name: '디데이 카운트다운' })
    ).toBeNull();
    expect(screen.queryByText('종료된 일정이에요')).toBeNull();
    expect(screen.queryByText('DAYS')).not.toBeInTheDocument();
    expect(screen.queryByText(/남았습니다/)).not.toBeInTheDocument();
    expect(screen.getByText('함께해 주셔서 감사합니다')).toBeVisible();
  });

  it.each<[string | undefined, number]>([
    ['12:00', 12],
    ['오전 12:00', 0],
    ['오후 01:00', 13],
    ['1:00 PM', 13],
    [undefined, 12],
    ['25:61', 12],
  ])(
    '%s 시작 시각이 되면 숫자가 사라지고 당일 안내가 유지된다',
    (time, hour) => {
      const target = new Date(
        Date.parse('2028-02-29T00:00:00+09:00') + hour * 3600000
      );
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
        screen.getByText(
          hour === 0 ? '1일 남았습니다.' : '기다려온 오늘이 왔어요'
        )
      ).toBeVisible();

      advance(500);

      expect(screen.getByText('기다려온 오늘이 왔어요')).toBeVisible();
      expect(screen.queryByText('종료된 일정이에요')).toBeNull();
      expect(screen.queryByText('DAYS')).not.toBeInTheDocument();
      expect(screen.queryByText(/남았습니다/)).not.toBeInTheDocument();
    }
  );

  it('열린 화면에서 자정이 지나면 디데이 문구의 남은 날짜를 갱신한다', () => {
    jest.setSystemTime(new Date('2028-02-28T23:59:59+09:00'));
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

    expect(screen.getByText('기다려온 오늘이 왔어요')).toBeVisible();
    expect(screen.queryByText(/남았습니다/)).toBeNull();
    expect(screen.getByText('DAYS')).toBeInTheDocument();
  });

  it('남은 22시간 30분과 D-1을 구분한다', () => {
    // 예식 2026-12-17 13:00, 현재 2026-12-16 14:30.
    // 남은 시간은 22시간 30분이지만 달력일은 1일이다.
    jest.setSystemTime(new Date('2026-12-16T14:30:00+09:00'));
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
    expect(within(countdown).queryByText('01')).toBeNull();
    expect(within(countdown).getByText('22')).toBeInTheDocument();
    expect(within(countdown).getByText('30')).toBeInTheDocument();
    expect(screen.getByText('1일이 남았습니다.')).toBeInTheDocument();
  });

  it.each([
    ['09:00:00', 'DAYS00HOUR04MIN00SEC00'],
    ['12:59:59', 'DAYS00HOUR00MIN00SEC01'],
    ['13:00:00', null],
    ['13:01:00', null],
  ])('오후 1시 예식 당일 %s의 달력 표시를 검증한다', (at, timer) => {
    jest.setSystemTime(new Date('2026-12-17T' + at + '+09:00'));
    render(
      <DDayCountdown
        date="2026-12-17"
        time="오후 01:00"
        showCountdown
        isDefaultMessage
        messageHtml="<p>(D-Day)일이 남았습니다.</p>"
      />
    );
    advance();
    expect(screen.getByText('기다려온 오늘이 왔어요')).toBeVisible();
    expect(screen.queryByText('종료된 일정이에요')).toBeNull();
    expect(screen.queryByText(/남았습니다/)).toBeNull();
    if (timer) {
      expect(screen.getByRole('group')).toHaveTextContent(timer);
    } else {
      expect(screen.queryByText('DAYS')).toBeNull();
    }
  });

  it('예식이 시작된 뒤 열어 둔 달력도 다음 날 한국 자정에 감사 문구로 바뀐다', () => {
    jest.setSystemTime(new Date('2026-12-17T13:01:00+09:00'));
    render(
      <DDayCountdown
        date="2026-12-17"
        time="오후 01:00"
        showCountdown
        isDefaultMessage
        messageHtml="<p>(D-Day)일이 남았습니다.</p>"
      />
    );
    advance();
    const midnight = Date.parse('2026-12-18T00:00:00+09:00');
    advance(midnight - Date.now() - 1);
    expect(screen.getByText('기다려온 오늘이 왔어요')).toBeVisible();
    expect(
      screen.getByRole('group', { name: '디데이 카운트다운' })
    ).toBeVisible();
    expect(screen.queryByText('함께해 주셔서 감사합니다')).toBeNull();
    advance(1);
    expect(screen.getByText('함께해 주셔서 감사합니다')).toBeVisible();
    expect(
      screen.queryByRole('group', { name: '디데이 카운트다운' })
    ).toBeNull();
    expect(screen.queryByText('기다려온 오늘이 왔어요')).toBeNull();
    expect(screen.queryByText('종료된 일정이에요')).toBeNull();
    expect(screen.queryByText('DAYS')).toBeNull();
  });

  it('행사 당일에는 전달받은 카테고리 문구를 사용한다', () => {
    jest.setSystemTime(new Date('2026-12-17T09:00:00+09:00'));
    render(
      <DDayCountdown
        date="2026-12-17"
        time="오후 01:00"
        showCountdown
        isDefaultMessage
        todayMessage="오늘, 저희 결혼합니다"
        messageHtml="<p>(D-Day)일이 남았습니다.</p>"
      />
    );
    advance();

    expect(screen.getByText('오늘, 저희 결혼합니다')).toBeVisible();
    expect(screen.getByText('DAYS')).toBeInTheDocument();
    expect(screen.queryByText(/남았습니다/)).toBeNull();
  });

  it('행사 당일부터 토큰 문구를 숨기고 일반 문구는 유지한다', () => {
    jest.setSystemTime(new Date('2026-12-17T09:00:00+09:00'));
    const { rerender } = render(
      <DDayCountdown
        date="2026-12-17"
        time="오후 01:00"
        showCountdown
        isDefaultMessage={false}
        messageHtml="<p>함께해 주세요 · (D-Day)일</p>"
      />
    );
    advance();

    expect(
      screen.getByRole('group', { name: '디데이 카운트다운' })
    ).toBeVisible();
    expect(screen.queryByText(/함께해 주세요/)).toBeNull();

    rerender(
      <DDayCountdown
        date="2026-12-17"
        time="오후 01:00"
        showCountdown
        isDefaultMessage={false}
        messageHtml="<p>다음 만남도 기다릴게요</p>"
      />
    );
    expect(screen.getByText('다음 만남도 기다릴게요')).toBeVisible();
  });

  it('카운트다운을 꺼도 토큰 문구는 당일 문구로, 다음 날에는 감사 문구로 바뀐다', () => {
    jest.setSystemTime(new Date('2026-12-16T23:59:59+09:00'));
    render(
      <DDayCountdown
        date="2026-12-17"
        time="오후 01:00"
        showCountdown={false}
        isDefaultMessage={false}
        todayMessage="오늘, 저희 결혼합니다"
        messageHtml="<p>다음 만남까지 (D-Day)일</p>"
      />
    );
    advance();
    expect(screen.getByText('다음 만남까지 1일')).toBeVisible();
    expect(screen.queryByText('오늘, 저희 결혼합니다')).toBeNull();

    advance(1000);
    expect(screen.getByText('오늘, 저희 결혼합니다')).toBeVisible();
    expect(screen.queryByText(/다음 만남까지/)).toBeNull();
    expect(screen.queryByText('DAYS')).toBeNull();
    expect(
      screen.queryByRole('group', { name: '디데이 카운트다운' })
    ).toBeNull();

    advance(24 * 60 * 60 * 1000);
    expect(screen.getByText('함께해 주셔서 감사합니다')).toBeVisible();
    expect(screen.queryByText('오늘, 저희 결혼합니다')).toBeNull();
    expect(screen.queryByText(/다음 만남까지/)).toBeNull();
  });

  it('날짜 토큰이 없는 직접 작성 문구는 행사가 지나도 감사 문구를 덧붙이지 않는다', () => {
    jest.setSystemTime(new Date('2026-12-18T09:00:00+09:00'));
    render(
      <DDayCountdown
        date="2026-12-17"
        time="오후 01:00"
        showCountdown={false}
        isDefaultMessage={false}
        todayMessage="오늘, 저희 결혼합니다"
        messageHtml="<p>사진은 곧 보내 드릴게요</p>"
      />
    );
    advance();

    expect(screen.getByText('사진은 곧 보내 드릴게요')).toBeVisible();
    expect(screen.queryByText('오늘, 저희 결혼합니다')).toBeNull();
    expect(screen.queryByText('함께해 주셔서 감사합니다')).toBeNull();
  });

  it('화면 낭독기에는 카운트다운 숫자 한 벌만 문장으로 읽힌다', () => {
    jest.setSystemTime(new Date('2026-12-16T14:30:00+09:00'));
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
    expect(summaries[0]).toHaveTextContent('디데이 남은 시간: 0일 22시간 30분');

    // 화면에 보이는 숫자 그리드는 접근성 트리에서 한 번만 읽히도록 숨긴다.
    const hiddenDigits = countdown.querySelector('[aria-hidden="true"]');
    expect(hiddenDigits).not.toBeNull();
    expect(hiddenDigits).toHaveTextContent('DAYS00HOUR22MIN30SEC');
  });
});
