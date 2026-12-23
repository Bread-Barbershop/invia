import { Suspense, type CSSProperties } from 'react';

import DashboardShell from '@/features/session/components/DashboardShell';
import homeBackgroundImage from '@/shared/assets/images/home/home-background.webp';
import { buildPageMetadata } from '@/shared/config/pageMetadata';
import { SERVICE_NAME } from '@/shared/config/seo';

import {
  isGalleryCategoryValue,
  type GalleryCategoryValue,
} from './components/galleryCategories';
import GalleryCategoryTabs from './components/GalleryCategoryTabs';
import GallerySearchBar from './components/GallerySearchBar';
import {
  readGalleryFilters,
  PICKS_PARAM,
} from './components/gallerySearchParams';
import {
  GALLERY_SEO_CONTENT,
  type GallerySeoContent,
} from './components/gallerySeo';
import GalleryTemplateGrid from './components/GalleryTemplateGrid';
import GalleryTemplateIndex from './components/GalleryTemplateIndex';
import GalleryTitleBox from './components/GalleryTitleBox';

import type { Metadata } from 'next';

const DEFAULT_GALLERY_CONTENT: GallerySeoContent = {
  title: '무료 모바일 초대장 만들기',
  heading: '초대장 갤러리',
  description:
    '청첩장·돌잔치·생일·세미나 등 다양한 초대장 디자인을 미리 보고 원하는 템플릿으로 바로 시작하세요.',
  intro: '다양한 디자인을 둘러보고 원하는 초대장으로 시작할 수 있어요.',
};

type GallerySearchParams = Record<string, string | string[] | undefined>;

function readPageFilters(params: GallerySearchParams) {
  return readGalleryFilters(name => {
    const value = params[name];
    return Array.isArray(value) ? value[0] : value;
  });
}

function readGalleryPage(params: GallerySearchParams) {
  const { category, query } = readPageFilters(params);
  const seoCategory: GalleryCategoryValue | undefined = isGalleryCategoryValue(
    category
  )
    ? category
    : undefined;

  const content =
    (seoCategory && GALLERY_SEO_CONTENT[seoCategory]) ??
    DEFAULT_GALLERY_CONTENT;

  return {
    category,
    query,
    seoCategory,
    content,
  };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<GallerySearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const { category, query, seoCategory, content } = readGalleryPage(params);
  const isCollection = params[PICKS_PARAM] !== undefined;
  const pageMetadata = buildPageMetadata({
    title: content.title,
    socialTitle: `${content.title} | ${SERVICE_NAME}`,
    description: content.description,
    path: seoCategory ? `/gallery?category=${seoCategory}` : '/gallery',
  });
  const invalidCategory = category !== 'all' && !seoCategory;

  return query || invalidCategory || isCollection
    ? { ...pageMetadata, robots: { index: false, follow: true } }
    : pageMetadata;
}

const curtainStyle = {
  '--gallery-background': `url(${homeBackgroundImage.src})`,
} as CSSProperties;

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { category, query, seoCategory, content } = readGalleryPage(params);
  const isCollection = params[PICKS_PARAM] !== undefined;
  const showTemplateIndex =
    !isCollection && !query && (category === 'all' || !!seoCategory);

  return (
    <DashboardShell>
      <div
        data-gallery-scroll
        className={`fixed inset-x-0 bottom-10 top-14 overflow-y-auto overflow-x-hidden px-5 pb-24 motion-safe:scroll-smooth xl:px-10 ${isCollection ? '' : 'xl:pt-[20vh]'} [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/20 [&::-webkit-scrollbar-track]:bg-transparent`}
      >
        {!isCollection && (
          <>
            <GalleryTitleBox
              heading={content.heading}
              description={content.intro}
            />

            <section className="relative z-20 flex justify-start pb-1 xl:mt-6 xl:py-0 xl:sticky xl:top-[max(-154px,-20vh)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -inset-x-5 bg-[#fcfcfc]/[.97] xl:-inset-x-10 xl:-top-60 xl:-bottom-6 xl:bg-transparent xl:bg-fixed xl:bg-cover xl:bg-center xl:bg-no-repeat xl:[background-image:var(--gallery-background)]"
                style={curtainStyle}
              />
              <div className="relative z-10 flex w-full min-w-0 flex-col xl:flex-row xl:items-center xl:gap-4">
                <Suspense fallback={null}>
                  <GalleryCategoryTabs />
                </Suspense>
                <Suspense fallback={null}>
                  <GallerySearchBar />
                </Suspense>
              </div>
            </section>
          </>
        )}

        <Suspense fallback={null}>
          <GalleryTemplateGrid />
        </Suspense>

        {/* 전체 및 분류별 템플릿 이름과 상세 링크를 서버 렌더링한다. */}
        {showTemplateIndex && <GalleryTemplateIndex category={seoCategory} />}
      </div>
    </DashboardShell>
  );
}
