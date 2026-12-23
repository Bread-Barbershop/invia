import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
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

import './styles/globals.css';

const inter = localFont({
  src: '../public/font/InterVariable.woff2',
  display: 'swap',
  variable: '--inter',
  weight: '100 900',
  preload: false,
});

const lineSeedKr = localFont({
  src: [
    {
      path: '../public/font/LINESeedKR/LINESeedKR-Th.woff2',
      weight: '300',
      style: 'normal',
    },
    {
      path: '../public/font/LINESeedKR/LINESeedKR-Rg.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../public/font/LINESeedKR/LINESeedKR-Bd.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--line-seed-kr',
  // 본문(LINESeedKR)은 초대장 일부 블록(font-serif·font-lineseed)에서만 쓰이므로
  // 전 화면 <link rel=preload>로 1.31MB를 미리 받지 않고, 실제로 쓰는 화면에서만 내려받는다.
  preload: false,
});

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
  // Pretendard는 2MB라서 next/font의 기본 선로딩(높은 순위)을 쓰면 첫 화면 사진과
  // 스타일이 밀린다. 미리 받되 순위를 낮춘다. 글꼴 선언은 globals.css에 있다.
  preload('/font/PretendardVariable.woff2', {
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
    fetchPriority: 'low',
  });

  return (
    <html
      lang="ko"
      className={`${inter.variable} ${lineSeedKr.variable}`}
      suppressHydrationWarning
    >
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
