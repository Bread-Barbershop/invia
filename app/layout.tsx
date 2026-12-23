import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Metadata, Viewport } from 'next';
import { ReactNode } from 'react';
import { preload } from 'react-dom';

import { ConfirmContainer } from '@/components/molecules/confirm/ConfirmContainer';
import { ToastContainer } from '@/components/molecules/toast/ToastContainer';
import ClarityInit from '@/features/monitoring/ClarityInit';
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE_PATH,
  DEFAULT_TITLE,
  SERVICE_NAME,
  SITE_URL,
  WEBSITE_JSON_LD,
  serializeJsonLd,
} from '@/shared/config/seo';
import { fontAssetUrl } from '@/shared/fonts/fontAssets';

import './styles/globals.css';

const defaultOgImage = {
  url: DEFAULT_OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  alt: SERVICE_NAME,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SERVICE_NAME,
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SERVICE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: '/',
    siteName: SERVICE_NAME,
    images: [defaultOgImage],
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [defaultOgImage.url],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  // 첫 화면 사진과 스타일이 밀리지 않도록 2MB인 Pretendard만 낮은 순위로 미리 받는다.
  preload(fontAssetUrl('PretendardVariable.woff2'), {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
    fetchPriority: 'low',
  });

  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="antialiased font-pretendard" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(WEBSITE_JSON_LD) }}
        />
        <div id="app-root">{children}</div>
        <Analytics />
        <SpeedInsights />
        <ClarityInit />
        <ToastContainer />
        <ConfirmContainer />
      </body>
    </html>
  );
}
