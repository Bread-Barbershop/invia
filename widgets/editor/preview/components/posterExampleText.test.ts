import { readFileSync } from 'node:fs';
import path from 'node:path';

import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';

import {
  getPosterExampleText,
  getRemainingPosterExampleText,
  replacePosterExampleDates,
  syncPosterExampleLayers,
  syncPosterExampleText,
} from './posterExampleText';

it.each(
  INVITATION_TEMPLATES.filter(
    template =>
      template.id !== 'showcase-58' &&
      template.id !== 'showcase-64' &&
      template.id !== 'showcase-66' &&
      template.id !== 'showcase-67' &&
      template.id !== 'showcase-69' &&
      template.id !== 'showcase-70'
  )
)(
  '$name 원본 표지에서 확인할 행사 문구를 찾는다',
  template => {
    const source = path.join(process.cwd(), 'public', template.posterJsonUrl);
    const poster = JSON.parse(readFileSync(source, 'utf8'));
    expect(getPosterExampleText(poster.objects).length).toBeGreaterThan(0);
  }
);

it('겨울 웨딩 원본 표지에는 예시 문구 경고가 없다', () => {
  const template = INVITATION_TEMPLATES.find(item => item.id === 'showcase-58');
  if (!template) throw new Error('겨울 웨딩 템플릿을 찾을 수 없습니다.');

  const source = path.join(process.cwd(), 'public', template.posterJsonUrl);
  const poster = JSON.parse(readFileSync(source, 'utf8'));
  expect(getPosterExampleText(poster.objects)).toEqual([]);
});

it('유치원 음악회 원본 표지에는 예시 문구 경고가 없다', () => {
  const template = INVITATION_TEMPLATES.find(item => item.id === 'showcase-64');
  if (!template) throw new Error('유치원 음악회 템플릿을 찾을 수 없습니다.');

  const source = path.join(process.cwd(), 'public', template.posterJsonUrl);
  const poster = JSON.parse(readFileSync(source, 'utf8'));
  expect(getPosterExampleText(poster.objects)).toEqual([]);
});

describe('replacePosterExampleDates', () => {
  const poster = (...texts: string[]) => ({
    objects: texts.map(text => ({ type: 'Textbox', text })),
  });

  it('DD.MM.YYYY 예시 날짜를 실제 예식일로 바꾼다', () => {
    const json = poster('17.03.2026');
    expect(replacePosterExampleDates(json, '2027-03-17')).toBe(1);
    expect(json.objects[0].text).toBe('17.03.2027');
  });

  it('영문 서수 날짜 표기를 유지한 채 실제 예식일로 바꾼다', () => {
    const json = poster('8TH AUGUST 2026');
    expect(replacePosterExampleDates(json, '2027-03-17')).toBe(1);
    expect(json.objects[0].text).toBe('17TH MARCH 2027');
  });

  it('시간이 붙은 예시 날짜는 날짜와 요일만 바꾼다', () => {
    const json = poster('2027. 05. 16 sun 11:00');
    expect(replacePosterExampleDates(json, '2027-03-17')).toBe(1);
    expect(json.objects[0].text).toBe('2027. 03. 17 wed 11:00');
  });

  it('예시 문구가 아닌 사용자 문구와 날짜 범위는 건드리지 않는다', () => {
    const json = poster('17.03.2026 우리 결혼해요', '2026. 12. 05 — 12. 20');
    expect(replacePosterExampleDates(json, '2027-03-17')).toBe(0);
    expect(json.objects[0].text).toBe('17.03.2026 우리 결혼해요');
    expect(json.objects[1].text).toBe('2026. 12. 05 — 12. 20');
  });

  // 2027-03-17은 수요일이다.
  it.each([
    ['8/11', '3/17'],
    ['07 / 17', '03 / 17'],
    ['06 / 12', '03 / 17'],
    ['8.11 15:00', '3.17 15:00'],
    ['august 11', 'march 17'],
    ['sun 15:00, august 11', 'wed 15:00, march 17'],
    ['december 31 · seongsu', 'march 17 · seongsu'],
    ['annual business conference 2026', 'annual business conference 2027'],
    ['annual business conference for 2026', 'annual business conference for 2027'],
    ['2026. 12. 26 (토) 18:00', '2027. 03. 17 (수) 18:00'],
    ['2026. 12. 17 (목) 19:00', '2027. 03. 17 (수) 19:00'],
    ['opening  12. 05 sat  5pm', 'opening  03. 17 wed  5pm'],
    ['오프닝 3월 13일 토요일, 오후 4시', '오프닝 3월 17일 수요일, 오후 4시'],
    ['tue 15:00', 'wed 15:00'],
    ['토요일 낮 12시', '수요일 낮 12시'],
  ])('연도·요일이 빠진 예시 %s를 실제 행사일로 바꾼다', (example, expected) => {
    const json = poster(example);
    expect(replacePosterExampleDates(json, '2027-03-17')).toBe(1);
    expect(json.objects[0].text).toBe(expected);
  });

  it('회신 마감일 예시는 행사일로 바꾸지 않는다', () => {
    const json = poster('rsvp by 05.15', '스무 자리 · 1월 10일까지 회신');
    expect(replacePosterExampleDates(json, '2027-03-17')).toBe(0);
    expect(json.objects[0].text).toBe('rsvp by 05.15');
    expect(json.objects[1].text).toBe('스무 자리 · 1월 10일까지 회신');
  });

  it('잘못된 행사일은 아무것도 바꾸지 않는다', () => {
    const json = poster('17.03.2026');
    expect(replacePosterExampleDates(json, '2027-02-30')).toBe(0);
    expect(json.objects[0].text).toBe('17.03.2026');
  });
});

