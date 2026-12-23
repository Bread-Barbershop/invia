import type { NextConfig } from 'next';

import legacyImages from './infra/template-media/legacy-images.json';
import { SHOWCASE_ORIGINAL_TEMPLATES } from './shared/data/showcaseOriginalTemplates';
import fontFiles from './shared/fonts/fontFiles.json';
import {
  TEMPLATE_MEDIA_ORIGIN,
  templateImageUrl,
} from './shared/utils/media/templateMedia';

const showcasePosterAssets = Array.from(
  new Set(
    Object.values(SHOWCASE_ORIGINAL_TEMPLATES).map(
      template => `./public${template.jsonUrl}`
    )
  )
);
const showcasePosterExcludes = [
  './public/audio/**',
  './public/samples/**',
  './public/assets/**',
  './public/templates/thumbnails/**',
  './public/templates/manifest.json',
  './public/font/**',
  './public/images/**',
  './public/templates/artwork/**',
];

const nextConfig: NextConfig = {
  serverExternalPackages: ['@napi-rs/canvas'],
  outputFileTracingIncludes: {
    '/showcase/*/poster': showcasePosterAssets,
    '/showcase/*/cover': showcasePosterAssets,
  },
  outputFileTracingExcludes: {
    '/showcase/*/poster': showcasePosterExcludes,
    '/showcase/*/cover': showcasePosterExcludes,
  },
  async redirects() {
    return [
      // 과거 초대장과 이전 배포의 CSS에 남은 파일명도 지원한다.
      ...Object.entries({
        ...fontFiles,
        'NotoSansKR-Variable.ttf': fontFiles['NotoSansKR-Variable.woff2'],
        'NotoSerifKR-Variable.ttf': fontFiles['NotoSerifKR-Variable.woff2'],
        'NotoSerifKR-Italic-Variable.ttf':
          fontFiles['NotoSerifKR-Variable.woff2'],
      }).map(([name, key]) => ({
        source: '/font/' + name,
        destination: TEMPLATE_MEDIA_ORIGIN + '/fonts/' + key,
        permanent: false,
      })),
      // 기존 초대장에 저장된 로컬 사진 경로를 보존한다.
      ...Object.entries(legacyImages).map(([source, filename]) => ({
        source: encodeURI(source),
        destination: templateImageUrl(filename),
        permanent: true,
      })),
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
      ],
    };
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: new URL(TEMPLATE_MEDIA_ORIGIN).hostname,
        pathname: '/images/**',
        search: '',
      },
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
