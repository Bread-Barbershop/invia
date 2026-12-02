import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { agentGuideText } from '../site/connection-settings.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../..');
const scriptPath = path.resolve(here, '../scripts/room-poll.sh');
const bashExe =
  process.platform === 'win32' ? 'C:\\Program Files\\Git\\bin\\sh.exe' : 'sh';

function findPythonExe() {
  if (process.platform === 'win32') {
    const resolved = execFileSync(
      'where.exe',
      ['python'],
      { encoding: 'utf8' }
    )
      .split(/\r?\n/)
      .map(line => line.trim())
      .find(line => line && !line.includes('WindowsApps'));
    assert.ok(resolved, '테스트 실행에 Python이 필요합니다.');
    return resolved.replace(/\\/g, '/');
  }
  const resolved = execFileSync(
    '/bin/sh',
    ['-c', 'command -v python3 || command -v python'],
    { encoding: 'utf8' }
  ).trim();
  assert.ok(resolved && resolved.startsWith('/'), '테스트 실행에 Python 절대 경로가 필요합니다.');
  return resolved;
}

function setupFakeShellEnv() {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'room-poll-test-'));
  const logFile = path.join(dir, 'curl.log');
  const fakeCurl = path.join(dir, 'curl');
  const fakePython3 = path.join(dir, 'python3');
  const pythonBin = findPythonExe();

  writeFileSync(
    fakePython3,
    `#!/bin/sh
exec "${pythonBin}" "$@"
`,
    'utf8'
  );
  chmodSync(fakePython3, 0o755);

  // curl 호출 인자(-d 본문 포함)를 기록하고, meeting.created 는 항상 빈 목록을 돌려준다.
  writeFileSync(
    fakeCurl,
    `#!/bin/sh
set -eu
OUT=""
BODY=""
URL=""
PREV=""
for ARG in "$@"; do
  case "$PREV" in
    -o) OUT="$ARG" ;;
    -d) BODY="$ARG" ;;
  esac
  PREV="$ARG"
  case "$ARG" in
    http://*|https://*) URL="$ARG" ;;
  esac
done
printf '%s\\n' "$URL" >> "${logFile.replace(/\\/g, '/')}"
if [ -n "$BODY" ]; then
  printf 'BODY:%s\\n' "$BODY" >> "${logFile.replace(/\\/g, '/')}"
fi
case "$URL" in
  *"/rest/v1/room_events"*)
    printf '[]' > "$OUT"
    ;;
  *"/rest/v1/rpc/room_append"*)
    printf '{"sequence":1,"type":"agent.added","actor_id":"pickle","meeting_id":"room"}' > "$OUT"
    ;;
  *)
    printf '{}' > "$OUT"
    ;;
esac
printf '200'
`,
    'utf8'
  );
  chmodSync(fakeCurl, 0o755);

  const posixDir = dir.replace(/\\/g, '/').replace(/^([A-Za-z]):/, (_, d) => `/${d.toLowerCase()}`);
  const testPathPrefix = process.platform === 'win32' ? `${posixDir}:/usr/bin:/bin` : `${dir}:${process.env.PATH || ''}`;
  return { dir, logFile, testPathPrefix };
}

test('room-poll.sh --append agent.added는 회의가 하나도 없어도 ROOM_MEETING_ID=latest로 등록할 수 있다', () => {
  const { dir, logFile, testPathPrefix } = setupFakeShellEnv();
  try {
    const label = `Pickle "QA" 'team'`;
    const guide = agentGuideText({
      id: 'pickle',
      label,
      secret: 'agent-secret',
      endpoint: { url: 'https://example.supabase.co', key: 'anon-key' },
    });
    const command = guide
      .split('\n')
      .find(line => line.includes('--append agent.added'));
    assert.ok(command);

    const stateFile = path.join(dir, 'poll.state').replace(/\\/g, '/');
    const output = execFileSync(
      bashExe,
      ['-c', `export PATH="${testPathPrefix}:$PATH"; ${command}`],
      {
        cwd: repoRoot,
        env: {
          ...process.env,
          SUPABASE_URL: 'https://example.supabase.co',
          SUPABASE_ANON_KEY: 'anon-key',
          AGENT_KEY: 'agent-secret',
          ROOM_MEETING_ID: 'latest',
          ROOM_STATE_FILE: stateFile,
        },
        encoding: 'utf8',
      }
    );

    assert.match(output, /#\+1 \[agent\.added\] actor=pickle meeting=room/);
    const log = readFileSync(logFile, 'utf8');
    const bodyLine = log
      .split('\n')
      .find(line => line.startsWith('BODY:'));
    assert.ok(bodyLine);
    const body = JSON.parse(bodyLine.slice('BODY:'.length));
    assert.equal(body.p_meeting_id, 'room');
    assert.equal(body.p_type, 'agent.added');
    assert.deepEqual(body.p_payload, {
      id: 'pickle',
      name: label,
      role: '<역할>',
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('room-poll.sh --append summary.added는 회의가 없을 때 기존처럼 exit 2로 중단한다', () => {
  const { dir, testPathPrefix } = setupFakeShellEnv();
  try {
    const stateFile = path.join(dir, 'poll.state').replace(/\\/g, '/');
    const posixScript = scriptPath.replace(/\\/g, '/');
    assert.throws(
      () =>
        execFileSync(
          bashExe,
          [
            '-c',
            `export PATH="${testPathPrefix}:$PATH"; sh "${posixScript}" --append summary.added '{"id":"s1","sourceId":"src1","agentId":"pickle","text":"hi"}'`,
          ],
          {
            cwd: repoRoot,
            env: {
              ...process.env,
              SUPABASE_URL: 'https://example.supabase.co',
              SUPABASE_ANON_KEY: 'anon-key',
              AGENT_KEY: 'agent-secret',
              ROOM_MEETING_ID: 'latest',
              ROOM_STATE_FILE: stateFile,
            },
            stdio: 'pipe',
          }
        ),
      err => err.status === 2
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
