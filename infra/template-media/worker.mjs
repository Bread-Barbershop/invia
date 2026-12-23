// Cloudflare Pages의 Production 환경에서 MEDIA를 invia-template-media 버킷에 연결합니다.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Range',
  'Access-Control-Expose-Headers': 'Content-Range, Accept-Ranges, ETag',
};

const contentTypes = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  png: 'image/png',
  mp3: 'audio/mpeg',
  woff2: 'font/woff2',
  woff: 'font/woff',
  ttf: 'font/ttf',
  otf: 'font/otf',
};

const mediaKey =
  /^(?:images\/[a-f0-9]{24}\.(?:webp|jpg|png)|audio\/[a-f0-9]{24}\.mp3|fonts\/[a-f0-9]{24}\.(?:woff2?|ttf|otf))$/;

function empty(status, headers = {}) {
  return new Response(null, { status, headers: { ...cors, ...headers } });
}

const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const key = url.pathname.slice(1);
    if (!mediaKey.test(key)) {
      return empty(404);
    }

    if (request.method === 'OPTIONS') return empty(204);
    const head = request.method === 'HEAD';
    if (!head && request.method !== 'GET') {
      return empty(405, { Allow: 'GET, HEAD, OPTIONS' });
    }
    if (!env.MEDIA) return empty(503);

    // 파일 내용에 따라 주소가 달라지므로 쿼리 문자열은 캐시 키에서 제외합니다.
    url.search = '';
    const cache = caches.default;
    // 공개 폰트는 모든 출처에 같은 응답을 반환한다. Origin이 없는 cache.put과
    // 브라우저의 교차 출처 요청이 같은 키를 쓰도록 조회 시 Origin만 제외한다.
    const lookup = new Request(url, { headers: request.headers });
    if (key.startsWith('fonts/')) lookup.headers.delete('Origin');
    const cached = await cache.match(lookup);
    if (cached) return head ? new Response(null, cached) : cached;

    const range = !head && request.headers.has('Range');
    let object;
    try {
      object = head
        ? await env.MEDIA.head(key)
        : await env.MEDIA.get(key, range ? { range: request.headers } : {});
    } catch (error) {
      if (!range || !error.message?.endsWith('(10039)')) throw error;
      const info = await env.MEDIA.head(key);
      return info
        ? empty(416, { 'Content-Range': `bytes */${info.size}` })
        : empty(404);
    }
    if (!object) return empty(404);

    const headers = new Headers({
      ...cors,
      'Content-Type': contentTypes[key.split('.').pop()],
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Length': String(object.size),
      ETag: object.httpEtag,
    });
    if (head) return new Response(null, { headers });
    if (range && object.range) {
      const { offset, length } = object.range;
      headers.set(
        'Content-Range',
        `bytes ${offset}-${offset + length - 1}/${object.size}`
      );
      headers.set('Content-Length', String(length));
      return new Response(object.body, { headers, status: 206 });
    }
    const response = new Response(object.body, { headers });
    ctx.waitUntil(cache.put(url.toString(), response.clone()));
    return response;
  },
};

export default worker;
