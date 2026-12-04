import {
  CONTENT_UPDATED_AT,
  SHOWCASE_CONTENT_UPDATED_AT,
  SHOWCASE_LAST_MODIFIED,
  SITE_URL,
} from '@/shared/config/seo';
import { getShowcaseIndexableEntries } from '@/shared/data/showcaseIndexable';

import type { MetadataRoute } from 'next';

/**
 * 사이트맵.
 *
 * - 대표 페이지 4개 + 검색에 연 대표 템플릿(`SHOWCASE_INDEXABLE_IDS`).
 * - `lastmod`는 빌드 시각이 아니라 실제 내용을 고친 날(`CONTENT_UPDATED_AT`)을 쓰고,
 *   나중에 발행한 대표 템플릿은 `SHOWCASE_LAST_MODIFIED`의 날짜를 쓴다.
 * - 카테고리(`/gallery?category=...`)는 `/gallery`의 canonical로 모으므로 넣지 않는다.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pageUpdatedAt = new Date(CONTENT_UPDATED_AT);
  const showcaseUpdatedAt = new Date(SHOWCASE_CONTENT_UPDATED_AT);

  const pages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: pageUpdatedAt,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/gallery`,
      lastModified: pageUpdatedAt,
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
      lastModified: new Date(
        SHOWCASE_LAST_MODIFIED[design.id] ?? showcaseUpdatedAt
      ),
      changeFrequency: 'monthly',
      priority: 0.6,
    })
  );

  return [...pages, ...showcases];
}
