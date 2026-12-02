import { act, renderHook } from '@testing-library/react';

import { INVITATION_PREVIEW_PATH } from '@/features/invitation/preview/previewSnapshot';

import {
  extractPreviewStaticAssetUrls,
  resetPreviewWarmupForTests,
  usePreviewRouteWarmup,
} from './usePreviewRouteWarmup';

const PREVIEW_HTML = `
  <!doctype html>
  <html>
    <head>
      <link rel="stylesheet" href="/_next/static/css/preview.css" />
      <script src="/_next/static/chunks/shared-editor.js" async></script>
      <script src="/_next/static/chunks/preview-only.js" async></script>
    </head>
    <body></body>
  </html>
`;

const mockFetch = jest.fn();

function renderWarmup() {
  return renderHook(() => usePreviewRouteWarmup());
}

describe('usePreviewRouteWarmup', () => {
  const originalFetch = global.fetch;
  const originalConnection = Object.getOwnPropertyDescriptor(
    navigator,
    'connection'
  );

  beforeEach(() => {
    jest.useFakeTimers();
    resetPreviewWarmupForTests();
    mockFetch.mockReset().mockImplementation(async (input: unknown) => {
      if (input === INVITATION_PREVIEW_PATH) {
        return {
          ok: true,
          text: async () => PREVIEW_HTML,
        };
      }
      return {
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(8),
      };
    });
    global.fetch = mockFetch as unknown as typeof fetch;
    // requestIdleCallback 이 없는 브라우저를 기준으로 타이머 경로를 검증한다.
    Reflect.deleteProperty(window, 'requestIdleCallback');
    Reflect.deleteProperty(window, 'cancelIdleCallback');
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
    global.fetch = originalFetch;
    if (originalConnection) {
      Object.defineProperty(navigator, 'connection', originalConnection);
    } else {
      Reflect.deleteProperty(navigator, 'connection');
    }
    document
      .querySelectorAll('script[data-warmup-test], link[data-warmup-test]')
      .forEach(node => node.remove());
  });

  it('미리보기 HTML에서 편집기에 없는 정적 JS/CSS 청크만 골라낸다', () => {
    const urls = extractPreviewStaticAssetUrls(PREVIEW_HTML, [
      'https://invia.co.kr/_next/static/chunks/shared-editor.js',
    ]);

    expect(urls).toEqual([
      '/_next/static/css/preview.css',
      '/_next/static/chunks/preview-only.js',
    ]);
  });

  it('유휴 시간이 지난 뒤 iframe 문서와 미로드 정적 청크를 HTTP 캐시로 워밍업한다', async () => {
    const sharedScript = document.createElement('script');
    sharedScript.src = '/_next/static/chunks/shared-editor.js';
    sharedScript.dataset.warmupTest = '1';
    document.head.appendChild(sharedScript);

    renderWarmup();

    expect(mockFetch).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(2_000);
      await Promise.resolve();
    });

    expect(mockFetch).toHaveBeenCalledWith(INVITATION_PREVIEW_PATH, {
      credentials: 'same-origin',
    });
    expect(mockFetch).toHaveBeenCalledWith('/_next/static/css/preview.css', {
      credentials: 'same-origin',
    });
    expect(mockFetch).toHaveBeenCalledWith(
      '/_next/static/chunks/preview-only.js',
      { credentials: 'same-origin' }
    );
    expect(mockFetch).not.toHaveBeenCalledWith(
      '/_next/static/chunks/shared-editor.js',
      expect.anything()
    );
  });

  it('미리보기 버튼에 다가가면 기다리지 않고 바로 워밍업하고 중복 요청하지 않는다', async () => {
    const { result } = renderWarmup();

    await act(async () => {
      result.current();
      await Promise.resolve();
    });

    expect(mockFetch).toHaveBeenCalledWith(INVITATION_PREVIEW_PATH, {
      credentials: 'same-origin',
    });
    const callCountAfterHover = mockFetch.mock.calls.length;

    // 유휴 시간이 지나도 이미 워밍업한 문서·청크를 다시 받지 않는다.
    await act(async () => {
      jest.advanceTimersByTime(2_000);
      await Promise.resolve();
    });
    expect(mockFetch).toHaveBeenCalledTimes(callCountAfterHover);
  });

  it('데이터 절약 모드에서는 반환된 워밍업 함수를 직접 호출해도 요청하지 않는다', async () => {
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { saveData: true },
    });

    const { result } = renderWarmup();

    await act(async () => {
      result.current();
      await Promise.resolve();
    });

    expect(mockFetch).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(2_000);
      await Promise.resolve();
    });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('fetch가 없거나 실패해도 예외를 던지지 않는다', async () => {
    mockFetch.mockRejectedValueOnce(new Error('offline'));

    const { result } = renderWarmup();
    await act(async () => {
      result.current();
      await Promise.resolve();
    });

    Reflect.deleteProperty(globalThis, 'fetch');
    resetPreviewWarmupForTests();

    const second = renderWarmup();
    await act(async () => {
      second.result.current();
      await Promise.resolve();
    });

    expect(true).toBe(true);
  });

  it('일부 정적 청크 요청이 실패하면 완료로 간주하지 않고 다음 시도에서 실패한 청크만 다시 받는다', async () => {
    let previewChunkAttempts = 0;
    mockFetch.mockImplementation(async (input: unknown) => {
      if (input === INVITATION_PREVIEW_PATH) {
        return {
          ok: true,
          text: async () => PREVIEW_HTML,
        };
      }
      if (input === '/_next/static/chunks/preview-only.js') {
        previewChunkAttempts += 1;
        if (previewChunkAttempts === 1) {
          return { ok: false, status: 503 };
        }
      }
      return {
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(8),
      };
    });

    const { result } = renderWarmup();

    await act(async () => {
      result.current();
      await Promise.resolve();
    });

    expect(previewChunkAttempts).toBe(1);

    await act(async () => {
      result.current();
      await Promise.resolve();
    });

    expect(previewChunkAttempts).toBe(2);
    const cssCalls = mockFetch.mock.calls.filter(
      ([url]) => url === '/_next/static/css/preview.css'
    );
    expect(cssCalls).toHaveLength(1);

    const callsAfterAllSucceeded = mockFetch.mock.calls.length;
    await act(async () => {
      result.current();
      await Promise.resolve();
    });
    expect(mockFetch).toHaveBeenCalledTimes(callsAfterAllSucceeded);
  });

  it('정적 청크 요청이 네트워크 예외로 거부돼도 다음 시도에서 다시 받는다', async () => {
    let shouldReject = true;
    mockFetch.mockImplementation(async (input: unknown) => {
      if (input === INVITATION_PREVIEW_PATH) {
        return {
          ok: true,
          text: async () => PREVIEW_HTML,
        };
      }
      if (input === '/_next/static/chunks/preview-only.js' && shouldReject) {
        shouldReject = false;
        throw new Error('temporary failure');
      }
      return {
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(8),
      };
    });

    const { result } = renderWarmup();

    await act(async () => {
      result.current();
      await Promise.resolve();
    });

    await act(async () => {
      result.current();
      await Promise.resolve();
    });

    const previewChunkCalls = mockFetch.mock.calls.filter(
      ([url]) => url === '/_next/static/chunks/preview-only.js'
    );
    expect(previewChunkCalls).toHaveLength(2);
  });
});
