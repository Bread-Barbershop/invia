import DashboardShell from '@/features/session/components/DashboardShell';
import ShowcasePreviewProvider from '@/features/showcase/components/ShowcasePreviewProvider';
import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';

import Cta from './components/Cta';
import { HOME_HERO_BOTTOM_STYLE } from './components/homeHeroLayout';
import HomeShowcaseCarousel from './components/HomeShowcaseCarousel';
import MobileHomeHero from './components/MobileHomeHero';
import { getShuffledShowcaseItems } from './components/showcaseItems';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

export default function Home() {
  const showcaseItems = getShuffledShowcaseItems();

  return (
    <ShowcasePreviewProvider>
      <div className="min-[1340px]:hidden" data-home-variant="mobile">
        <MobileHomeHero />
      </div>

      <div className="hidden min-[1340px]:block" data-home-variant="desktop">
        <DashboardShell publicPage minimumWidth={DESKTOP_CONTENT_MIN_WIDTH}>
          {/* 마퀴 카드 윗변보다 위에 고정해 카드 클릭을 덮지 않는다. (NEW-22) */}
          <div
            className="pointer-events-none fixed z-10"
            style={{ left: '2.5rem', bottom: HOME_HERO_BOTTOM_STYLE }}
          >
            <Cta />
          </div>
          <HomeShowcaseCarousel items={showcaseItems} />
        </DashboardShell>
      </div>
    </ShowcasePreviewProvider>
  );
}
