import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { buildShowcaseMetadata } from '@/app/showcase/[id]/showcaseMetadata';
import { SERVICE_NAME, SITE_URL } from '@/shared/config/seo';
import {
  isShowcaseIndexable,
  SHOWCASE_INDEXABLE_IDS,
} from '@/shared/data/showcaseIndexable';
import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';
import { GALLERY_CATEGORIES } from '@/app/gallery/components/galleryCategories';
import { GALLERY_SEO_CONTENT } from '@/app/gallery/components/gallerySeo';

import { metadata as faqMetadata } from '@/app/faq/page';
import { generateMetadata as generateGalleryMetadata } from '@/app/gallery/page';
import { metadata as policyMetadata } from '@/app/policy/page';

jest.mock('server-only', () => ({}));
jest.mock('@/features/session/components/DashboardShell', () => () => null);

/**
 * sitemap · robots.txt · 페이지 메타데이터(robots/canonical/og:url) 정합성.
 *
 * 정책(PR #642, 2026-12-03 네이버 기술 SEO P0):
 * - 쇼케이스는 대표 템플릿 allowlist(`SHOWCASE_INDEXABLE_IDS`)만 색인하고
 *   나머지는 `noindex, follow`로 둔다. sitemap도 같은 allowlist에서 파생된다.
 * - 유효한 갤러리 분류는 분류별 canonical·og:url과 sitemap 주소를 쓴다.
 *   검색 결과와 잘못된 분류는 noindex로 두고 허용된 대표 주소를 사용한다.
 *
 * 각 파일이 같은 상수를 우연히 공유하는 데 기대지 않고, 세 산출물이
 * 서로 어긋나면 이 테스트가 실패하도록 교차 검증한다.
 */
