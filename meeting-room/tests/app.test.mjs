import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildAgentRoster, startMeetingRoom } from '../site/app.js';

import { createMiniDocument, readMiniFormData } from './support/mini-dom.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../..');

function unauthorizedError(message = 'unauthorized') {
  const err = new Error(message);
  err.status = 403;
  err.code = '28000';
  return err;
}

function createHarness({
  initialKey = '',
  initialEvents = [],
  validRoomKeys = ['valid-room-key', 'master-key'],
  validAdminKeys = ['master-key'],
  config = { name: '테스트 회의실', hero: './assets/room.webp', agents: [] },
  listEventsImpl,
  verifyRoomKeyImpl,
  listKeysImpl,
  appendEventImpl,
  revokeKeyImpl,
} = {}) {
  const { doc, root } = createMiniDocument();
  let storedKey = initialKey;
  let seq = initialEvents.length;
  let agentActive = true;
  const events = initialEvents.map(e => ({ ...e }));
  const calls = {
    listEvents: [],
    verifyRoomKey: [],
    listKeys: [],
    appendEvent: [],
    revokeKey: [],
  };
  const copied = [];

  const keyStorage = {
    read: () => storedKey,
    save: val => {
      storedKey = String(val || '').trim();
      return true;
    },
    clear: () => {
      storedKey = '';
    },
    publicConfig: () => ({
      url: 'https://example.supabase.co',
      key: 'anon-key',
    }),
  };

  const store = {
    async init() {
      return { mode: 'supabase', user: null, error: null };
    },
    async listEvents() {
      calls.listEvents.push(true);
      if (listEventsImpl) return listEventsImpl(events, calls);
      return events.map(e => ({ ...e, payload: { ...e.payload } }));
    },
    async verifyRoomKey(candidateKey) {
      calls.verifyRoomKey.push(candidateKey);
      if (verifyRoomKeyImpl) return verifyRoomKeyImpl(candidateKey);
      if (!validRoomKeys.includes(candidateKey)) {
        throw unauthorizedError('입장키 확인 실패: unauthorized');
      }
      return true;
    },
    async listKeys(adminKey) {
      calls.listKeys.push(adminKey);
      if (listKeysImpl) return listKeysImpl(adminKey);
      if (!validAdminKeys.includes(adminKey)) {
        throw unauthorizedError('키 목록 조회 실패: unauthorized');
      }
      return [
        {
          kind: 'agent',
          id: 'pickle',
          label: '피클',
          isAdmin: false,
          active: agentActive,
          createdAt: '2026-12-01T00:00:00Z',
        },
        {
          kind: 'room',
          id: 'web',
          label: '관리자',
          isAdmin: true,
          active: true,
          createdAt: '2026-12-01T00:00:00Z',
        },
      ];
    },
    async appendEvent(arg) {
      calls.appendEvent.push(arg);
      if (appendEventImpl) {
        const res = await appendEventImpl(arg, events);
        if (res) {
          events.push(res);
          return res;
        }
      }
      const keyUsed = arg.roomKey ?? storedKey;
      if (!validRoomKeys.includes(keyUsed)) {
        throw unauthorizedError('이벤트 추가 실패: unauthorized');
      }
      const ev = {
        id: arg.id,
        meetingId: arg.meetingId,
        type: arg.type,
        payload: { ...arg.payload },
        createdAt: '2026-12-02T00:00:00Z',
        actorId: 'web',
        sequence: ++seq,
      };
      events.push(ev);
      return ev;
    },
    async revokeKey(arg) {
      calls.revokeKey.push(arg);
      if (revokeKeyImpl) return revokeKeyImpl(arg);
      if (!validAdminKeys.includes(arg.adminKey)) {
        throw unauthorizedError('키 회수 실패: unauthorized');
      }
      if (arg.kind === 'agent') agentActive = false;
      return true;
    },
    async issueKey(arg) {
      agentActive = true;
      return { ...arg, secret: 'new-key' };
    },
  };

  let idCounter = 0;
  return {
    root,
    doc,
    store,
    calls,
    events,
    copied,
    readStoredKey: () => storedKey,
    setStoredKey: k => {
      storedKey = k;
    },
    async mount() {
      return startMeetingRoom({
        root,
        store,
        config,
        keyStorage,
        clipboard: {
          writeText: async text => {
            copied.push(text);
          },
        },
        confirmFn: () => true,
        locationUrl: () => 'https://room.example/',
        setDocumentTitle: title => {
          doc.title = title;
        },
        newId: () => `00000000-0000-4000-8000-${String(++idCounter).padStart(12, '0')}`,
        readForm: readMiniFormData,
      });
    },
    async click(selector) {
      const el = root.querySelector(selector);
      assert.ok(el, `클릭할 요소를 찾지 못했습니다: ${selector}`);
      await el.dispatchEvent({ type: 'click', target: el });
    },
    async change(selector, value) {
      const el = root.querySelector(selector);
      assert.ok(el, `변경할 요소를 찾지 못했습니다: ${selector}`);
      el.value = value;
      await el.dispatchEvent({ type: 'change', target: el });
    },
    async submit(formSelector, fields = {}) {
      const form = root.querySelector(formSelector);
      assert.ok(form, `제출할 폼을 찾지 못했습니다: ${formSelector}`);
      for (const [name, val] of Object.entries(fields)) {
        const input = form.querySelector(`[name="${name}"]`);
        assert.ok(input, `폼 필드(${name})를 찾지 못했습니다`);
        input.value = val;
      }
      await form.dispatchEvent({ type: 'submit', target: form });
    },
    notice: () => root.querySelector('#notice')?.textContent || '',
  };
}

