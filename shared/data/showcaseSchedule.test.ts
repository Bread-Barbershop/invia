import { SHOWCASE_INVITATIONS } from './showcaseInvitations';
import { addDays, scheduleShowcase, showcaseEventDate } from './showcaseSchedule';

describe('쇼케이스 일정 설정', () => {
  it('KST 오늘 날짜를 기준으로 30일 뒤를 계산한다', () => {
    expect(showcaseEventDate(new Date('2026-12-17T14:59:59.999Z'))).toBe(
      '2027-01-16'
    );
    expect(showcaseEventDate(new Date('2026-12-17T15:00:00.000Z'))).toBe(
      '2027-01-17'
    );
  });

  it('월말·윤일·연말을 넘겨 달력 날짜를 계산한다', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-02-29', 1)).toBe('2024-03-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(() => addDays('2027-02-29', 1)).toThrow(RangeError);
  });

  it('날짜 토큰과 상대 날짜를 바꾸고 원본 디자인은 유지한다', () => {
    const design = SHOWCASE_INVITATIONS.find(
      invitation => invitation.id === 'showcase-55'
    );
    if (!design) throw new Error('전시 샘플을 찾을 수 없습니다.');
    const original = JSON.stringify(design);

    const scheduled = scheduleShowcase(design, '2027-02-01');
    const countdown = scheduled.sections.find(
      section => section.component === 'countdown'
    );
    const calendar = scheduled.sections.find(
      section => section.component === 'calendar'
    );
    const openingNotice = scheduled.sections.find(
      section => section.component === 'notice'
    );

    expect(scheduled.date).toBe('2027-02-01');
    expect(countdown?.component === 'countdown' && countdown.afterMessage).toBe(
      '전시는 2월 14일까지 이어집니다.'
    );
    expect(calendar?.component).toBe('calendar');
    expect(openingNotice?.component === 'notice' && openingNotice.heading).toBe(
      '2027. 02. 01 — 2027. 02. 14 · 수–일 12:00–20:00'
    );
    expect(JSON.stringify(design)).toBe(original);
    expect(JSON.stringify(scheduled)).not.toContain('{{eventDate');
  });

  it('첫돌과 백일 날짜를 행사일과 같은 나이 간격으로 맞춘다', () => {
    const firstBirthday = SHOWCASE_INVITATIONS.find(
      invitation => invitation.id === 'showcase-78'
    );
    const hundredDay = SHOWCASE_INVITATIONS.find(
      invitation => invitation.id === 'showcase-63'
    );
    if (!firstBirthday || !hundredDay)
      throw new Error('아이 생일 샘플을 찾을 수 없습니다.');

    const leapYearFirstBirthday = scheduleShowcase(
      firstBirthday,
      '2028-02-29'
    ).sections.find(section => section.component === 'myChild');
    const scheduledHundredDay = scheduleShowcase(
      hundredDay,
      '2027-01-26'
    );
    const hundredDayChild = scheduledHundredDay.sections.find(
      section => section.component === 'myChild'
    );

    expect(
      leapYearFirstBirthday?.component === 'myChild' &&
        leapYearFirstBirthday.birthday
    ).toBe('2027.02.28');
    expect(
      hundredDayChild?.component === 'myChild' && hundredDayChild.birthday
    ).toBe('2026.10.19');
    expect(scheduledHundredDay.message[0]).toContain('10월에 태어난 온이');
  });

  it('모든 쇼케이스 디자인에서 날짜 토큰을 해석한다', () => {
    for (const design of SHOWCASE_INVITATIONS) {
      const scheduled = scheduleShowcase(design, '2027-02-06');
      expect(scheduled.date).toBe('2027-02-06');
      expect(JSON.stringify(scheduled)).not.toMatch(/\{\{(?:eventDate|birthdayDate)/);
    }
  });
});
