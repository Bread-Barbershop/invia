// node infra/template-media/check-fonts.mjs [--local path/to/original/public/font]
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { strict as assert } from 'node:assert';

const files = JSON.parse(
  await readFile(new URL('../../shared/fonts/fontFiles.json', import.meta.url))
);
const originals = process.argv[2] === '--local' ? process.argv[3] : null;
const entries = Object.entries(files);
const failures = [];
let total = 0;

async function check([file, key]) {
  const ext = path.extname(file);
  assert.match(key, /^[a-f0-9]{24}\.(woff2?|ttf|otf)$/);
  assert.equal(path.extname(key), ext);
  let bytes;
  if (originals) {
    bytes = await readFile(path.join(originals, file));
  } else {
    const url = 'https://cdn.invia.co.kr/fonts/' + key;
    const response = await fetch(url, {
      headers: { Origin: 'https://dev.invia.co.kr' },
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'font/' + ext.slice(1));
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
    assert.match(
      response.headers.get('cache-control') ?? '',
      /public, max-age=31536000, immutable/
    );
    bytes = Buffer.from(await response.arrayBuffer());
    // fetch는 압축을 자동으로 풀지만 Content-Length는 전송 시점의 값이다.
    const size = response.headers.get('content-length');
    if (size !== null && !response.headers.has('content-encoding')) {
      assert.equal(Number(size), bytes.length);
    }
  }
  assert.equal(
    createHash('sha256').update(bytes).digest('hex').slice(0, 24) + ext,
    key
  );
  total += bytes.length;
}

const queue = [...entries];
await Promise.all(
  Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const entry = queue.shift();
      try {
        await check(entry);
      } catch (error) {
        failures.push([entry[0], error.message]);
      }
    }
  })
);
console.log({ checked: entries.length, total, failures });
if (!entries.length || failures.length) process.exitCode = 1;