test('잘못된 입장키는 저장하지 않고 오류를 표시하며, 곧바로 올바른 키로 교체해 입장할 수 있다', async () => {
  const h = createHarness({ initialKey: '' });
  await h.mount();
  await h.click('button[data-page="settings"]');

  await h.submit('#room-key-form', { roomKey: 'wrong-or-revoked' });

  assert.equal(h.readStoredKey(), '');
  assert.ok(h.root.querySelector('#room-key-form'), '입장 폼이 닫히면 안 됩니다');
  assert.doesNotMatch(h.notice(), /이제 기록을 남길 수 있습니다/);
  assert.match(
    h.root.querySelector('#room-key-form [role="alert"]')?.textContent || '',
    /잘못되었거나 회수된/
  );

  await h.submit('#room-key-form', { roomKey: 'valid-room-key' });

  assert.equal(h.readStoredKey(), 'valid-room-key');
  assert.equal(h.root.querySelector('#room-key-form'), null);
  assert.match(h.notice(), /이제 기록을 남길 수 있습니다/);
});

test('패널을 닫거나 방을 나간 뒤 뒤늦게 도착한 자동 관리키 조회 응답은 adminKey를 복구하지 않는다', async () => {
  const resolvers = [];
  const h = createHarness({
    initialKey: 'master-key',
    listKeysImpl: () =>
      new Promise(resolve => {
        resolvers.push(resolve);
      }),
  });
  const ctrl = await h.mount();
  await h.click('button[data-page="settings"]');

  const openPromise = h.click('button[data-action="open-manage"]');
  await Promise.resolve();
  await h.click('button[data-action="close-manage"]');

  resolvers[0]([
    { kind: 'room', id: 'web', label: '관리자', isAdmin: true, active: true },
  ]);
  await openPromise;

  assert.equal(ctrl.getState().adminKey, '');
  const reopenPromise = h.click('button[data-action="open-manage"]');
  await Promise.resolve();
  assert.equal(h.calls.listKeys.length, 2, '닫은 뒤 다시 열면 새로 검증을 시도해야 합니다');
  resolvers[1]([
    { kind: 'room', id: 'web', label: '관리자', isAdmin: true, active: true },
  ]);
  await reopenPromise;

  // 방 나가기 후 일반 참여자 키로 다시 입장해도 이전 pending check 가 adminKey 를 복원하지 않아야 한다.
  const leaveResolvers = [];
  const h2 = createHarness({
    initialKey: 'master-key',
    listKeysImpl: () =>
      new Promise(resolve => {
        leaveResolvers.push(resolve);
      }),
  });
  const ctrl2 = await h2.mount();
  await h2.click('button[data-page="settings"]');
  const open2 = h2.click('button[data-action="open-manage"]');
  await Promise.resolve();
  await h2.click('button[data-action="leave-room"]');
  h2.setStoredKey('valid-room-key');
  leaveResolvers[0]([
    { kind: 'room', id: 'web', label: '관리자', isAdmin: true, active: true },
  ]);
  await open2;
  assert.equal(ctrl2.getState().adminKey, '');
});

