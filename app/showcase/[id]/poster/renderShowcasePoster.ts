import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { createCanvas, GlobalFonts, Image, type Canvas } from '@napi-rs/canvas';
import {
  Canvas2dFilterBackend,
  StaticCanvas,
  config as fabricConfig,
  setEnv,
  setFilterBackend,
} from 'fabric';

import { POSTER_CANVAS_HEIGHT, POSTER_CANVAS_WIDTH } from '@/shared/constants/posterCanvas';
import { schedulePoster } from '@/shared/data/invitationTemplates/schedulePoster';
import { getShowcaseFontAssetUrl } from '@/shared/data/showcaseFontAssets';
import { getShowcaseInvitation } from '@/shared/data/showcaseInvitations';
import { getShowcaseOriginalTemplate } from '@/shared/data/showcaseOriginalTemplates';
import { showcaseEventDate } from '@/shared/data/showcaseSchedule';
import { DAY_MS, startOfSeoulDay } from '@/shared/utils/dateValidation';

const IMAGE_TIMEOUT_MS = 5_000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_TOTAL_IMAGE_BYTES = 16 * 1024 * 1024;
const DEGRADED_CACHE_SECONDS = 60;
const TRANSPARENT_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';
const registeredFonts = new Set<string>();
let fabricEnvironmentReady = false;

type PosterJson = Record<string, unknown>;
export type RenderedShowcasePoster = { image: Buffer; degraded: boolean };
type ImageAsset = { src: string; byteLength: number; degraded: boolean };

function decorateCanvas(canvas: Canvas) {
  const attributes = new Map<string, string>();
  const classes = new Set<string>();
  Object.assign(canvas, {
    style: { cssText: '', width: '', height: '', userSelect: '' },
    classList: {
      add: (...names: string[]) => names.forEach(name => classes.add(name)),
      remove: (...names: string[]) => names.forEach(name => classes.delete(name)),
    },
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    hasAttribute: (name: string) => attributes.has(name),
    removeAttribute: (name: string) => attributes.delete(name),
  });
  return canvas;
}

function configureFabricEnvironment() {
  if (fabricEnvironmentReady) return;
  const document = {
    createElement: (tagName: string) =>
      tagName.toLowerCase() === 'canvas'
        ? decorateCanvas(createCanvas(1, 1))
        : tagName.toLowerCase() === 'img'
          ? new Image()
          : null,
    getElementById: () => null,
  } as unknown as Document;
  const window = {
    devicePixelRatio: 1,
    requestAnimationFrame: (callback: FrameRequestCallback) =>
      setTimeout(() => callback(Date.now()), 0) as unknown as number,
    cancelAnimationFrame: (handle: number) => clearTimeout(handle),
    performance,
    navigator: { userAgent: 'node', maxTouchPoints: 0 },
  } as unknown as Window & typeof globalThis;

  fabricConfig.devicePixelRatio = 1;
  fabricConfig.enableGLFiltering = false;
  setEnv({
    document,
    window,
    isTouchSupported: false,
    WebGLProbe: { isSupported: () => false } as never,
    dispose: () => undefined,
    copyPasteData: {},
  });
  setFilterBackend(new Canvas2dFilterBackend());
  fabricEnvironmentReady = true;
}

function registerFonts(families: Set<string>) {
  let degraded = false;
  for (const family of families) {
    const fontUrl = getShowcaseFontAssetUrl(family);
    const fallbackUrl = fontUrl ?? getShowcaseFontAssetUrl('Noto Sans KR');
    const fontPath = fallbackUrl
      ? path.join(process.cwd(), 'public', fallbackUrl.slice(1))
      : null;
    if (!fontPath) {
      degraded = true;
      continue;
    }
    degraded ||= !fontUrl;
    const key = `${fontPath}\u0000${family}`;
    if (registeredFonts.has(key)) continue;
    try {
      if (GlobalFonts.registerFromPath(fontPath, family)) registeredFonts.add(key);
      else degraded = true;
    } catch {
      degraded = true;
    }
  }
  return degraded;
}

function collectPosterResources(
  value: unknown,
  fonts: Set<string>,
  images: Set<string>
) {
  if (Array.isArray(value)) {
    value.forEach(item => collectPosterResources(item, fonts, images));
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (key === 'fontFamily' && typeof child === 'string') fonts.add(child);
      if (key === 'src' && typeof child === 'string') images.add(child);
      else collectPosterResources(child, fonts, images);
    }
  }
}

function publicAssetPath(assetUrl: string, allowedPrefixes: string[]) {
  if (assetUrl.includes('?') || assetUrl.includes('#')) {
    throw new Error('Asset paths cannot include query strings or fragments');
  }
  const decoded = decodeURIComponent(assetUrl);
  if (
    decoded.split('/').includes('..') ||
    !allowedPrefixes.some(prefix => decoded.startsWith(prefix))
  ) {
    throw new Error('Unsupported local asset path');
  }

  const publicRoot = path.resolve(process.cwd(), 'public');
  const filePath = path.resolve(publicRoot, decoded.slice(1));
  if (!filePath.startsWith(`${publicRoot}${path.sep}`)) {
    throw new Error('Asset path escapes the public directory');
  }
  return filePath;
}

function mimeType(filePath: string) {
  return ({
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
  } as Record<string, string>)[path.extname(filePath).toLowerCase()];
}

