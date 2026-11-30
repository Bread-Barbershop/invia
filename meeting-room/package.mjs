// Stage only the public site and an explicit list of reusable template files.
import { cp, lstat, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [siteArg, templateArg] = process.argv.slice(2);
if (!siteArg || !templateArg) throw new Error('Usage: node meeting-room/package.mjs SITE_DIR TEMPLATE_DIR');
const siteDir = path.resolve(siteArg);
const templateDir = path.resolve(templateArg);
if (siteDir === templateDir || siteDir.startsWith(templateDir + path.sep) || templateDir.startsWith(siteDir + path.sep)) {
  throw new Error('Site and template output directories must be separate');
}
for (const output of [siteDir, templateDir]) {
  if (output === path.parse(output).root || output === repo || repo.startsWith(output + path.sep) || output.startsWith(repo + path.sep)) {
    throw new Error('Output directories must be outside the repository and must not contain it');
  }
}
const files = [
  'meeting-room/site/index.html',
  'meeting-room/site/app.js',
  'meeting-room/site/styles.css',
  'meeting-room/site/room-config.js',
  'meeting-room/site/store.js',
  'meeting-room/site/transcript.js',
  'meeting-room/site/connection-settings.js',
  'meeting-room/site/assets/room.webp',
  'meeting-room/site/assets/pickle.webp',
  'meeting-room/site/assets/muse.webp',
  'meeting-room/site/assets/dots.webp',
  'meeting-room/README.md',
  'meeting-room/package.mjs',
  '.github/workflows/meeting-room-pages.yml',
];
for (const output of [siteDir, templateDir]) {
  try { await lstat(output); throw new Error(`Output path already exists: ${output}`); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}
// mkdir without recursive fails if another process creates either path first.
await mkdir(siteDir);
await mkdir(templateDir);
for (const file of files) {
  const destination = path.join(templateDir, file);
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(path.join(repo, file), destination);
  if (file.startsWith('meeting-room/site/')) {
    const target = path.join(siteDir, file.slice('meeting-room/site/'.length));
    await mkdir(path.dirname(target), { recursive: true });
    await cp(path.join(repo, file), target);
  }
}
// The downloadable template must never inherit the source repository's configuration.
await writeFile(path.join(templateDir, 'README.md'), `# 팀 회의실 템플릿

설치 및 사용 방법은 [회의실 안내](./meeting-room/README.md)를 참고하세요.
이 데모의 데이터는 페이지를 새로고침하면 사라집니다.
`);
await writeFile(path.join(templateDir, 'meeting-room/site/room-config.js'), `// 공개 파일입니다. 비밀 키나 개인 정보를 넣지 마세요.
export const roomConfig = {
  name: '우리 팀 회의실',
  hero: './assets/room.webp',
  agents: [
    { id: 'pickle', name: '피클', owner: '팀원 1', role: '합의·담당자', avatar: './assets/pickle.webp' },
    { id: 'muse', name: '뮤즈', owner: '팀원 2', role: '사용자 경험', avatar: './assets/muse.webp' },
    { id: 'dots', name: '닷츠', owner: '팀원 3', role: '기술·검증', avatar: './assets/dots.webp' }
  ]
};
`);
