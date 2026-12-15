import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { buildShowcaseMetadata } from '@/app/showcase/[id]/showcaseMetadata';
import { SITE_URL } from '@/shared/config/seo';
import {
  isShowcaseIndexable,
  SHOWCASE_INDEXABLE_IDS,
} from '@/shared/data/showcaseIndexable';
import { SHOWCASE_INVITATIONS } from '@/shared/data/showcaseInvitations';

import { metadata as faqMetadata } from '@/app/faq/page';
import { metadata as galleryMetadata } from '@/app/gallery/page';
import { metadata as policyMetadata } from '@/app/policy/page';
import { metadata as weddingMetadata } from '@/app/wedding/page';

jest.mock('@/features/session/components/DashboardShell', () => () => null);

/**
 * sitemap · robots.txt · 페이지 메타데이터(robots/canonical/og:url) 정합성.
 *
 * 정책(PR #642, 2026-12-03 네이버 기술 SEO P0):
 * - 쇼케이스는 대표 템플릿 allowlist(`SHOWCASE_INDEXABLE_IDS`)만 색인하고
 *   나머지는 `noindex, follow`로 둔다. sitemap도 같은 allowlist에서 파생된다.
 * - 갤러리 필터 주소(`/gallery?category=...`, `?q=...`)는 별도 문서로 열지 않고
 *   canonical·og:url을 `/gallery`로 통합한다.
 *
 * 각 파일이 같은 상수를 우연히 공유하는 데 기대지 않고, 세 산출물이
 * 서로 어긋나면 이 테스트가 실패하도록 교차 검증한다.
 */
describe('SEO 정합성 (sitemap ↔ robots ↔ canonical)', () => {
  const sitemapUrls = sitemap().map(entry => entry.url);
  const sitemapUrlSet = new Set(sitemapUrls);

  const staticPages = [
    { path: '/gallery', metadata: galleryMetadata },
    { path: '/faq', metadata: faqMetadata },
    { path: '/policy', metadata: policyMetadata },
    { path: '/wedding', metadata: weddingMetadata },
  ];

  it('sitemap URL 집합은 정적 공개 페이지 + allowlist 쇼케이스와 정확히 같다', () => {
    const expected = new Set([
      SITE_URL,
      ...staticPages.map(page => `${SITE_URL}${page.path}`),
      ...SHOWCASE_INDEXABLE_IDS.map(id => `${SITE_URL}/showcase/${id}`),
    ]);

    expect(sitemapUrlSet).toEqual(expected);
    // 중복·쿼리 주소(필터 주소)가 sitemap에 자기 주소로 남지 않는다.
    expect(sitemapUrls).toHaveLength(expected.size);
    sitemapUrls.forEach(url => {
      expect(url).not.toContain('?');
    });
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

  it('갤러리 canonical·og:url은 필터 쿼리와 무관하게 /gallery로 통합된다', () => {
    // 메타데이터는 searchParams를 받지 않는 고정값이라
    // ?category=... / ?q=... 로 들어와도 자기 주소가 남지 않는다.
    expect(galleryMetadata.alternates?.canonical).toBe('/gallery');
    expect(galleryMetadata.openGraph?.url).toBe('/gallery');
    expect(String(galleryMetadata.alternates?.canonical)).not.toContain('?');
    expect(String(galleryMetadata.openGraph?.url)).not.toContain('?');
    sitemapUrls.forEach(url => {
      expect(url).not.toContain('/gallery?');
    });
  });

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
