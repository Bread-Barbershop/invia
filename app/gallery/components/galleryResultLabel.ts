import { withParticle } from '@/shared/utils/koreanParticle';

import { galleryCategoryLabel } from './galleryCategories';

export type GalleryFilterSummary = {
  category: string;
  query: string;
};

/**
 * 지금 결과가 어느 분류인지 나타내는 말. (예: '생일 분류')
 */
export function galleryResultScope({ category }: Pick<
  GalleryFilterSummary,
  'category'
>): string {
  const categoryLabel = galleryCategoryLabel(category);
  return categoryLabel ? `${categoryLabel} 분류` : '';
}

/**
 * 결과 수 안내 문구.
 * 분류로 좁혀 놓고 검색하면, 그 범위 안에서 찾았다는 것을 함께 알려 준다.
 */
export function galleryResultCountLabel(
  { category, query }: GalleryFilterSummary,
  count: number
): string {
  const scope = galleryResultScope({ category });
  if (query) {
    const prefix = scope ? `${scope}에서 ` : '';
    return `${prefix}‘${query}’ 검색 결과 ${count}개 템플릿`;
  }
  return scope ? `${scope} 템플릿 ${count}개` : `총 ${count}개 템플릿`;
}

/**
 * 검색 결과가 없을 때 보여 줄 문장.
 */
export function galleryNoSearchResultMessage({
  category,
  query,
}: GalleryFilterSummary): string {
  const scope = galleryResultScope({ category });
  const subject = scope ? `${scope}에는 ` : '';
  return `${subject}${withParticle(`‘${query}’`, '과', '와', '와')} 맞는 템플릿이 없어요.`;
}