test('부팅 시 저장된 입장키가 이미 회수된 상태면 키를 비우고 재입력 화면을 연다', async () => {
  const h = createHarness({
    initialKey: 'revoked-saved-key',
    validRoomKeys: ['fresh-room-key'],
  });
  const ctrl = await h.mount();

  assert.equal(h.readStoredKey(), '');
  assert.equal(ctrl.getState().joinOpen, true);
  assert.match(h.notice(), /잘못되었거나 회수되었습니다/);

  await h.click('button[data-page="settings"]');
  assert.ok(h.root.querySelector('#room-key-form'));
  await h.submit('#room-key-form', { roomKey: 'fresh-room-key' });
  assert.equal(h.readStoredKey(), 'fresh-room-key');
});

test('빈 room-config에서 agent.added 이벤트로 연결된 단일 에이전트를 기본 선택해 복사·상태·답변 저장을 수행한다', async () => {
  const h = createHarness({
    initialKey: 'valid-room-key',
    initialEvents: [
      {
        id: 'ev-m1',
        meetingId: 'm1',
        type: 'meeting.created',
        payload: { title: '주간 회의', url: 'https://meet.google.com/abc-defg-hij' },
        createdAt: '2026-12-01T00:00:00Z',
        sequence: 1,
      },
      {
        id: 'ev-s1',
        meetingId: 'm1',
        type: 'source.added',
        payload: { id: 'src1', label: '원문 1', text: '발언 내용' },
        createdAt: '2026-12-01T00:01:00Z',
        sequence: 2,
      },
      {
        id: 'ev-a1',
        meetingId: 'room',
        type: 'agent.added',
        payload: { id: 'pickle', name: '피클', role: '진행' },
        createdAt: '2026-12-01T00:02:00Z',
        sequence: 3,
      },
    ],
  });
  const ctrl = await h.mount();
  await h.click('button[data-page="summary"]');

  assert.equal(ctrl.getState().agentId, 'pickle');
  assert.equal(h.root.querySelector('#agent')?.value, 'pickle');
  assert.equal(h.root.querySelector('button[data-action="copy"]')?.disabled, false);
  assert.equal(h.root.querySelector('button[data-action="status"]')?.disabled, false);

  await h.click('button[data-action="copy"]');
  assert.equal(h.copied.length, 1);
  assert.match(h.copied[0], /당신은 피클입니다/);

  await h.change('#agent-status', '전달함');
  await h.click('button[data-action="status"]');
  const statusEvent = h.calls.appendEvent.find(c => c.type === 'agent.status');
  assert.equal(statusEvent.payload.agentId, 'pickle');
  assert.equal(statusEvent.payload.status, '전달함');

  await h.submit('#summary-form', { text: '요약 답변 본문' });
  const summaryEvent = h.calls.appendEvent.find(c => c.type === 'summary.added');
  assert.equal(summaryEvent.payload.agentId, 'pickle');
  assert.equal(summaryEvent.payload.text, '요약 답변 본문');
});

