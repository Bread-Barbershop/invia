import { DEFAULT_OG_IMAGE_PATH, SERVICE_NAME } from './seo';

import type { Metadata } from 'next';

/**
 * 페이지 공유 카드의 기본 이미지.
 * 페이지마다 다른 표지가 없으면 브랜드 OG 이미지를 그대로 쓴다.
 */
const SHARED_OG_IMAGE = {
  url: DEFAULT_OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  alt: SERVICE_NAME,
} as const;

type PageMetadataOptions = {
  /** <title>에 들어갈 페이지 이름. 레이아웃이 `| 인비아(Invia)`를 붙인다. */
  title: string;
  /** 공유 카드(og:title)에 쓸 전체 제목. */
  socialTitle: string;
  description: string;
  /** 사이트 루트 기준 경로. canonical·og:url에 함께 쓴다. */
  path: string;
};

/**
 * `/gallery`·`/faq`·`/policy`처럼 한 페이지가 직접 메타데이터를 갖는 화면용.
 *
 * `openGraph`나 `twitter`를 일부만 지정하면 지정하지 않은 값이 루트 레이아웃(홈) 값으로
 * 채워져 `og:url`이 `https://invia.co.kr`로, `twitter:title`이 홈 제목으로 노출되는 문제가
 * 있었다. 한 곳에서 전부 채워 페이지마다 자기 값만 쓰도록 한다.
 */
export function buildPageMetadata({
  title,
  socialTitle,
  description,
  path,
}: PageMetadataOptions): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: 'website',
      siteName: SERVICE_NAME,
      locale: 'ko_KR',
      url: path,
      title: socialTitle,
      description,
      images: [SHARED_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [SHARED_OG_IMAGE.url],
    },
  };
}
