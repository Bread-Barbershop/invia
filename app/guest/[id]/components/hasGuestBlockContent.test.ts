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