test('에이전트가 하나도 연결되지 않으면 요약 화면의 복사·상태·답변 저장 액션이 비활성화된다', async () => {
  const h = createHarness({
    initialKey: 'valid-room-key',
    initialEvents: [
      {
        id: 'ev-m1',
        meetingId: 'm1',
        type: 'meeting.created',
        payload: { title: '주간 회의', url: 'https://meet.google.com/abc-defg-hij' },
        createdAt: '2026-12-01T00:00:00Z',
        sequence: 1,
      },
      {
        id: 'ev-s1',
        meetingId: 'm1',
        type: 'source.added',
        payload: { id: 'src1', label: '원문 1', text: '발언 내용' },
        createdAt: '2026-12-01T00:01:00Z',
        sequence: 2,
      },
    ],
  });
  await h.mount();
  await h.click('button[data-page="summary"]');

  assert.equal(h.root.querySelector('#agent')?.disabled, true);
  assert.equal(h.root.querySelector('button[data-action="copy"]')?.disabled, true);
  assert.equal(h.root.querySelector('#agent-status')?.disabled, true);
  assert.equal(h.root.querySelector('button[data-action="status"]')?.disabled, true);
  assert.equal(h.root.querySelector('#summary-form button')?.disabled, true);
});

test('회수된 에이전트는 좌석에서는 빠지지만 과거 답변 열람 선택지에는 남아 검토할 수 있다', async () => {
  const h = createHarness({
    initialKey: 'valid-room-key',
    initialEvents: [
      {
        id: 'ev-m1',
        meetingId: 'm1',
        type: 'meeting.created',
        payload: { title: '주간 회의', url: 'https://meet.google.com/abc-defg-hij' },
        createdAt: '2026-12-01T00:00:00Z',
        sequence: 1,
      },
      {
        id: 'ev-s1',
        meetingId: 'm1',
        type: 'source.added',
        payload: { id: 'src1', label: '원문 1', text: '발언 내용' },
        createdAt: '2026-12-01T00:01:00Z',
        sequence: 2,
      },
      {
        id: 'ev-a1',
        meetingId: 'room',
        type: 'agent.added',
        payload: { id: 'pickle', name: '피클', role: '진행' },
        createdAt: '2026-12-01T00:02:00Z',
        sequence: 3,
      },
      {
        id: 'ev-a2',
        meetingId: 'room',
        type: 'agent.added',
        payload: { id: 'muse', name: '뮤즈', role: 'UX' },
        createdAt: '2026-12-01T00:03:00Z',
        sequence: 4,
      },
      {
        id: 'ev-sum1',
        meetingId: 'm1',
        type: 'summary.added',
        payload: {
          id: 'sum-pickle-1',
          sourceId: 'src1',
          agentId: 'pickle',
          text: '회수 전 피클의 검토 대기 답변',
        },
        createdAt: '2026-12-01T00:04:00Z',
        sequence: 5,
      },
      {
        id: 'ev-rem1',
        meetingId: 'room',
        type: 'agent.removed',
        payload: { id: 'pickle' },
        createdAt: '2026-12-01T00:05:00Z',
        sequence: 6,
      },
    ],
  });
  await h.mount();
  await h.click('button[data-page="summary"]');

  const seatTexts = h.root.querySelectorAll('.seat').map(el => el.textContent);
  assert.equal(seatTexts.length, 1);
  assert.match(seatTexts[0], /뮤즈/);
  assert.doesNotMatch(seatTexts[0], /피클/);

  const agentOptions = h.root
    .querySelectorAll('#agent option')
    .map(opt => ({ value: opt.getAttribute('value'), text: opt.textContent }));
  assert.equal(agentOptions.some(o => o.value === 'pickle' && /회수됨/.test(o.text)), true);

  await h.change('#agent', 'pickle');
  assert.ok(h.root.querySelector('#summary-sum-pickle-1'), '회수된 에이전트의 과거 답변이 보여야 합니다');
  assert.equal(h.root.querySelector('button[data-action="copy"]')?.disabled, true);
  assert.equal(h.root.querySelector('#summary-form button')?.disabled, true);
  assert.equal(h.root.querySelector('.review-form button')?.disabled, false);
});

