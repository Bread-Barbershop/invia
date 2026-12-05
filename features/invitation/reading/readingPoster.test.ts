import { getShowcaseInvitation } from '@/shared/data/showcaseInvitations';

import { readingFontSize, showcaseReadingPoster } from './readingPoster';

describe('큰 글씨 표지', () => {
  it('공식 웨딩 표지에 보이는 날짜와 이름을 본문 예시보다 우선한다', () => {
    const design = getShowcaseInvitation('showcase-0')!;
    expect(showcaseReadingPoster(design)).toMatchObject({
      title: '민성 · 아현',
      date: '8th August 2026 · 3:00 PM',
    });
  });

  it('첫돌 우체국의 편지 수신인, 보낸 가족, 일시와 장소를 잇는다', () => {
    const design = getShowcaseInvitation('showcase-31')!;
    expect(showcaseReadingPoster(design)).toMatchObject({
      date: '2027.05.15 · 12:30',
      venue: '서울중앙우체국',
      recipient: '민준이를 사랑해 주신 분께',
      sender: '민준이네 가족',
    });
  });

  it('이미 크게 작성된 본문을 줄이지 않는다', () => {
    expect(readingFontSize('14px', 20)).toBe('20px');
    expect(readingFontSize('24px', 20)).toBe('29px');
  });
});
