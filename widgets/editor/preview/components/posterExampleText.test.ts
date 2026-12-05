import { readFileSync } from 'node:fs';
import path from 'node:path';

import { INVITATION_TEMPLATES } from '@/shared/data/invitationTemplates/catalog';

import { getPosterExampleText } from './posterExampleText';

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