function isAllowedGoogleImage(source: string) {
  try {
    const url = new URL(source);
    return (
      url.protocol === 'https:' &&
      url.hostname === 'lh3.googleusercontent.com' &&
      !url.port &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      /^\/d\/[\w-]+(?:=s0)?$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}

function asDataUri(bytes: Buffer, type: string) {
  return `data:${type};base64,${bytes.toString('base64')}`;
}

const placeholder = (): ImageAsset => ({
  src: TRANSPARENT_PIXEL,
  byteLength: 0,
  degraded: true,
});

async function readGoogleImage(source: string): Promise<ImageAsset> {
  if (!isAllowedGoogleImage(source)) return placeholder();
  try {
    const response = await fetch(source, {
      redirect: 'error',
      signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS),
    });
    const type = response.headers.get('content-type')?.split(';', 1)[0].toLowerCase();
    if (
      !response.ok ||
      !response.body ||
      !type ||
      !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(type) ||
      Number(response.headers.get('content-length') ?? 0) > MAX_IMAGE_BYTES
    ) {
      await response.body?.cancel();
      return placeholder();
    }

    const reader = response.body.getReader();
    const chunks: Buffer[] = [];
    let size = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = Buffer.from(value);
        size += chunk.length;
        if (size > MAX_IMAGE_BYTES) {
          await reader.cancel();
          return placeholder();
        }
        chunks.push(chunk);
      }
    } finally {
      reader.releaseLock();
    }
    return { src: asDataUri(Buffer.concat(chunks, size), type), byteLength: size, degraded: false };
  } catch {
    return placeholder();
  }
}

async function readImage(source: string): Promise<ImageAsset> {
  if (source.startsWith('data:')) {
    if (
      !/^data:image\/(?:png|jpeg|webp|gif|svg\+xml);[^,]*,/i.test(source) ||
      Buffer.byteLength(source) > MAX_IMAGE_BYTES
    ) return placeholder();
    return { src: source, byteLength: Math.floor(source.length * 0.75), degraded: false };
  }

  if (source.startsWith('/')) {
    try {
      const filePath = publicAssetPath(source, [
        '/templates/artwork/',
        '/images/showcase/',
      ]);
      const type = mimeType(filePath);
      if (!type) return placeholder();
      const bytes = await readFile(filePath);
      return bytes.length <= MAX_IMAGE_BYTES
        ? { src: asDataUri(bytes, type), byteLength: bytes.length, degraded: false }
        : placeholder();
    } catch {
      return placeholder();
    }
  }

  return readGoogleImage(source);
}

async function preparePosterImages(poster: PosterJson, sources: Set<string>) {
  const resolved = new Map<string, ImageAsset>();
  let totalBytes = 0;
  let degraded = false;
  for (const source of sources) {
    const image = await readImage(source);
    if (totalBytes + image.byteLength > MAX_TOTAL_IMAGE_BYTES) {
      resolved.set(source, placeholder());
      degraded = true;
    } else {
      resolved.set(source, image);
      totalBytes += image.byteLength;
      degraded ||= image.degraded;
    }
  }

  const rewrite = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(rewrite);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [
      key,
      key === 'src' && typeof child === 'string'
        ? resolved.get(child)?.src ?? TRANSPARENT_PIXEL
        : rewrite(child),
    ]));
  };
  return { poster: rewrite(poster) as PosterJson, degraded };
}

async function readPosterJson(jsonUrl: string) {
  const filePath = publicAssetPath(jsonUrl, ['/templates/json/']);
  return JSON.parse(await readFile(filePath, 'utf8')) as PosterJson;
}

/** Render one scheduled showcase template as a 750×1624 WebP poster. */
export async function renderShowcasePoster(
  id: string,
  now: Date = new Date()
): Promise<RenderedShowcasePoster | null> {
  const template = getShowcaseOriginalTemplate(id);
  if (!template || !getShowcaseInvitation(id)) return null;

  const original = await readPosterJson(template.jsonUrl);
  const scheduled = schedulePoster(original, showcaseEventDate(now));
  const fonts = new Set(template.fontFamilies);
  const images = new Set<string>();
  collectPosterResources(scheduled, fonts, images);
  const prepared = await preparePosterImages(scheduled, images);
  configureFabricEnvironment();
  const fontsDegraded = registerFonts(fonts);
  const canvas = new StaticCanvas(undefined, {
    width: POSTER_CANVAS_WIDTH,
    height: POSTER_CANVAS_HEIGHT,
    enableRetinaScaling: false,
    renderOnAddRemove: false,
  });

  try {
    await canvas.loadFromJSON(prepared.poster);
    const output = canvas.toCanvasElement(2) as unknown as {
      toBuffer: (type: 'image/webp', quality: number) => Buffer;
    };
    return {
      image: output.toBuffer('image/webp', 90),
      degraded: prepared.degraded || fontsDegraded,
    };
  } finally {
    await canvas.dispose();
  }
}

/** Keep CDN poster caches in step with the scheduled date's KST calendar day. */
export function getShowcasePosterCacheControl(now: Date, degraded: boolean) {
  const expiresAt = startOfSeoulDay(now.getTime()) + DAY_MS;
  const remainingSeconds = Math.floor((expiresAt - now.getTime()) / 1000);
  if (remainingSeconds < 1) return 'private, no-store';
  const maxAge = degraded
    ? Math.min(DEGRADED_CACHE_SECONDS, remainingSeconds)
    : remainingSeconds;
  return `public, max-age=0, must-revalidate, s-maxage=${maxAge}`;
}
