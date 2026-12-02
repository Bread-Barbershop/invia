import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { isUnauthorizedKeyError } from '../site/store.js';
import { createSupabaseStore } from '../site/store.supabase.js';

const here = path.dirname(fileURLToPath(import.meta.url));

const BASE_CONFIG = {
  url: 'https://example.supabase.co',
  key: 'sb_publishable_test',
};

function createKeyVerifyFetch({
  roomKeys = new Map(),
  agentKeys = new Set(),
} = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, init, body });
    if (url.endsWith('/rest/v1/rpc/room_verify_key')) {
      const row = roomKeys.get(body.p_key);
      const isRoomActive = Boolean(row && row.active !== false);
      return new Response(JSON.stringify(isRoomActive), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (agentKeys.has(body.p_key)) {
      return new Response(JSON.stringify(false), { status: 200 });
    }
    return new Response(JSON.stringify({ message: 'unexpected rpc' }), {
      status: 400,
    });
  };
  return { calls, fetchImpl };
}

test('verifyRoomKey는 일반·관리자 room_keys의 활성 키만 통과시키고 에이전트·회수 키는 거절한다', async () => {
  const { calls, fetchImpl } = createKeyVerifyFetch({
    roomKeys: new Map([
      ['room-member-key', { isAdmin: false, active: true }],
      ['room-master-key', { isAdmin: true, active: true }],
      ['revoked-room-key', { isAdmin: false, active: false }],
    ]),
    agentKeys: new Set(['agent-secret-key']),
  });
  const store = createSupabaseStore({ ...BASE_CONFIG, fetchImpl });

  assert.equal(await store.verifyRoomKey('room-member-key'), true);
  assert.equal(await store.verifyRoomKey('room-master-key'), true);
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /\/rest\/v1\/rpc\/room_verify_key$/);
  assert.deepEqual(calls[0].body, { p_key: 'room-member-key' });

  await assert.rejects(
    () => store.verifyRoomKey('agent-secret-key'),
    err => isUnauthorizedKeyError(err) === true
  );
  await assert.rejects(
    () => store.verifyRoomKey('revoked-room-key'),
    err => isUnauthorizedKeyError(err) === true
  );
  await assert.rejects(
    () => store.verifyRoomKey('unknown-key'),
    err => isUnauthorizedKeyError(err) === true
  );
});

test('0006_verify_room_key.sql은 room_keys의 active 키만 조회하고 agent_keys를 포함하지 않는다', () => {
  const sql = readFileSync(
    path.resolve(here, '../supabase/migrations/0006_verify_room_key.sql'),
    'utf8'
  );
  assert.match(sql, /create or replace function public\.room_verify_key\s*\(/i);
  assert.match(sql, /from\s+public\.room_keys/i);
  assert.match(sql, /active\s+is\s+true/i);
  assert.doesNotMatch(sql, /from\s+public\.agent_keys/i);
  assert.match(sql, /grant\s+execute\s+on\s+function\s+public\.room_verify_key\(text\)\s+to\s+anon,\s*authenticated/i);
});

test('isUnauthorizedKeyError는 anon API key 오류, 누락된 0006 함수, 서버 500과 입장키 거절을 구분한다', async () => {
  const storeMissingMigration = createSupabaseStore({
    ...BASE_CONFIG,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          code: 'PGRST202',
          message: 'Could not find the function public.room_verify_key',
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      ),
  });
  await assert.rejects(
    () => storeMissingMigration.verifyRoomKey('any-key'),
    err =>
      isUnauthorizedKeyError(err) === false &&
      /0006_verify_room_key\.sql/.test(err.message)
  );

  const storeBadGateway = createSupabaseStore({
    ...BASE_CONFIG,
    fetchImpl: async () =>
      new Response(JSON.stringify({ message: 'Invalid API key' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }),
  });
  await assert.rejects(
    () => storeBadGateway.verifyRoomKey('any-key'),
    err => isUnauthorizedKeyError(err) === false
  );

  const storeServerErr = createSupabaseStore({
    ...BASE_CONFIG,
    fetchImpl: async () =>
      new Response(JSON.stringify({ message: 'upstream timeout' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }),
  });
  await assert.rejects(
    () => storeServerErr.verifyRoomKey('any-key'),
    err => isUnauthorizedKeyError(err) === false
  );
});

test('appendEvent는 명시된 roomKey(관리키)가 있으면 저장된 roomKey보다 우선 사용한다', async () => {
  const sent = [];
  const store = createSupabaseStore({
    ...BASE_CONFIG,
    roomKey: () => 'expired-stored-key',
    fetchImpl: async (_url, init) => {
      const body = JSON.parse(init.body);
      sent.push(body);
      return new Response(
        JSON.stringify({
          id: body.p_id,
          meeting_id: body.p_meeting_id,
          type: body.p_type,
          payload: body.p_payload,
          created_at: '2026-12-02T00:00:00Z',
          actor_id: 'web',
          sequence: 10,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    },
  });

  await store.appendEvent({
    id: '00000000-0000-4000-8000-000000000001',
    meetingId: 'room',
    type: 'agent.removed',
    payload: { id: 'pickle' },
    roomKey: 'verified-admin-key',
  });

  assert.equal(sent[0].p_key, 'verified-admin-key');
});
