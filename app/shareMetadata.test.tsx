import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';

import { metadata as homeMetadata } from './(home)/page';
import { metadata as rootMetadata } from './layout';
import { generateMetadata } from './showcase/[id]/page';

jest.mock('@vercel/analytics/next', () => ({ Analytics: () => null }));
jest.mock('@vercel/speed-insights/next', () => ({ SpeedInsights: () => null }));
jest.mock('@/features/monitoring/ClarityInit', () => () => null);
jest.mock('@/features/session/components/DashboardShell', () => () => null);
jest.mock(
  '@/features/showcase/components/ShowcasePreviewProvider',
  () => () => null
);
jest.mock('./(home)/components/Cta', () => () => null);
jest.mock('./(home)/components/HomeShowcaseCarousel', () => () => null);
jest.mock('./(home)/components/MobileHomeHero', () => () => null);
jest.mock('./showcase/[id]/ShowcaseDocument', () => () => null);

describe('공유 메타데이터', () => {
  it('홈 주소는 공통 브랜드 OG 이미지를 사용한다', () => {
    expect(homeMetadata.alternates?.canonical).toBe('/');
    expect(rootMetadata.metadataBase?.href).toBe('https://invia.co.kr/');
    expect(homeMetadata.openGraph ?? rootMetadata.openGraph).toMatchObject({
      url: '/',
      images: [{ url: '/opengraph-image.png', width: 1200, height: 630 }],
    });
    expect(homeMetadata.twitter ?? rootMetadata.twitter).toMatchObject({
      card: 'summary_large_image',
      images: ['/opengraph-image.png'],
    });
  });

  it('각 쇼케이스 주소는 해당 템플릿의 공유 카드로 연결된다', async () => {
    for (const design of SHOWCASE_INVITATIONS) {
      const metadata = await generateMetadata({
        params: Promise.resolve({ id: design.id }),
      });

      expect(metadata.openGraph).toMatchObject({
        url: `/showcase/${design.id}`,
        title: expect.stringContaining(design.name),
        images: [
          { url: `/showcase/${design.id}/cover`, width: 1200, height: 630 },
        ],
      });
    }
  });
});