test('좌석 회수(agent.removed)는 만료된 입장키 대신 관리키를 사용해 기록하고, 실패 시 재시도 UI를 유지한다', async () => {
  let failOnce = true;
  const h = createHarness({
    initialKey: 'expired-room-key',
    verifyRoomKeyImpl: async key => {
      if (key === 'expired-room-key') return true;
      throw unauthorizedError();
    },
    initialEvents: [
      {
        id: 'ev-a1',
        meetingId: 'room',
        type: 'agent.added',
        payload: { id: 'pickle', name: '피클', role: '진행' },
        createdAt: '2026-12-01T00:02:00Z',
        sequence: 1,
      },
    ],
    appendEventImpl: async arg => {
      if (arg.type === 'agent.removed' && failOnce) {
        failOnce = false;
        throw new Error('500 upstream failure');
      }
      return null;
    },
  });

  await h.mount();
  await h.click('button[data-page="settings"]');
  await h.click('button[data-action="open-manage"]');
  await h.submit('#master-key-form', { masterKey: 'master-key' });

  await h.click('button[data-action="revoke-key"][data-id="pickle"]');

  assert.equal(h.calls.appendEvent[0].roomKey, 'master-key');
  assert.ok(
    h.root.querySelector('[data-action="retry-remove-seat"][data-id="pickle"]'),
    '실패 후에도 재시도 버튼이 화면에 남아 있어야 합니다'
  );
  assert.match(h.notice(), /좌석 기록\(agent\.removed\)은 남기지 못했습니다/);

  await h.click('button[data-action="retry-remove-seat"][data-id="pickle"]');

  assert.equal(h.calls.appendEvent.length, 2);
  assert.equal(h.calls.appendEvent[1].id, h.calls.appendEvent[0].id);
  assert.equal(
    h.calls.appendEvent[1].payload.registrationEventId,
    h.calls.appendEvent[0].payload.registrationEventId
  );
  assert.equal(h.calls.appendEvent[1].roomKey, 'master-key');
  assert.equal(
    h.root.querySelector('[data-action="retry-remove-seat"][data-id="pickle"]'),
    null
  );
  assert.match(h.notice(), /좌석 정리\(agent\.removed\)를 완료했습니다/);
});

test('키 회수 직후 새로 읽은 최신 등록 이벤트를 기준으로 좌석을 정리한다', async () => {
  let reads = 0;
  const oldAdd = { id: 'old-add', meetingId: 'room', type: 'agent.added', payload: { id: 'pickle', name: 'old' }, sequence: 1 };
  const newAdd = { id: 'new-add', meetingId: 'room', type: 'agent.added', payload: { id: 'pickle', name: 'new' }, sequence: 2 };
  const h = createHarness({
    initialKey: 'master-key',
    initialEvents: [oldAdd],
    listEventsImpl: async events => {
      reads++;
      if (reads === 2) events.push(newAdd);
      return events.map(e => ({ ...e, payload: { ...e.payload } }));
    },
  });

  await h.mount();
  await h.click('button[data-page="settings"]');
  await h.click('button[data-action="open-manage"]');
  await h.click('button[data-action="revoke-key"][data-id="pickle"]');

  const removal = h.calls.appendEvent.find(event => event.type === 'agent.removed');
  assert.equal(removal.payload.registrationEventId, 'new-add');
  assert.equal(buildAgentRoster(h.events).active.length, 0);
});

