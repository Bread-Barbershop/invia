import { readdirSync } from 'node:fs';
import path from 'node:path';

import type { NextConfig } from 'next';

import fontFiles from './shared/fonts/fontFiles.json';
import legacyImages from './infra/template-media/legacy-images.json';
import { TEMPLATE_MEDIA_ORIGIN, templateImageUrl } from './shared/utils/media/templateMedia';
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
const showcasePosterAssets = [...showcaseJsonFiles, ...showcaseFontFiles];
const showcasePosterExcludes = [
  './public/audio/**',
  './public/samples/**',
  './public/assets/**',
  './public/templates/thumbnails/**',
  './public/templates/manifest.json',
  ...unusedFontFiles,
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
  async headers() {
    return [
      {
        // 모든 화면이 쓰는 2MB 글꼴을 다시 받지 않게 한다. 글꼴을 바꿀 때는 파일 이름도 바꾼다.
        source: '/font/PretendardVariable.woff2',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // 과거 초대장과 이전 배포의 CSS에 남은 파일명도 지원한다.
      ...Object.entries(fontFiles).map(([name, key]) => ({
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
