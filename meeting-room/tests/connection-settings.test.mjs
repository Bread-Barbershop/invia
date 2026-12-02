import assert from 'node:assert/strict';
import test from 'node:test';

import {
  agentGuideText,
  renderConnectionSettings,
} from '../site/connection-settings.js';

test('agentGuideText는 큰따옴표와 작은따옴표가 들어간 표시 이름도 안전한 JSON·쉘 인자로 직렬화한다', () => {
  const label = `Pickle "QA" 'team'`;
  const guide = agentGuideText({
    id: 'pickle',
    label,
    secret: 'sec-123',
    endpoint: { url: 'https://example.supabase.co', key: 'anon-key' },
  });

  const addLine = guide
    .split('\n')
    .find(line => line.includes('--append agent.added'));
  assert.ok(addLine, 'agent.added 명령 줄이 있어야 합니다');

  // 쉘 작은따옴표 탈출 규칙 '\'' 를 되돌려 실제 전달 JSON 문자열을 검증한다.
  const quoted = addLine.slice(addLine.indexOf("agent.added ") + 'agent.added '.length);
  assert.ok(quoted.startsWith("'") && quoted.endsWith("'"));
  const unquoted = quoted.slice(1, -1).replaceAll("'\\''", "'");
  const parsed = JSON.parse(unquoted);
  assert.deepEqual(parsed, {
    id: 'pickle',
    name: label,
    role: '<역할>',
  });
});

test('renderConnectionSettings는 입장 오류 alert와 회수 후 남은 좌석 정리 재시도 버튼을 렌더한다', () => {
  const joinHtml = renderConnectionSettings(
    { mode: 'supabase' },
    {
      joinOpen: true,
      joinError: '잘못되었거나 회수된 회의실 입장키입니다.',
      busy: true,
      hasPendingSave: true,
    }
  );
  assert.match(joinHtml, /role="alert">잘못되었거나 회수된 회의실 입장키입니다\./);
  assert.match(joinHtml, /아직 저장하지 못한 기록이 대기 중입니다/);
  assert.match(joinHtml, /입장키 확인 중…/);

  const retryHtml = renderConnectionSettings(
    { mode: 'supabase' },
    {
      joined: true,
      manageOpen: true,
      masterVerified: true,
      keys: [],
      pendingSeatRemovals: [
        { id: 'pickle', error: '500 Internal Server Error' },
      ],
    }
  );
  assert.match(retryHtml, /data-pending-seat="pickle"/);
  assert.match(retryHtml, /data-action="retry-remove-seat"/);
  assert.match(retryHtml, /좌석 정리 다시 시도/);

  const collapsedRetryHtml = renderConnectionSettings(
    { mode: 'supabase' },
    {
      joined: true,
      manageOpen: false,
      pendingSeatRemovals: [
        { id: 'pickle', error: '500 Internal Server Error' },
      ],
    }
  );
  assert.match(collapsedRetryHtml, /좌석 정리가 아직 끝나지 않았습니다\(pickle\)/);
});