test('회수 성공 뒤 등록 조회와 키 목록 조회가 실패해도 좌석 정리를 재시도해 최신 등록을 정리한다', async () => {
  let eventReads = 0;
  let keyReads = 0;
  const oldAdd = { id: 'old-add', meetingId: 'room', type: 'agent.added', payload: { id: 'pickle', name: 'old' }, sequence: 1 };
  const newAdd = { id: 'new-add', meetingId: 'room', type: 'agent.added', payload: { id: 'pickle', name: 'new' }, sequence: 2 };
  const h = createHarness({
    initialKey: 'master-key',
    initialEvents: [oldAdd],
    listEventsImpl: async events => {
      eventReads++;
      if (eventReads === 2) throw new Error('events offline');
      if (eventReads === 3) events.push(newAdd);
      return events.map(e => ({ ...e, payload: { ...e.payload } }));
    },
    listKeysImpl: async () => {
      keyReads++;
      if (keyReads === 2) throw new Error('keys offline');
      return [{ kind: 'agent', id: 'pickle', active: keyReads === 1 }];
    },
  });

  await h.mount();
  await h.click('button[data-page="settings"]');
  await h.click('button[data-action="open-manage"]');
  await h.click('button[data-action="revoke-key"][data-id="pickle"]');
  assert.match(h.notice(), /회수했지만 좌석 기록\(agent\.removed\)은 남기지 못했습니다/);
  assert.doesNotMatch(h.notice(), /키를 회수하지 못했습니다/);
  assert.ok(h.root.querySelector('[data-action="retry-remove-seat"][data-id="pickle"]'));
  assert.equal(h.calls.appendEvent.length, 0);

  await h.click('[data-action="retry-remove-seat"][data-id="pickle"]');
  assert.ok(h.root.querySelector('[data-action="retry-remove-seat"][data-id="pickle"]'));
  assert.equal(h.calls.appendEvent.length, 0);

  await h.click('[data-action="retry-remove-seat"][data-id="pickle"]');
  const removal = h.calls.appendEvent.find(event => event.type === 'agent.removed');
  assert.equal(removal.payload.registrationEventId, 'new-add');
  assert.equal(buildAgentRoster(h.events).active.length, 0);
  assert.equal(h.root.querySelector('[data-action="retry-remove-seat"][data-id="pickle"]'), null);
});

test('저장 시 입장키가 회수돼 28000이 나도 작성 중이던 답변 입력과 대기 저장이 유지돼 새 키 입력 후 이어서 저장된다', async () => {
  let activeKey = 'old-room-key';
  const h = createHarness({
    initialKey: 'old-room-key',
    validRoomKeys: ['old-room-key', 'new-room-key'],
    verifyRoomKeyImpl: async key => {
      if (key === activeKey) return true;
      throw unauthorizedError('입장키 확인 실패: unauthorized');
    },
    initialEvents: [
      {
        id: 'ev-m1',
        meetingId: 'm1',
        type: 'meeting.created',
        payload: { title: '주간 회의', url: 'https://meet.google.com/abc-defg-hij' },
        createdAt: '2026-12-01T00:00:00Z',
        sequence: 1,
      },
      {
        id: 'ev-s1',
        meetingId: 'm1',
        type: 'source.added',
        payload: { id: 'src1', label: '원문 1', text: '발언 내용' },
        createdAt: '2026-12-01T00:01:00Z',
        sequence: 2,
      },
      {
        id: 'ev-a1',
        meetingId: 'room',
        type: 'agent.added',
        payload: { id: 'pickle', name: '피클', role: '진행' },
        createdAt: '2026-12-01T00:02:00Z',
        sequence: 3,
      },
    ],
    appendEventImpl: async arg => {
      if ((arg.roomKey ?? h.readStoredKey()) !== activeKey) {
        throw unauthorizedError('이벤트 추가 실패: unauthorized');
      }
      return null;
    },
  });

  await h.mount();
  await h.click('button[data-page="summary"]');

  // 화면을 연 뒤 서버에서 기존 입장키가 회수되고 새 입장키로 교체된 상황을 재현한다.
  activeKey = 'new-room-key';

  await h.submit('#summary-form', { text: '작성 중이던 중요한 에이전트 답변' });

  // 1) 28000 실패 직후 입력 폼이 덮어써지지 않고 답변 textarea가 그대로 남아 있어야 한다.
  assert.equal(h.readStoredKey(), '');
  assert.equal(
    h.root.querySelector('#summary-form textarea[name="text"]')?.value,
    '작성 중이던 중요한 에이전트 답변'
  );
  assert.match(h.notice(), /작성한 내용은 그대로 유지/);

  // 2) 설정 화면에서 새 키로 교체하지 않고 요약 화면으로 돌아가도 대기 중 입력이 보존돼야 한다.
  await h.click('button[data-page="settings"]');
  assert.match(
    h.root.querySelector('#room-key-form')?.textContent || '',
    /아직 저장하지 못한 기록이 대기 중입니다/
  );
  await h.click('button[data-page="summary"]');
  assert.equal(
    h.root.querySelector('#summary-form textarea[name="text"]')?.value,
    '작성 중이던 중요한 에이전트 답변'
  );

  // 3) 수정한 내용을 보존하고, 입장만으로 이전 내용이 자동 저장되지 않는다.
  h.root.querySelector('#summary-form textarea[name="text"]').value = '수정한 답변';
  await h.click('button[data-page="settings"]');
  await h.submit('#room-key-form', { roomKey: 'new-room-key' });

  assert.equal(h.readStoredKey(), 'new-room-key');
  assert.equal(h.calls.appendEvent.filter(c => c.type === 'summary.added').length, 1);
  await h.click('button[data-page="summary"]');
  assert.equal(h.root.querySelector('#summary-form textarea[name="text"]').value, '수정한 답변');
  await h.submit('#summary-form');
  const savedSummaries = h.calls.appendEvent.filter(c => c.type === 'summary.added');
  assert.equal(savedSummaries.length, 2);
  assert.equal(savedSummaries[1].id, savedSummaries[0].id);
  assert.equal(savedSummaries[1].payload.text, '수정한 답변');
  assert.equal(h.events.some(e => e.type === 'summary.added' && e.payload.text === '수정한 답변'), true);
});

