import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import process from 'node:process';

function git(...args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    input: '',
  });
}

function newBranchBase(remote, head) {
  for (const branch of ['dev', 'HEAD']) {
    const result = spawnSync(
      'git',
      ['merge-base', head, `refs/remotes/${remote}/${branch}`],
      { encoding: 'utf8' }
    );
    if (result.status === 0) return result.stdout.trim();
  }
  return git('hash-object', '-w', '-t', 'tree', '--stdin').trim();
}

const remote = process.argv[2];
const filesByCommit = new Map();
// Git supplies one line per ref update, including new branches and deletions.
for (const update of readFileSync(0, 'utf8').trim().split('\n')) {
  if (!update) continue;
  const [, head, remoteRef, previous] = update.trim().split(/\s+/);
  if (!remoteRef.startsWith('refs/heads/') || /^0+$/.test(head)) continue;

  const base = /^0+$/.test(previous) ? newBranchBase(remote, head) : previous;
  if (
    base === previous &&
    spawnSync('git', ['cat-file', '-e', base]).status !== 0
  ) {
    git('fetch', '--no-tags', '--no-write-fetch-head', remote, base);
  }
  const changed = git(
    'diff',
    '--no-renames',
    '--diff-filter=AMT',
    '--name-only',
    '-z',
    base,
    head,
    '--'
  );
  const files = filesByCommit.get(head) ?? new Set();
  for (const file of changed.split('\0')) {
    if (/\.[cm]?[jt]sx?$/i.test(file)) files.add(file);
  }
  if (files.size) filesByCommit.set(head, files);
}

if (filesByCommit.size) {
  const { ESLint } = await import('eslint');
  const eslint = new ESLint({ warnIgnored: false });
  const results = [];
  for (const [head, files] of filesByCommit) {
    for (const filePath of files) {
      // The working tree may contain edits made after this commit.
      const source = git('cat-file', 'blob', `${head}:${filePath}`);
      results.push(...(await eslint.lintText(source, { filePath })));
    }
  }
  const formatter = await eslint.loadFormatter('stylish');
  process.stdout.write(await formatter.format(results));
  if (results.some(result => result.errorCount > 0)) process.exitCode = 1;
}
