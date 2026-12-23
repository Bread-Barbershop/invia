import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';

import { format } from 'prettier';
import sharp from 'sharp';

// Jest는 네트워크 없이 검증한다. 표지 사진을 추가하거나 바꿀 때만 실행한다.
const templates = new URL('../../public/templates/json/', import.meta.url);
const fixture = new URL(
  '../../__tests__/fixtures/templateImageSizes.json',
  import.meta.url
);
const sources = new Set();
for (const file of await readdir(templates)) {
  if (!file.endsWith('.json')) continue;
  const { objects } = JSON.parse(
    await readFile(new URL(file, templates), 'utf8')
  );
  for (const object of objects ?? []) {
    if (object.type === 'Image') sources.add(object.src);
  }
}

const sizes = {};
for (const src of [...sources].sort()) {
  const match =
    /^https:\/\/cdn\.invia\.co\.kr\/images\/([a-f0-9]{24}\.(?:jpg|png|webp))$/.exec(
      src
    );
  if (!match) throw new Error(`잘못된 표지 이미지 주소: ${src}`);
  const key = match[1];
  const response = await fetch(src, {
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`${key}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (hash.slice(0, 24) !== key.slice(0, 24)) {
    throw new Error(`${key}: 원본 해시 불일치`);
  }
  const { width, height } = await sharp(bytes).metadata();
  sizes[key] = { width, height };
}

await writeFile(
  fixture,
  await format(JSON.stringify(sizes), { parser: 'json' })
);