test('meeting-room/package.mjs는 테스트 디렉터리 없이 정적 사이트와 0006 마이그레이션을 정상 패키징한다', () => {
  const base = mkdtempSync(path.join(os.tmpdir(), 'meeting-room-pkg-'));
  const siteOut = path.join(base, 'site');
  const templateOut = path.join(base, 'template');
  try {
    execFileSync('node', ['meeting-room/package.mjs', siteOut, templateOut], {
      cwd: repoRoot,
    });
    assert.equal(existsSync(path.join(siteOut, 'app.js')), true);
    assert.equal(existsSync(path.join(templateOut, 'meeting-room/supabase/migrations/0006_verify_room_key.sql')), true);
    assert.equal(existsSync(path.join(siteOut, 'tests')), false);
    assert.equal(existsSync(path.join(templateOut, 'meeting-room/tests')), false);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test('새 등록 뒤 이전 좌석 정리를 재시도하지 않고 경합한 정리도 새 좌석을 지우지 않는다', async () => {
  let failOnce = true;
  const initial = { id: 'old-add', meetingId: 'room', type: 'agent.added', payload: { id: 'pickle', name: 'old' }, sequence: 1 };
  const h = createHarness({ initialKey: 'master-key', initialEvents: [initial], appendEventImpl: async arg => {
    if (arg.type === 'agent.removed' && failOnce) { failOnce = false; throw new Error('offline'); }
    return null;
  } });
  await h.mount();
  await h.click('button[data-page="settings"]');
  await h.click('button[data-action="open-manage"]');
  await h.click('button[data-action="revoke-key"][data-id="pickle"]');
  assert.ok(h.root.querySelector('[data-action="retry-remove-seat"][data-id="pickle"]'));
  const newAdd = { id: 'new-add', meetingId: 'room', type: 'agent.added', payload: { id: 'pickle', name: 'new' }, sequence: 2 };
  h.events.push(newAdd);
  await h.click('[data-action="retry-remove-seat"][data-id="pickle"]');
  assert.equal(h.calls.appendEvent.length, 1);
  assert.equal(h.root.querySelector('[data-action="retry-remove-seat"][data-id="pickle"]'), null);
  const removal = { type: 'agent.removed', payload: { id: 'pickle', registrationEventId: 'old-add' } };
  assert.equal(buildAgentRoster([initial, newAdd, removal]).active[0].name, 'new');
  assert.equal(buildAgentRoster([initial, { type: 'agent.removed', payload: { id: 'pickle' } }]).active.length, 0);
});

test('같은 세션에서 키를 재발급하면 이전 좌석 정리를 취소한다', async () => {
  const h = createHarness({ initialKey: 'master-key', initialEvents: [
    { id: 'old-add', meetingId: 'room', type: 'agent.added', payload: { id: 'pickle', name: 'old' }, sequence: 1 },
  ], appendEventImpl: async arg => { if (arg.type === 'agent.removed') throw new Error('offline'); return null; } });
  await h.mount();
  await h.click('button[data-page="settings"]');
  await h.click('button[data-action="open-manage"]');
  await h.click('button[data-action="revoke-key"][data-id="pickle"]');
  assert.ok(h.root.querySelector('[data-action="retry-remove-seat"][data-id="pickle"]'));
  await h.submit('#issue-key-form', { kind: 'agent', id: 'pickle', label: 'new' });
  assert.equal(h.root.querySelector('[data-action="retry-remove-seat"][data-id="pickle"]'), null);
  assert.equal(h.calls.appendEvent.length, 1);
});

test('저장 성공 후 새로고침 실패는 저장 실패로 재대기하지 않는다', async () => {
  let failAuth = true;
  const h = createHarness({ initialKey: 'master-key', appendEventImpl: async arg => {
    if (arg.type === 'meeting.created' && failAuth) { failAuth = false; throw unauthorizedError(); }
    return null;
  } });
  await h.mount();
  await h.submit('#create', { title: '회의', url: 'https://meet.google.com/abc-defg-hij' });
  await h.click('button[data-page="settings"]');
  await h.submit('#room-key-form', { roomKey: 'master-key' });
  await h.click('button[data-page="room"]');
  h.store.listEvents = async () => { throw new Error('offline'); };
  await h.submit('#create');
  assert.equal(h.calls.appendEvent.length, 2);
  assert.match(h.notice(), /기록은 저장했지만/);
  await h.click('button[data-page="settings"]');
  assert.equal(h.root.querySelector('[data-action="retry-pending-save"]'), null);
  assert.equal(h.root.querySelector('[data-action="discard-pending-save"]'), null);
});

test('결과가 불확실한 저장을 같은 내용과 ID로 확인해도 이후 수정은 보존한다', async () => {
  let attempts = 0;
  const h = createHarness({ initialKey: 'master-key', appendEventImpl: async arg => {
    if (arg.type === 'meeting.created') {
      attempts++;
      if (attempts === 1) throw unauthorizedError();
      if (attempts === 2) throw new Error('offline');
      if (attempts === 3) throw unauthorizedError();
    }
    return null;
  } });
  await h.mount();
  await h.submit('#create', { title: '첫 내용', url: 'https://meet.google.com/abc-defg-hij' });
  await h.click('button[data-page="settings"]');
  await h.submit('#room-key-form', { roomKey: 'master-key' });
  await h.click('button[data-page="room"]');
  await h.submit('#create', { title: '저장할 내용' });
  h.root.querySelector('#create input[name="title"]').value = '나중 수정';
  await h.click('button[data-page="settings"]');
  await h.click('[data-action="retry-pending-save"]');
  assert.equal(h.calls.appendEvent[2].id, h.calls.appendEvent[1].id);
  assert.equal(h.calls.appendEvent[2].payload.title, '저장할 내용');
  await h.submit('#room-key-form', { roomKey: 'master-key' });
  await h.click('[data-action="retry-pending-save"]');
  assert.equal(h.calls.appendEvent[3].id, h.calls.appendEvent[1].id);
  assert.equal(h.calls.appendEvent[3].payload.title, '저장할 내용');
  await h.click('button[data-page="room"]');
  assert.equal(h.root.querySelector('#create input[name="title"]').value, '나중 수정');
});
