/**
 * Supabase 저장소 어댑터 — meeting-room/site/store.js 의 createSupabaseStore() 자리.
 *
 * 설계
 *  · 읽기: anon(publishable) 키로 `room_events` 를 그대로 SELECT (RLS 정책이 허용한 경우).
 *  · 쓰기: `rpc/room_append` 한 곳으로만. 회의실 키(p_key)가 있어야 하며,
 *          DB가 actor_id='web' 을 서버에서 강제한다.
 *          (에이전트는 같은 함수를 x-agent-key 헤더로 호출하고 actor_id가 자기 id로 기록된다.)
 *  · 외부 라이브러리 없음: npm 설치·CDN 없이 GitHub Pages에서 그대로 동작.
 *
 * 사용
 *   import { createSupabaseStore } from './store.supabase.js';
 *   import { supabaseConfig } from './supabase-config.js';
 *   const store = createSupabaseStore({ ...supabaseConfig, roomKey: () => localStorage.getItem('…') || '' });
 *
 * 보안: 여기에 들어가는 키는 publishable 과 "회의실 키"뿐이다.
 *       service_role(secret) 키는 절대 브라우저 코드에 넣지 않는다.
 */

const TABLE = 'room_events';
const RPC = 'room_append';
const PAGE = 1000; // PostgREST 기본 최대 행 수

function canonical(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonical);
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map(key => [key, canonical(value[key])])
  );
}
const stable = value => JSON.stringify(canonical(value));

function toEvent(row) {
  return {
    id: row.id,
    meetingId: row.meeting_id,
    type: row.type,
    payload: row.payload ?? {},
    createdAt: row.created_at,
    actorId: row.actor_id ?? null,
    sequence: Number(row.sequence),
  };
}

export function createSupabaseStore({
  url,
  key,
  roomKey = '',
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!url || !key) throw new Error('Supabase URL과 publishable 키가 필요합니다.');
  if (typeof fetchImpl !== 'function') throw new Error('fetch를 사용할 수 없습니다.');
  const base = url.replace(/\/+$/, '') + '/rest/v1';
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  };
  const state = { mode: 'supabase', user: null, error: null };
  // 회의실 키는 저장 직후부터 반영되어야 하므로 문자열과 함수 둘 다 받는다.
  const roomKeyValue = () =>
    String((typeof roomKey === 'function' ? roomKey() : roomKey) || '').trim();

  async function check(res, what) {
    if (res.ok) return res;
    let body = null;
    try {
      body = await res.json();
    } catch {
      /* 본문이 없거나 JSON이 아니면 상태 코드만 남긴다 */
    }
    const message = body?.message || body?.error || `${res.status}`;
    const error = new Error(`${what} 실패: ${message}`);
    error.status = res.status;
    error.code = body?.code;
    throw error;
  }

  return {
    /** 연결 상태만 알려준다. 실패해도 throw하지 않고 error 필드로 돌려준다. */
    async init() {
      try {
        await check(
          await fetchImpl(`${base}/${TABLE}?select=id&limit=1`, { headers }),
          '연결 확인'
        );
        state.error = null;
        state.mode = 'supabase';
      } catch (e) {
        state.error = e.message;
        state.mode = 'error';
      }
      return { ...state };
    },

    async listEvents() {
      const events = [];
      for (let from = 0; ; from += PAGE) {
        const res = await check(
          await fetchImpl(`${base}/${TABLE}?select=*&order=sequence.asc`, {
            headers: { ...headers, Range: `${from}-${from + PAGE - 1}` },
          }),
          '이벤트 목록 조회'
        );
        const rows = await res.json();
        events.push(...rows.map(toEvent));
        if (rows.length < PAGE) break;
      }
      return events;
    },

    async appendEvent({ id = crypto.randomUUID(), meetingId, type, payload }) {
      const keyValue = roomKeyValue();
      if (!keyValue)
        throw new Error('회의실 키가 없습니다. 설정에서 회의실 키를 먼저 입력해 주세요.');
      const res = await check(
        await fetchImpl(`${base}/rpc/${RPC}`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            p_key: keyValue,
            p_id: id,
            p_meeting_id: meetingId,
            p_type: type,
            p_payload: payload,
          }),
        }),
        '이벤트 추가'
      );
      return toEvent(await res.json());
    },
  };
}

/** 메모리 저장소는 붙이지 않는다.
 *  createStore() 쪽 분기는 store.js 주석의 예시를 따른다. */
export { stable as _stableForTests };
