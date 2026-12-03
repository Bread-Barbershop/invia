import { DEFAULT_DESCRIPTION, SERVICE_NAME } from '@/shared/config/seo';
import { isShowcaseIndexable } from '@/shared/data/showcaseIndexable';
import {
  getShowcaseInvitation,
  SHOWCASE_CATEGORY_LABELS,
} from '@/shared/data/showcaseInvitations';
import { getShowcaseOriginalTemplate } from '@/shared/data/showcaseOriginalTemplates';

import type { Metadata } from 'next';

/**
 * 공유 카드(카카오톡·슬랙·X)가 잘라 쓰기 좋은 1.91:1 비율.
 * `/showcase/[id]/cover`가 이 크기로 썸네일을 다시 그린다.
 */
export const SHOWCASE_OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

/**
 * 검색 결과에 열지 않은 템플릿의 로봇 지시.
 * `follow`는 남겨 두어 이 페이지에서 이어지는 링크(상단 헤더·제작 링크)는 따라가게 한다.
 */
export const SHOWCASE_ROBOTS: Metadata['robots'] = {
  index: false,
  follow: true,
};

/**
 * 템플릿을 찾지 못한 주소에서는 루트 레이아웃의 기본 제목·OG를 그대로 쓰도록
 * 비워 둔다. `openGraph`를 지정하지 않으면 상위 메타데이터가 유지된다.
 */
export const SHOWCASE_FALLBACK_METADATA: Metadata = {
  title: '초대장 미리보기',
  description: DEFAULT_DESCRIPTION,
  robots: SHOWCASE_ROBOTS,
};

/** 템플릿별 공유 카드 이미지 주소. 카카오톡이 webp를 읽지 못해 JPEG로 변환해 준다. */
export function getShowcaseCoverImagePath(id: string) {
  return `/showcase/${encodeURIComponent(id)}/cover`;
}

function categoryLabel(type: string) {
  const labels: Record<string, string> = SHOWCASE_CATEGORY_LABELS;
  return labels[type] ?? '모바일';
}

/**
 * 공유 카드 제목. 템플릿 이름에 이미 카테고리('프리즘 광학 세미나', '브릭 시티 웨딩')나
 * '초대'가 들어 있으면 같은 말을 두 번 쓰지 않는다.
 */
function showcaseTitle(name: string, label: string) {
  if (name.endsWith('초대')) return `${name}장`;
  const base = name.includes(label) ? name : `${name} ${label}`;
  return `${base} 초대장`;
}

/**
 * `/showcase/[id]` 한 장의 메타데이터.
 * 템플릿마다 제목·설명·공유 이미지가 달라져, 링크를 공유했을 때 어떤 템플릿인지 보인다.
 */
export function buildShowcaseMetadata(id: string): Metadata {
  const design = getShowcaseInvitation(id);
  const template = getShowcaseOriginalTemplate(id);
  if (!design || !template) return SHOWCASE_FALLBACK_METADATA;

  const label = categoryLabel(design.type);
  const title = showcaseTitle(design.name, label);
  const description = `${design.description} · 인비아 ${label} 초대장 템플릿`;
  const image = {
    url: getShowcaseCoverImagePath(design.id),
    width: SHOWCASE_OG_IMAGE_SIZE.width,
    height: SHOWCASE_OG_IMAGE_SIZE.height,
    alt: `${title} 표지`,
  };

  return {
    title,
    description,
    // 대표 템플릿만 색인을 열고, 나머지는 중복 문서를 만들지 않도록 계속 막는다.
    ...(isShowcaseIndexable(design.id) ? {} : { robots: SHOWCASE_ROBOTS }),
    alternates: {
      canonical: `/showcase/${design.id}`,
    },
    openGraph: {
      type: 'website',
      siteName: SERVICE_NAME,
      locale: 'ko_KR',
      url: `/showcase/${design.id}`,
      title,
      description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image.url],
    },
  };
}
