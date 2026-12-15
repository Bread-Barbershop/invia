import Link from 'next/link';
import { Suspense, type CSSProperties } from 'react';

import DashboardShell from '@/features/session/components/DashboardShell';
import homeBackgroundImage from '@/shared/assets/images/home/home-background.png';
import { buildPageMetadata } from '@/shared/config/pageMetadata';

import GalleryCategoryTabs from './components/GalleryCategoryTabs';
import GallerySearchBar from './components/GallerySearchBar';
import { readGalleryFilters } from './components/gallerySearchParams';
import GalleryTemplateGrid from './components/GalleryTemplateGrid';
import GalleryTemplateIndex from './components/GalleryTemplateIndex';
import GalleryTitleBox from './components/GalleryTitleBox';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata({
  title: '초대장 갤러리',
  socialTitle: '초대장 갤러리 | 인비아(Invia)',
  description:
    '청첩장·돌잔치·생일·세미나 등 초대장 디자인 60여 종을 미리 보고 원하는 템플릿으로 바로 시작하세요.',
  path: '/gallery',
});

const curtainStyle = {
  '--gallery-background': `url(${homeBackgroundImage.src})`,
} as CSSProperties;

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { category, query } = readGalleryFilters(name => {
    const value = params[name];
    return Array.isArray(value) ? value[0] : value;
  });
  const showTemplateIndex = category === 'all' && !query;

  return (
    <DashboardShell>
      <div
        data-gallery-scroll
        className="fixed inset-x-0 bottom-10 top-14 overflow-y-auto overflow-x-hidden px-5 pb-24 motion-safe:scroll-smooth xl:px-10 xl:pt-[20vh] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/20 [&::-webkit-scrollbar-track]:bg-transparent"
      >
        <GalleryTitleBox />
        <Link
          href="/wedding"
          className="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-text-plain underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 xl:mt-3 xl:text-base"
        >
          무료 모바일 청첩장 만들기
        </Link>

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

        <Suspense fallback={null}>
          <GalleryTemplateGrid />
        </Suspense>

        {/* 기본 갤러리에 서버 렌더 상세 링크를 제공한다. */}
        {showTemplateIndex && <GalleryTemplateIndex />}
      </div>
    </DashboardShell>
  );
}
