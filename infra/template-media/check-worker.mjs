// node --test infra/template-media/check-worker.mjs
import assert from 'node:assert/strict';
import test from 'node:test';

import worker from './worker.mjs';

const base = 'https://cdn.invia.co.kr/';
const hash = '0123456789abcdef01234567';

test('폰트와 기존 공개 미디어의 경로, MIME, CORS, 캐시를 검증한다', async t => {
  const cache = new Map();
  const previous = globalThis.caches;
  t.after(() => {
    globalThis.caches = previous;
  });
  globalThis.caches = {
    default: {
      match: request =>
        cache.get(request.url + (request.headers.get('Origin') ?? ''))?.clone(),
      put: (url, response) => cache.set(url, response),
    },
  };
  const env = {
    MEDIA: {
      get: async key => ({ body: key, size: key.length, httpEtag: '"test"' }),
    },
  };
  const ctx = { waitUntil() {} };
  const request = (key, method = 'GET') =>
    worker.fetch(new Request(base + key, { method }), env, ctx);

  for (const [folder, type] of [
    ['fonts', 'font/woff2'],
    ['fonts', 'font/woff'],
    ['fonts', 'font/ttf'],
    ['fonts', 'font/otf'],
    ['images', 'image/webp'],
    ['audio', 'audio/mpeg'],
  ]) {
    const ext = type === 'audio/mpeg' ? 'mp3' : type.split('/')[1];
    const key = folder + '/' + hash + '.' + ext;
    const response = await request(key);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), key);
    assert.equal(response.headers.get('Content-Type'), type);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), '*');
    assert.equal(
      response.headers.get('Cache-Control'),
      'public, max-age=31536000, immutable'
    );
    const head = await request(key + '?v=1', 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(head.body, null);
    assert.equal(head.headers.get('Content-Length'), String(key.length));
    if (folder === 'fonts') {
      // 두 번째 요청은 R2를 읽지 않고 캐시에서 받아야 한다.
      const crossOrigin = await worker.fetch(
        new Request(base + key, {
          headers: { Origin: 'https://dev.invia.co.kr' },
        }),
        { MEDIA: {} },
        ctx
      );
      assert.equal(crossOrigin.status, 200);
      assert.equal(await crossOrigin.text(), key);
    }
    assert.equal((await request(key, 'OPTIONS')).status, 204);
    assert.equal((await request(key, 'POST')).status, 405);
  }

  for (const key of [
    'fonts/test.ttf',
    'images/' + hash + '.ttf',
    'fonts/' + hash + '.js',
    'fonts/' + hash + '.png',
  ]) {
    assert.equal((await request(key)).status, 404);
  }
});