describe('SEO 정합성 (sitemap ↔ robots ↔ canonical)', () => {
  const sitemapUrls = sitemap().map(entry => entry.url);
  const sitemapUrlSet = new Set(sitemapUrls);

  const staticPages = [
    { path: '/faq', metadata: faqMetadata },
    { path: '/policy', metadata: policyMetadata },
  ];

  const galleryCategoryPaths = GALLERY_CATEGORIES.filter(
    category => category.value !== 'all'
  ).map(category => `/gallery?category=${category.value}`);

  it('sitemap URL 집합은 공개 페이지, 8개 갤러리 분류, allowlist 쇼케이스와 같다', () => {
    const expected = new Set([
      SITE_URL,
      `${SITE_URL}/gallery`,
      ...staticPages.map(page => `${SITE_URL}${page.path}`),
      ...galleryCategoryPaths.map(path => `${SITE_URL}${path}`),
      ...SHOWCASE_INDEXABLE_IDS.map(id => `${SITE_URL}/showcase/${id}`),
    ]);

    expect(sitemapUrlSet).toEqual(expected);
    expect(sitemapUrls).toHaveLength(expected.size);
    const sitemapCategoryPaths = galleryCategoryPaths.map(
      path => `${SITE_URL}${path}`
    );
    sitemapUrls.forEach(url => {
      if (url.includes('?')) expect(sitemapCategoryPaths).toContain(url);
    });
    expect(sitemapUrlSet.has(`${SITE_URL}/wedding`)).toBe(false);
  });

  it('sitemap의 모든 쇼케이스는 색인 허용 + self-canonical이다', () => {
    SHOWCASE_INDEXABLE_IDS.forEach(id => {
      const metadata = buildShowcaseMetadata(id);

      expect(sitemapUrlSet.has(`${SITE_URL}/showcase/${id}`)).toBe(true);
      // robots 지시가 없거나 index를 막지 않아야 색인 대상이다.
      const robotsMeta = metadata.robots;
      const indexBlocked =
        typeof robotsMeta === 'object' &&
        robotsMeta !== null &&
        'index' in robotsMeta &&
        robotsMeta.index === false;
      expect(indexBlocked).toBe(false);
      expect(metadata.alternates?.canonical).toBe(`/showcase/${id}`);
      expect(metadata.openGraph?.url).toBe(`/showcase/${id}`);
    });
  });

  it('allowlist 밖 모든 쇼케이스는 noindex·follow + self-canonical + sitemap 미포함이다', () => {
    const closed = SHOWCASE_INVITATIONS.filter(
      design => !isShowcaseIndexable(design.id)
    );

    // 전수 검사가 실제로 닫힌 템플릿을 덮는지 확인한다(빈 집합 통과 방지).
    expect(closed.length).toBeGreaterThan(0);
    expect(closed.length + SHOWCASE_INDEXABLE_IDS.length).toBe(
      SHOWCASE_INVITATIONS.length
    );

    closed.forEach(design => {
      const metadata = buildShowcaseMetadata(design.id);

      expect(metadata.robots).toEqual({ index: false, follow: true });
      expect(metadata.alternates?.canonical).toBe(`/showcase/${design.id}`);
      expect(metadata.openGraph?.url).toBe(`/showcase/${design.id}`);
      expect(sitemapUrlSet.has(`${SITE_URL}/showcase/${design.id}`)).toBe(
        false
      );
    });
  });

  it('정적 공개 페이지의 canonical·og:url은 자기 경로이고 sitemap에도 있다', () => {
    staticPages.forEach(({ path, metadata }) => {
      expect(metadata.alternates?.canonical).toBe(path);
      expect(metadata.openGraph?.url).toBe(path);
      expect(sitemapUrlSet.has(`${SITE_URL}${path}`)).toBe(true);
    });
  });

  it('각 갤러리 분류는 고유 메타데이터와 사이트맵 canonical을 쓴다', async () => {
    const categories = GALLERY_CATEGORIES.flatMap(category =>
      category.value === 'all' ? [] : [category]
    );
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    expect(categories).toHaveLength(8);
    for (const category of categories) {
      const content = GALLERY_SEO_CONTENT[category.value];
      const metadata = await generateGalleryMetadata({
        searchParams: Promise.resolve({ category: category.value }),
      });
      const canonical = `/gallery?category=${category.value}`;
      const socialTitle = `${content.title} | ${SERVICE_NAME}`;

      expect(metadata.title).toBe(content.title);
      expect(metadata.description).toBe(content.description);
      expect(metadata.alternates?.canonical).toBe(canonical);
      expect(metadata.openGraph?.url).toBe(canonical);
      expect(metadata.openGraph?.title).toBe(socialTitle);
      expect(metadata.openGraph?.description).toBe(content.description);
      expect(metadata.twitter?.title).toBe(socialTitle);
      expect(metadata.twitter?.description).toBe(content.description);
      expect(sitemapUrlSet.has(`${SITE_URL}${canonical}`)).toBe(true);
      expect(metadata.robots).toBeUndefined();
      titles.add(content.title);
      descriptions.add(content.description);
    }

    expect(titles.size).toBe(8);
    expect(descriptions.size).toBe(8);
  });

  it('기본·전체 갤러리는 /gallery를 대표 주소로 쓴다', async () => {
    for (const searchParams of [{}, { category: 'all' }]) {
      const metadata = await generateGalleryMetadata({
        searchParams: Promise.resolve(searchParams),
      });

      expect(metadata.alternates?.canonical).toBe('/gallery');
      expect(metadata.openGraph?.url).toBe('/gallery');
      expect(metadata.robots).toBeUndefined();
    }
  });

  it('검색어는 색인에서 제외하고 대표 분류 주소와 무관한 쿼리는 메타데이터에 넣지 않는다', async () => {
    const searchMetadata = await generateGalleryMetadata({
      searchParams: Promise.resolve({
        category: 'wedding',
        q: '정원',
        source: 'shared',
        utm_campaign: 'spring',
      }),
    });

    expect(searchMetadata.robots).toEqual({ index: false, follow: true });
    expect(searchMetadata.alternates?.canonical).toBe('/gallery?category=wedding');
    expect(searchMetadata.openGraph?.url).toBe('/gallery?category=wedding');
    expect(JSON.stringify(searchMetadata)).not.toContain('정원');
    expect(JSON.stringify(searchMetadata)).not.toContain('shared');
    expect(JSON.stringify(searchMetadata)).not.toContain('spring');
  });

  it.each([
    { category: 'unknown' },
    { category: 'constructor' },
    { category: ['constructor', 'wedding'] },
  ])(
    '모르는 분류 값은 예외 없이 noindex·follow와 /gallery로 정규화한다 (%j)',
    async searchParams => {
      const metadata = await generateGalleryMetadata({
        searchParams: Promise.resolve(searchParams),
      });

      expect(metadata.robots).toEqual({ index: false, follow: true });
      expect(metadata.alternates?.canonical).toBe('/gallery');
      expect(metadata.openGraph?.url).toBe('/gallery');
    }
  );

  it('robots.txt disallow에 공개 색인 대상 경로가 없고 sitemap을 선언한다', () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    const disallowed = rules.flatMap(rule => {
      const value = rule.disallow;
      if (!value) return [];
      return Array.isArray(value) ? value : [value];
    });

    const indexablePaths = [
      '/',
      '/gallery',
      ...galleryCategoryPaths,
      ...staticPages.map(page => page.path),
      ...SHOWCASE_INDEXABLE_IDS.map(id => `/showcase/${id}`),
    ];
    indexablePaths.forEach(path => {
      disallowed.forEach(blocked => {
        // Disallow 접두사가 색인 대상 경로를 덮으면 noindex 메타를
        // 읽지 못하게 되는 상충이 생긴다.
        expect(path.startsWith(blocked)).toBe(false);
      });
    });

    expect(result.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
