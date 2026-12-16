import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/privacy', destination: '/policy', permanent: true },
      { source: '/create', destination: '/editor', permanent: true },
      {
        source: '/wedding',
        destination: '/gallery?category=wedding',
        permanent: true,
      },
    ];
  },

  async rewrites() {
    // 기존 초대장에 저장된 파일 경로도 새 포맷으로 제공한다.
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        {
          source: '/templates/thumbnails/:name.png',
          destination: '/templates/thumbnails/:name.webp',
        },
        {
          source: '/font/:name(NotoSansKR-Variable|NotoSerifKR-Variable).ttf',
          destination: '/font/:name.woff2',
        },
      ],
    };
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'drive.google.com',
      },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
    minimumCacheTTL: 31536000,
  },

  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
};

export default nextConfig;
