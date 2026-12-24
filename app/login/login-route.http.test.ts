/**
 * @jest-environment node
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import path from 'node:path';

import { GOOGLE_DRIVE_FILE_SCOPE } from '@/app/api/auth/_lib/googleScopes';

// INTEGRATION(HTTP): 빌드된 앱을 실제로 띄워 /login 직접 URL 요청이
// 404가 아닌지, 미인증 렌더링과 인증 세션의 /dashboard 이동을 검증한다.
// CI(Frontend Gate)는 jest 전에 next build를 수행하므로 .next 산출물이 있다.
// GitHub Actions에서는 빌드 누락을 실패로 처리한다. 일반 로컬 Jest는
// 프로덕션 빌드가 없어도 다른 테스트를 계속 실행할 수 있다.

const projectRoot = process.cwd();
const hasProductionBuild = existsSync(path.join(projectRoot, '.next', 'BUILD_ID'));
const describeHttp =
  hasProductionBuild || process.env.GITHUB_ACTIONS === 'true'
    ? describe
    : describe.skip;
const nextBin = path.join(
  projectRoot,
  'node_modules',
  'next',
  'dist',
  'bin',
  'next'
);

let server: ChildProcess | undefined;
let baseUrl = '';

async function findFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      if (!address || typeof address === 'string') {
        probe.close();
        reject(new Error('빈 포트를 찾지 못했습니다.'));
        return;
      }
      const { port } = address;
      probe.close(() => resolve(port));
    });
  });
}

async function waitForServer(url: string, timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown;
  while (Date.now() < deadline) {
    if (server?.exitCode !== null && server?.exitCode !== undefined) {
      throw new Error(
        `next start가 조기에 종료됐습니다 (exitCode=${server.exitCode}).`
      );
    }
    try {
      const response = await fetch(url, { redirect: 'manual' });
      // 응답이 오면 서버가 뜬 것이다. 상태 코드 검증은 각 테스트에서 한다.
      await response.text();
      return;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error(
    `next start가 ${timeoutMs}ms 안에 응답하지 않았습니다: ${String(lastError)}`
  );
}

describeHttp('/login 직접 URL HTTP 회귀', () => {
  beforeAll(async () => {
    if (!hasProductionBuild) {
      throw new Error(
        '/login HTTP 회귀 테스트는 프로덕션 빌드가 필요합니다. 먼저 `npm run build`를 실행하세요. (CI Frontend Gate는 jest 전에 빌드합니다.)'
      );
    }

    const port = await findFreePort();
    baseUrl = `http://127.0.0.1:${port}`;
    server = spawn(
      process.execPath,
      [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)],
      {
        cwd: projectRoot,
        stdio: 'pipe',
        env: { ...process.env, NODE_ENV: 'production' },
      }
    );
    server.stdout?.on('data', () => undefined);
    server.stderr?.on('data', () => undefined);

    await waitForServer(`${baseUrl}/login`, 60_000);
  }, 90_000);

  afterAll(async () => {
    if (!server || server.exitCode !== null) return;
    const child = server;
    await new Promise<void>(resolve => {
      const timeout = setTimeout(() => child.kill('SIGKILL'), 5_000);
      child.once('exit', () => {
        clearTimeout(timeout);
        resolve();
      });
      child.kill('SIGTERM');
    });
  });

  it('미인증 직접 접속 시 404가 아니라 로그인 진입 화면을 렌더링한다', async () => {
    const response = await fetch(`${baseUrl}/login`, {
      redirect: 'manual',
    });
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain('Invia 로그인');
    expect(body).toContain('Google로 계속하기');
    // 404 화면의 데이터는 모든 응답에 함께 실려 오므로 글자 포함 여부로는
    // 가릴 수 없다. 실제로 그려진 제목이 로그인인지로 확인한다.
    expect(body).toMatch(/<h1[^>]*>Invia 로그인<\/h1>/);
    expect(body).not.toMatch(/<h1[^>]*>길을 잃었지만/);
  });

  it('인증된 세션으로 직접 접속하면 /dashboard로 이동한다', async () => {
    const cookie = [
      'refresh_token=http-regression-test',
      `granted_scopes=${encodeURIComponent(GOOGLE_DRIVE_FILE_SCOPE)}`,
    ].join('; ');

    const response = await fetch(`${baseUrl}/login`, {
      redirect: 'manual',
      headers: { cookie },
    });
    await response.text();

    expect([307, 308]).toContain(response.status);
    expect(response.headers.get('location')).toContain('/dashboard');
  });
});
