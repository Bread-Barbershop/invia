import { buildPageMetadata } from './pageMetadata';

const page = buildPageMetadata({
  title: '초대장 갤러리',
  socialTitle: '초대장 갤러리 | 인비아(Invia)',
  description: '설명',
  path: '/gallery',
});

describe('페이지별 메타데이터', () => {
  it('og:url·canonical이 홈이 아니라 그 페이지를 가리킨다', () => {
    expect(page.alternates?.canonical).toBe('/gallery');
    expect(page.openGraph?.url).toBe('/gallery');
  });

  it('twitter 카드도 그 페이지 값으로 채운다(홈 값 상속 금지)', () => {
    expect(page.twitter).toEqual({
      card: 'summary_large_image',
      title: '초대장 갤러리 | 인비아(Invia)',
      description: '설명',
      images: ['/opengraph-image.png'],
    });
  });

  it('공유 카드에 사이트 이름·로캘·브랜드 이미지를 함께 넣는다', () => {
    expect(page.openGraph).toMatchObject({
      siteName: '인비아(Invia)',
      locale: 'ko_KR',
      images: [{ url: '/opengraph-image.png', width: 1200, height: 630 }],
    });
  });
});
