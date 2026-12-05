import { withParticle } from '@/shared/utils/koreanParticle';

import { galleryCategoryLabel } from './galleryCategories';

export type GalleryFilterSummary = {
  category: string;
  query: string;
  largePrintOnly: boolean;
};

/**
 * 지금 결과가 어디까지 좁혀졌는지 나타내는 말. (예: '생일 분류 큰 글씨')
 * 분류·큰 글씨 필터가 모두 꺼져 있으면 빈 문자열이다.
 */
export function galleryResultScope({
  category,
  largePrintOnly,
}: Pick<
  GalleryFilterSummary,
  'category' | 'largePrintOnly'
>): string {
  const parts: string[] = [];
  const categoryLabel = galleryCategoryLabel(category);
  if (categoryLabel) parts.push(`${categoryLabel} 분류`);
  if (largePrintOnly) parts.push('큰 글씨');
  return parts.join(' ');
}

/**
 * 결과 수 안내 문구.
 * 분류나 큰 글씨 필터로 좁혀 놓고 검색하면, 그 범위 안에서 찾았다는 것을 함께 알려 준다.
 */
export function galleryResultCountLabel(
  { category, query, largePrintOnly }: GalleryFilterSummary,
  count: number
): string {
  const scope = galleryResultScope({ category, largePrintOnly });
  if (query) {
    const prefix = scope ? `${scope}에서 ` : '';
    return `${prefix}‘${query}’ 검색 결과 ${count}개 템플릿`;
  }
  return scope ? `${scope} 템플릿 ${count}개` : `총 ${count}개 템플릿`;
}

/**
 * 검색 결과가 없을 때 보여 줄 문장.
 * 분류·큰 글씨 필터가 켜져 있으면 어느 범위에서 찾았는지 먼저 알려 준다.
 */
export function galleryNoSearchResultMessage({
  category,
  query,
  largePrintOnly,
}: GalleryFilterSummary): string {
  const scope = galleryResultScope({ category, largePrintOnly });
  const subject = scope ? `${scope}에는 ` : '';
  return `${subject}${withParticle(`‘${query}’`, '과', '와', '와')} 맞는 템플릿이 없어요.`;
}
