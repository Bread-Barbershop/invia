import { hasGuestBlockContent } from './hasGuestBlockContent';

import type { GuestBlock } from '../types/guestTypes';

const rsvpBlock = (formUrl: string): GuestBlock => ({
  id: 'rsvp-block',
  type: 'wedding',
  component: 'rsvp',
  props: { title: '참석 여부 안내', formUrl },
});

describe('hasGuestBlockContent 참석 여부 하객 렌더 경로', () => {
  it('응답 링크가 없으면 하객 화면에서 블록을 숨긴다', () => {
    expect(hasGuestBlockContent(rsvpBlock(''))).toBe(false);
  });

  it('유효하지 않은 응답 링크면 하객 화면에서 블록을 숨긴다', () => {
    expect(
      hasGuestBlockContent(
        rsvpBlock('https://docs.google.com/forms/d/example/edit')
      )
    ).toBe(false);
  });

  it('유효한 응답 링크가 있으면 하객 화면에 블록을 표시한다', () => {
    expect(hasGuestBlockContent(rsvpBlock('https://forms.gle/sample'))).toBe(
      true
    );
  });
});

const block = (component: string, props: Record<string, unknown>): GuestBlock =>
  ({ id: `${component}-block`, type: 'wedding', component, props }) as GuestBlock;

describe('hasGuestBlockContent 빈 블록 하객 숨김 규칙', () => {
  it.each([
    ['gallery', { title: '갤러리', images: [] }],
    ['gallery', { title: '갤러리', images: ['  '] }],
    ['video', { title: '동영상', videoUrl: '', image: [] }],
    [
      'faq',
      {
        title: '자주 묻는 질문',
        items: [{ question: '식사는 언제부터 가능한가요?', answer: '' }],
      },
    ],
    ['afterParty', { title: '피로연', description: '', venue: '', address: '' }],
    ['transportation', { title: '오시는 길 안내', subwayLine: '', busRoutes: '' }],
    ['myFamilyWedding', { groomFamily: [], brideFamily: [{ name: ' ' }] }],
  ])('%s 내용이 비면 하객 화면에서 숨긴다', (component, props) => {
    expect(hasGuestBlockContent(block(component, props))).toBe(false);
  });

  it.each([
    ['gallery', { images: ['https://example.com/a.jpg'] }],
    ['video', { videoUrl: 'https://example.com/v', image: [] }],
    ['faq', { items: [{ question: '주차는?', answer: '가능합니다.' }] }],
    ['afterParty', { venue: '연회장' }],
    ['transportation', { subwayStation: '강남역' }],
    ['myFamilyWedding', { groomFamily: [{ relation: '부', name: '홍길동' }] }],
  ])('%s 내용이 있으면 하객 화면에 표시한다', (component, props) => {
    expect(hasGuestBlockContent(block(component, props))).toBe(true);
  });
});
