import {
  CONTENT_UPDATED_AT,
  SHOWCASE_CONTENT_UPDATED_AT,
  SITE_URL,
} from '@/shared/config/seo';
import { getShowcaseIndexableEntries } from '@/shared/data/showcaseIndexable';

import { GALLERY_CATEGORIES } from './gallery/components/galleryCategories';

import type { MetadataRoute } from 'next';

/**
 * 사이트맵.
 *
 * - 대표 페이지, 갤러리 분류, 검색에 연 대표 템플릿(`SHOWCASE_INDEXABLE_IDS`).
 * - `lastmod`는 실제 내용을 고친 날을 쓴다.
 * - 검색어 등 임의 필터 주소는 넣지 않는다.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pageUpdatedAt = new Date(CONTENT_UPDATED_AT);
  const faqAndPolicyUpdatedAt = new Date('2026-12-03');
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
      lastModified: faqAndPolicyUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/policy`,
      lastModified: faqAndPolicyUpdatedAt,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
  ];

  const galleryCategories: MetadataRoute.Sitemap = GALLERY_CATEGORIES.filter(
    category => category.value !== 'all'
  ).map(category => ({
    url: `${SITE_URL}/gallery?category=${category.value}`,
    lastModified: pageUpdatedAt,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const showcases: MetadataRoute.Sitemap = getShowcaseIndexableEntries().map(
    design => ({
      url: `${SITE_URL}/showcase/${design.id}`,
      lastModified: showcaseUpdatedAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    })
  );

  return [...pages, ...galleryCategories, ...showcases];
}
