import {
  INDEXNOW_ENDPOINTS,
  INDEXNOW_KEY,
  INDEXNOW_KEY_LOCATION,
  INDEXNOW_MAX_URLS_PER_REQUEST,
  SITE_HOST,
} from '@/shared/config/indexnow';

export type IndexNowPayload = {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};

export type IndexNowSubmitResult = {
  endpoint: string;
  status: number;
  ok: boolean;
};

type SubmitOptions = {
  fetchImpl?: typeof fetch;
  endpoints?: readonly string[];
  timeoutMs?: number;
};

/**
 * 우리 사이트의 https URL만 남기고, 중복을 지우고, 규격 최대 개수로 자른다.
 * 상대 경로·다른 도메인·http 주소는 검색엔진이 거절하므로 미리 버린다.
 */
export function normalizeIndexNowUrls(urls: readonly string[]): string[] {
  const normalized: string[] = [];
  const seen = new Set<string>();

  for (const raw of urls) {
    if (typeof raw !== 'string') continue;

    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      continue;
    }

    if (parsed.protocol !== 'https:' || parsed.host !== SITE_HOST) continue;

    parsed.hash = '';
    const url = parsed.toString();
    if (seen.has(url)) continue;

    seen.add(url);
    normalized.push(url);
    if (normalized.length >= INDEXNOW_MAX_URLS_PER_REQUEST) break;
  }

  return normalized;
}

/** IndexNow POST 본문. */
export function buildIndexNowPayload(urls: readonly string[]): IndexNowPayload {
  return {
    host: SITE_HOST,
    key: INDEXNOW_KEY,
    keyLocation: INDEXNOW_KEY_LOCATION,
    urlList: [...urls],
  };
}

/**
 * 변경된 URL을 IndexNow 엔드포인트에 알린다.
 *
 * 색인을 보장하지는 않는다(네이버 서치어드바이저 안내). 응답 코드 200·202를 성공으로 본다.
 * 검색엔진이 느리거나 죽어 있어도 호출한 쪽이 멈추지 않도록 엔드포인트마다 시간 제한을 둔다.
 */
export async function submitIndexNow(
  urls: readonly string[],
  { fetchImpl = fetch, endpoints = INDEXNOW_ENDPOINTS, timeoutMs = 8000 }: SubmitOptions = {}
): Promise<IndexNowSubmitResult[]> {
  const payload = buildIndexNowPayload(normalizeIndexNowUrls(urls));
  if (payload.urlList.length === 0) return [];

  return Promise.all(
    endpoints.map(async endpoint => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetchImpl(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        return {
          endpoint,
          status: response.status,
          ok: response.status === 200 || response.status === 202,
        };
      } catch {
        return { endpoint, status: 0, ok: false };
      } finally {
        clearTimeout(timer);
      }
    })
  );
}
