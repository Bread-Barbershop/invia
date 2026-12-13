import { readFileSync } from 'node:fs';
import path from 'node:path';

import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';

import {
  getPosterExampleText,
  replacePosterExampleDates,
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

  it('잘못된 행사일은 아무것도 바꾸지 않는다', () => {
    const json = poster('17.03.2026');
    expect(replacePosterExampleDates(json, '2027-02-30')).toBe(0);
    expect(json.objects[0].text).toBe('17.03.2026');
  });
});
