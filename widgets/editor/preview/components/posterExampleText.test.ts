import { readFileSync } from 'node:fs';
import path from 'node:path';

import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';

import { formatExampleDate, parseEventDate } from './posterExampleText';
import { collectSaveReview } from './saveReview';

it.each(INVITATION_TEMPLATES)(
  '$name 원본 표지에서 확인할 행사 문구를 찾는다',
  template => {
    const source = path.join(process.cwd(), 'public', template.posterJsonUrl);
    const poster = JSON.parse(readFileSync(source, 'utf8'));
    const review = collectSaveReview(
      { getObjects: () => poster.objects },
      [],
      {}
    );
    expect(review.manual.length).toBeGreaterThan(0);
  }
);

describe('formatExampleDate', () => {
  const date = parseEventDate('2027-03-17')!;
  it.each([
    ['17.03.2026', '17.03.2027'],
    ['8TH AUGUST 2026', '17TH MARCH 2027'],
    ['2027. 05. 16 sun 11:00', '2027. 03. 17 wed 11:00'],
    ['8/11', '3/17'],
    ['07 / 17', '03 / 17'],
    ['06 / 12', '03 / 17'],
    ['8.11 15:00', '3.17 15:00'],
    ['august 11', 'march 17'],
    ['sun 15:00, august 11', 'wed 15:00, march 17'],
    ['december 31 · seongsu', 'march 17 · seongsu'],
    ['annual business conference 2026', 'annual business conference 2027'],
    [
      'annual business conference for 2026',
      'annual business conference for 2027',
    ],
    ['2026. 12. 26 (토) 18:00', '2027. 03. 17 (수) 18:00'],
    ['2026. 12. 17 (목) 19:00', '2027. 03. 17 (수) 19:00'],
    ['opening  12. 05 sat  5pm', 'opening  03. 17 wed  5pm'],
    ['오프닝 3월 13일 토요일, 오후 4시', '오프닝 3월 17일 수요일, 오후 4시'],
    ['tue 15:00', 'wed 15:00'],
    ['토요일 낮 12시', '수요일 낮 12시'],
  ])('연도·요일이 빠진 예시 %s를 실제 행사일로 바꾼다', (example, expected) => {
    expect(formatExampleDate(example, date)).toBe(expected);
  });

  it.each([
    'rsvp by 05.15',
    '스무 자리 · 1월 10일까지 회신',
    '2026. 12. 05 — 12. 20',
  ])('회신 마감일과 기간은 행사일로 바꾸지 않는다 (%s)', text => {
    expect(formatExampleDate(text, date)).toBeNull();
  });
  it('존재하지 않는 날짜를 거부한다', () =>
    expect(parseEventDate('2027-02-30')).toBeNull());
});
