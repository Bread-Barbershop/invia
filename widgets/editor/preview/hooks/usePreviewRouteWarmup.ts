'use client';

import { useCallback, useEffect, useRef } from 'react';

import { INVITATION_PREVIEW_PATH } from '@/features/invitation/preview/previewSnapshot';

/**
 * 미리보기는 iframe으로 `/preview/invitation` 문서를 새로 여는 구조라,
 * Next Router의 RSC 프리페치(`router.prefetch`)만으로는 iframe이 내려받는
 * HTML 문서와 `/_next/static/` 청크(약 545KB gzip)가 브라우저 HTTP 캐시에
 * 미리 채워지지 않는다.
 * 편집기 유휴 시간(2초)이나 미리보기 버튼 hover/포커스 시점에 실제 문서와
 * 편집기가 아직 받지 않은 정적 청크만 먼저 받아 HTTP 캐시에 올려 둔다.
 */
const IDLE_WARMUP_DELAY_MS = 2_000;
const STATIC_ASSET_PATTERN =
  /\/_next\/static\/[^"'\s<>\\]+\.(?:js|css)(?:\?[^"'\s<>\\]*)?/g;

type IdleWindow = Window & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout: number }
  ) => number;
  cancelIdleCallback?: (handle: number) => void;
};

type ConnectionWindow = Navigator & {
  connection?: { saveData?: boolean };
};

let warmedUp = false;
let inflightWarmup: Promise<void> | null = null;
const warmedAssets = new Set<string>();

export function resetPreviewWarmupForTests() {
  warmedUp = false;
  inflightWarmup = null;
  warmedAssets.clear();
}

function normalizeAssetPath(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl, 'https://invia.local');
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return null;
  }
}

export function extractPreviewStaticAssetUrls(
  html: string,
  loadedUrls: Iterable<string> = []
): string[] {
  const alreadyLoaded = new Set<string>();
  for (const url of loadedUrls) {
    const normalized = normalizeAssetPath(url);
    if (normalized) alreadyLoaded.add(normalized);
  }

  const assets: string[] = [];
  const seen = new Set<string>();
  const matches = html.match(STATIC_ASSET_PATTERN) ?? [];

  for (const match of matches) {
    const normalized = normalizeAssetPath(match);
    if (
      !normalized ||
      alreadyLoaded.has(normalized) ||
      warmedAssets.has(normalized) ||
      seen.has(normalized)
    ) {
      continue;
    }
    seen.add(normalized);
    assets.push(normalized);
  }

  return assets;
}

function collectCurrentDocumentAssets(): string[] {
  if (typeof document === 'undefined') return [];
  const urls: string[] = [];
  document
    .querySelectorAll<HTMLScriptElement | HTMLLinkElement>(
      'script[src], link[href]'
    )
    .forEach(node => {
      const value =
        node instanceof HTMLScriptElement
          ? node.getAttribute('src')
          : node.getAttribute('href');
      if (value) urls.push(value);
    });
  return urls;
}

function isDataSaverEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  return Boolean((navigator as ConnectionWindow).connection?.saveData);
}

async function runPreviewWarmup(): Promise<void> {
  if (typeof globalThis.fetch !== 'function') return;

  try {
    const docResponse = await globalThis.fetch(INVITATION_PREVIEW_PATH, {
      credentials: 'same-origin',
    });
    if (!docResponse?.ok) return;

    const html = await docResponse.text();
    const assetUrls = extractPreviewStaticAssetUrls(
      html,
      collectCurrentDocumentAssets()
    );

    const results = await Promise.allSettled(
      assetUrls.map(async assetUrl => {
        const assetResponse = await globalThis.fetch(assetUrl, {
          credentials: 'same-origin',
        });
        if (!assetResponse?.ok) return false;
        await assetResponse.arrayBuffer?.();
        warmedAssets.add(assetUrl);
        return true;
      })
    );
    warmedUp = results.every(
      result => result.status === 'fulfilled' && result.value === true
    );
  } catch {
    // 오프라인·테스트 환경의 워밍업 실패는 실제 미리보기 클릭을 막지 않는다.
  }
}

function startPreviewWarmup() {
  if (warmedUp || inflightWarmup) return;

  inflightWarmup = runPreviewWarmup().finally(() => {
    inflightWarmup = null;
  });
}

function scheduleWhenIdle(task: () => void) {
  if (typeof window === 'undefined') return () => {};
  const idleWindow = window as IdleWindow;

  if (typeof idleWindow.requestIdleCallback === 'function') {
    const handle = idleWindow.requestIdleCallback(task, {
      timeout: IDLE_WARMUP_DELAY_MS,
    });
    return () => idleWindow.cancelIdleCallback?.(handle);
  }

  const handle = window.setTimeout(task, IDLE_WARMUP_DELAY_MS);
  return () => window.clearTimeout(handle);
}

/**
 * 편집기에서 미리보기 iframe 문서와 정적 청크를 미리 받아 HTTP 캐시에 올리는 함수를 돌려준다.
 * 반환값은 버튼 hover/포커스나 미리보기 시작 시점에 바로 호출해도 된다.
 */
export function usePreviewRouteWarmup() {
  const requestedRef = useRef(false);

  const warmUp = useCallback(() => {
    if (isDataSaverEnabled()) return;

    requestedRef.current = true;
    startPreviewWarmup();
  }, []);

  useEffect(
    () =>
      scheduleWhenIdle(() => {
        if (requestedRef.current) return;
        warmUp();
      }),
    [warmUp]
  );

  return warmUp;
}