describe('syncPosterExampleText (신규 생성·템플릿 진입·표지 교체 공통)', () => {
  const poster = (...texts: string[]) => ({
    objects: texts.map(text => ({ type: 'Textbox', text })),
  });
  const blocks = [
    { component: 'countdown', props: { eventDateTime: '2027-01-01T12:00' } },
    { component: 'calendar', props: { date: '2026-12-26' } },
    { component: 'coupleIntroduction', props: { groom: '홍길동', bride: '김영희' } },
  ];

  it('본문 행사일(캘린더 우선)과 실제 이름으로 예시를 맞춘다', () => {
    const json = poster('8TH AUGUST 2026', '박민성', '김아현', 'minsung park & ahhyun kim');
    expect(syncPosterExampleText(json, blocks)).toBe(3);
    expect(json.objects.map(o => o.text)).toEqual([
      '26TH DECEMBER 2026',
      '홍길동',
      '김영희',
      'minsung park & ahhyun kim',
    ]);
  });

  it('행사일·이름을 모르면 예시를 건드리지 않는다(저장 경고 유지)', () => {
    const json = poster('8TH AUGUST 2026', '박민성');
    expect(syncPosterExampleText(json, [{ component: 'greeting', props: {} }])).toBe(0);
    expect(json.objects.map(o => o.text)).toEqual(['8TH AUGUST 2026', '박민성']);
  });

  it('사용자 문구와 RSVP 마감일은 바꾸지 않는다', () => {
    const json = poster('2026-12-26 우리 결혼해요', 'rsvp by 05.15');
    expect(syncPosterExampleText(json, blocks)).toBe(0);
  });
});

describe('syncPosterExampleLayers (저장 직전 동기화)', () => {
  it('캔버스 레이어 예시를 현재 본문 값으로 바꾸고 남은 예시만 경고 대상이 된다', () => {
    const layers = [
      { text: 'SAT 3:00PM' },
      { text: '8TH AUGUST 2026' },
      { text: '박민성' },
      { text: '서울 강남구 테헤란로 1길 19 000홀' },
      { text: '우리 결혼해요' },
    ];
    const blocks = [
      { component: 'calendar', props: { date: '2026-12-26' } },
      { component: 'coupleIntroduction', props: { groom: '홍길동', bride: '김영희' } },
    ];
    expect(syncPosterExampleLayers(layers, blocks)).toBe(2); // SAT는 예식일도 토요일이라 동일
    expect(layers.map(l => l.text)).toEqual([
      'SAT 3:00PM',
      '26TH DECEMBER 2026',
      '홍길동',
      '서울 강남구 테헤란로 1길 19 000홀',
      '우리 결혼해요',
    ]);
    expect(getRemainingPosterExampleText(layers, blocks)).toEqual([
      '서울 강남구 테헤란로 1길 19 000홀',
    ]);
  });
});
