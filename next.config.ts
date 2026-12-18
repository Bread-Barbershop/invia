import { readdirSync } from 'node:fs';
import path from 'node:path';

import type { NextConfig } from 'next';

import { getShowcaseFontAssetUrl } from './shared/data/showcaseFontAssets';
import { SHOWCASE_ORIGINAL_TEMPLATES } from './shared/data/showcaseOriginalTemplates';

const showcaseFontFiles = new Set<string>();
const fallbackFont = getShowcaseFontAssetUrl('Noto Sans KR');
if (fallbackFont) showcaseFontFiles.add(`./public${fallbackFont}`);
for (const { fontFamilies } of Object.values(SHOWCASE_ORIGINAL_TEMPLATES)) {
  for (const family of fontFamilies) {
    const asset = getShowcaseFontAssetUrl(family);
    if (asset) showcaseFontFiles.add(`./public${asset}`);
  }
}

function listFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const filePath = path.join(directory, entry.name).replaceAll(path.sep, '/');
    return entry.isDirectory() ? listFiles(filePath) : [`./${filePath}`];
  });
}

const showcaseJsonFiles = new Set(
  Object.values(SHOWCASE_ORIGINAL_TEMPLATES).map(template => `./public${template.jsonUrl}`)
);
const unusedFontFiles = listFiles('public/font').filter(file => !showcaseFontFiles.has(file));
const unusedImageFiles = listFiles('public/images').filter(
  file => !file.startsWith('./public/images/showcase/')
);
const showcasePosterAssets = [
  ...showcaseJsonFiles,
  './public/templates/artwork/**',
  './public/images/showcase/**',
  ...showcaseFontFiles,
];
const showcasePosterExcludes = [
  './public/audio/**',
  './public/samples/**',
  './public/assets/**',
  './public/templates/thumbnails/**',
  './public/templates/manifest.json',
  ...unusedFontFiles,
  ...unusedImageFiles,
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
