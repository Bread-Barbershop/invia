/**
 * Storage port: init() -> {mode, user, error}; listEvents() -> events;
 * appendEvent({id?, meetingId, type, payload}) -> event. Events contain id,
 * meetingId, type, payload, createdAt,
 * actorId and sequence. Implementations must preserve event payloads and handle
 * retries using the same id without writing a second event.
 *
 * This default adapter is process-memory only: every reload starts empty.
 */
export function createStore() {
  const events = [];
  const state = { mode: 'memory', user: null, error: null };
  const clone = value => structuredClone(value);
  function canonical(value) {
    if (!value || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonical);
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map(key => [key, canonical(value[key])])
    );
  }
  return {
    async init() {
      return { ...state };
    },
    async listEvents() {
      return clone(events);
    },
    async appendEvent({ id = crypto.randomUUID(), meetingId, type, payload }) {
      const previous = events.find(event => event.id === id);
      if (previous) {
        if (
          previous.meetingId !== meetingId ||
          previous.type !== type ||
          JSON.stringify(canonical(previous.payload)) !==
            JSON.stringify(canonical(payload))
        )
          throw new Error('같은 이벤트 ID에 다른 내용이 이미 있습니다.');
        return clone(previous);
      }
      const event = {
        id,
        meetingId,
        type,
        payload: clone(payload),
        createdAt: new Date().toISOString(),
        actorId: null,
        sequence: events.length + 1,
      };
      events.push(event);
      return clone(event);
    },
  };
}

/** Reserved adapter factory. A future implementation should satisfy the port
 * above; no Supabase client, credentials, network calls or persistence exist. */
export function createSupabaseStore() {
  throw new Error('Supabase 연결은 아직 구현되지 않았습니다.');
}
