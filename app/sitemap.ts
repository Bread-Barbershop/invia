import {
  CONTENT_UPDATED_AT,
  SHOWCASE_CONTENT_UPDATED_AT,
  SITE_URL,
} from '@/shared/config/seo';
import { getShowcaseIndexableEntries } from '@/shared/data/showcaseIndexable';

import type { MetadataRoute } from 'next';

/**
 * 사이트맵.
 *
 * - 대표 페이지와 검색에 연 대표 템플릿(`SHOWCASE_INDEXABLE_IDS`).
 * - `lastmod`는 실제 내용을 고친 날을 쓴다.
 * - 카테고리(`/gallery?category=...`)는 `/gallery`의 canonical로 모으므로 넣지 않는다.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pageUpdatedAt = new Date(CONTENT_UPDATED_AT);
  const weddingContentUpdatedAt = new Date('2026-12-15');
  const showcaseUpdatedAt = new Date(SHOWCASE_CONTENT_UPDATED_AT);

  const pages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: weddingContentUpdatedAt,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/wedding`,
      lastModified: weddingContentUpdatedAt,
    },
    {
      url: `${SITE_URL}/gallery`,
      lastModified: weddingContentUpdatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified: pageUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/policy`,
      lastModified: pageUpdatedAt,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
  ];

  const showcases: MetadataRoute.Sitemap = getShowcaseIndexableEntries().map(
    design => ({
      url: `${SITE_URL}/showcase/${design.id}`,
      lastModified: showcaseUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    })
  );

  return [...pages, ...showcases];
}
