import assert from 'node:assert/strict';
import test from 'node:test';

import { isUnauthorizedKeyError } from '../site/store.js';
import { createSupabaseStore } from '../site/store.supabase.js';

const BASE_CONFIG = {
  url: 'https://example.supabase.co',
  key: 'sb_publishable_test',
};

test('verifyRoomKey는 유효한 입장키일 때 null 제약 오류(23502)로 부작용 없이 통과한다', async () => {
  const calls = [];
  const store = createSupabaseStore({
    ...BASE_CONFIG,
    fetchImpl: async (url, init) => {
      calls.push({ url, init, body: JSON.parse(init.body) });
      return new Response(
        JSON.stringify({
          code: '23502',
          message:
            'null value in column "meeting_id" of relation "room_events" violates not-null constraint',
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    },
  });

  const ok = await store.verifyRoomKey('valid-room-secret');
  assert.equal(ok, true);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/rest\/v1\/rpc\/room_append$/);
  assert.deepEqual(calls[0].body, {
    p_key: 'valid-room-secret',
    p_id: null,
    p_meeting_id: null,
    p_type: null,
    p_payload: null,
  });
});

test('verifyRoomKey는 잘못되거나 회수된 키(28000 unauthorized)에서 인증 거절 오류를 던진다', async () => {
  const store = createSupabaseStore({
    ...BASE_CONFIG,
    fetchImpl: async () =>
      new Response(
        JSON.stringify({ code: '28000', message: 'unauthorized' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      ),
  });

  await assert.rejects(
    () => store.verifyRoomKey('revoked-key'),
    err => {
      assert.equal(isUnauthorizedKeyError(err), true);
      return true;
    }
  );
});

test('isUnauthorizedKeyError는 anon API key 오류나 서버 500과 입장키 거절을 구분한다', async () => {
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
