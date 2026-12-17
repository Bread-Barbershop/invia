import {
  getCountdownTime,
  hasEventTime,
  parseSeoulDateTime,
} from './countdownTime';

describe('D-Day 카운트다운 KST 기준 상태 계산', () => {
  const event = '2027-01-20T11:00';
  it('한국 시간으로 변환하고 비정상 날짜를 거부한다', () => {
    expect(parseSeoulDateTime(event)).toBe(Date.parse('2027-01-20T02:00:00Z'));
    expect(parseSeoulDateTime('2027-02-30T10:00')).toBeNull();
    expect(parseSeoulDateTime('')).toBeNull();
  });
  it('행사 전에는 일시분초를 계산한다', () => {
    expect(getCountdownTime(event, Date.parse('2027-01-19T02:00:00Z'))).toEqual(
      {
        status: 'before',
        calendarDays: 1,
        days: 1,
        hours: 0,
        minutes: 0,
        seconds: 0,
        timeKnown: true,
      }
    );
  });
  it('행사 당일은 이벤트 전후 구분 없이 행사 당일 상태로 표시한다', () => {
    expect(
      getCountdownTime(event, Date.parse('2027-01-19T15:00:00Z')).status
    ).toBe('today');
    expect(
      getCountdownTime(event, Date.parse('2027-01-20T10:00:00Z')).status
    ).toBe('today');
  });
  it('한국 시간 다음 날에는 완료 상태로 전환한다', () => {
    expect(
      getCountdownTime(event, Date.parse('2027-01-20T15:00:00Z')).status
    ).toBe('after');
    expect(getCountdownTime('', Date.now()).status).toBe('unset');
  });
});

describe('달력 문구는 한국 시간 자정, 타이머는 실제 남은 시간 기준이다', () => {
  const at = (iso: string) => Date.parse(iso);

  it('예식 13:00, 현재 14:30(전날)이면 남은 초는 22시간 30분이지만 달력일은 1일이다', () => {
    // 2026-12-16 14:30 KST → 2026-12-17 13:00 KST
    const result = getCountdownTime(
      '2026-12-17T13:00',
      at('2026-12-16T05:30:00Z')
    );

    expect(result.status).toBe('before');
    expect(result.calendarDays).toBe(1);
    expect(result.days).toBe(0);
    expect(result.hours).toBe(22);
    expect(result.minutes).toBe(30);
  });

  it('자정 직전에도 달력일이 유지된다', () => {
    // 2026-12-16 23:59:59 KST → 2026-12-17 00:00 KST
    const result = getCountdownTime(
      '2026-12-17T00:00',
      at('2026-12-16T14:59:59Z')
    );

    expect(result.calendarDays).toBe(1);
    expect(result.days).toBe(0);
    expect(result.hours).toBe(0);
    expect(result.minutes).toBe(0);
    expect(result.seconds).toBe(1);
  });

  it('자정이 지나면 하루 줄어든다', () => {
    const result = getCountdownTime(
      '2026-12-17T00:00',
      at('2026-12-16T15:00:00Z')
    );

    expect(result.status).toBe('today');
    expect(result.days).toBe(0);
  });

  it('전날 오전에 21시간이 남으면 타이머는 0일, 문구는 1일이다', () => {
    // 2026-12-16 08:00 → 2026-12-17 05:00 (21시간 남음)
    const result = getCountdownTime(
      '2026-12-17T05:00',
      at('2026-12-15T23:00:00Z')
    );

    expect(result.calendarDays).toBe(1);
    expect(result.days).toBe(0);
    expect(result.hours).toBe(21);
  });
});

describe('시각 없이 날짜만 입력한 경우', () => {
  it('날짜만 입력해도 그날 00:00 KST로 읽고 시각을 지어내지 않는다', () => {
    const result = getCountdownTime(
      '2026-12-17',
      Date.parse('2026-12-16T05:30:00Z')
    );

    expect(hasEventTime('2026-12-17')).toBe(false);
    expect(hasEventTime('2026-12-17T13:00')).toBe(true);
    expect(result.status).toBe('before');
    expect(result.timeKnown).toBe(false);
    expect(result.calendarDays).toBe(1);
    expect(result.days).toBe(1);
    expect(result.hours).toBe(0);
  });

  it('날짜만 있고 그날이 지나면 완료 상태가 된다', () => {
    expect(
      getCountdownTime('2026-12-17', Date.parse('2026-12-17T15:00:00Z')).status
    ).toBe('after');
  });
});
