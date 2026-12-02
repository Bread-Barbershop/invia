import { agentGuideText, renderConnectionSettings } from './connection-settings.js';
import { roomConfig as defaultRoomConfig } from './room-config.js';
import {
  clearRoomKey,
  createStore,
  isUnauthorizedKeyError,
  publicConfig,
  readRoomKey,
  saveRoomKey,
} from './store.js';
import { readTactiqInput } from './transcript.js';

const esc = x =>
  String(x ?? '').replace(
    /[&<>"'\r]/g,
    c =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '\r': '&#13;',
      })[c]
  );

/** 키 관리 오류를 화면 문구로 바꿔 준다. */
const MASTER_ONLY =
  '회의실 관리키(마스터키)가 아닙니다. 지금 키로는 이 화면을 열 수 없습니다. 회의실 관리키를 입력해 주세요.';

const keyErrorText = (err, fallback) => {
  if (isUnauthorizedKeyError(err)) return MASTER_ONLY;
  if (err?.status === 404) return '이미 없어진 키입니다. 목록을 새로 고쳤습니다.';
  const message = String(err?.message || err || '');
  if (/key not found/i.test(message)) return '이미 없어진 키입니다. 목록을 새로 고쳤습니다.';
  return message && !/^\d{3}$/.test(message)
    ? message.replace(' 실패: ', ' — ')
    : `${fallback} (${message || '알 수 없는 오류'})`;
};

export function buildAgentRoster(events = [], configuredAgents = []) {
  const activeMap = new Map();
  const knownMap = new Map();
  const registrations = new Map();
  for (const item of configuredAgents || []) {
    if (!item?.id) continue;
    activeMap.set(item.id, item);
    knownMap.set(item.id, item);
  }
  for (const e of events) {
    if (e.type === 'agent.added' && e.payload?.id) {
      registrations.set(e.payload.id, e.id);
      activeMap.set(e.payload.id, e.payload);
      knownMap.set(e.payload.id, e.payload);
    }
    if (e.type === 'agent.removed' && e.payload?.id) {
      if (Object.hasOwn(e.payload, 'registrationEventId') &&
          e.payload.registrationEventId !== (registrations.get(e.payload.id) || null)) continue;
      activeMap.delete(e.payload.id);
    }
  }
  return { active: [...activeMap.values()], known: knownMap };
}

export function buildSummaryAgents(active, known, summaries = []) {
  const activeIds = new Set(active.map(a => a.id));
  const result = active.map(a => ({ ...a, removed: false }));
  const seen = new Set(activeIds);
  for (const s of summaries) {
    const targetId = s?.payload?.agentId;
    if (!targetId || seen.has(targetId)) continue;
    seen.add(targetId);
    const meta = known.get(targetId) || { id: targetId, name: targetId, role: '' };
    result.push({ ...meta, id: targetId, removed: true });
  }
  return result;
}

const date = x => {
  try {
    return new Date(x).toLocaleString('ko-KR');
  } catch {
    return '';
  }
};

const avatar = a =>
  /^\.\/assets\/[\w.-]+$/.test(a.avatar || '')
    ? `<img src="${esc(a.avatar)}" alt="">`
    : '<span class="avatar-fallback">●</span>';

const options = (items, value, label) =>
  items
    .map(x => `<option value="${esc(value(x))}">${esc(label(x))}</option>`)
    .join('');

const formatAgentLabel = a => {
  const base = [a.name || a.id, a.role]
    .map(x => String(x || '').trim())
    .filter(Boolean)
    .join(' · ');
  return a.removed ? `${base || a.id} (회수됨)` : base || a.id;
};

function meetUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' &&
      u.hostname === 'meet.google.com' &&
      !u.port &&
      !u.username &&
      !u.password &&
      /^\/(?:[a-z]{3}-[a-z]{4}-[a-z]{3}|lookup\/[\w.-]+)\/?$/i.test(u.pathname)
      ? u.href
      : '';
  } catch {
    return '';
  }
}

export async function startMeetingRoom({
  root = typeof document !== 'undefined' ? document.querySelector('#app') : null,
  store: providedStore,
  config = defaultRoomConfig,
  keyStorage = {
    read: readRoomKey,
    save: saveRoomKey,
    clear: clearRoomKey,
    publicConfig,
  },
  clipboard = globalThis.navigator?.clipboard,
  confirmFn = value =>
    typeof globalThis.window?.confirm === 'function'
      ? globalThis.window.confirm(value)
      : true,
  locationUrl = () => globalThis.location?.href || '',
  setDocumentTitle = title => {
    if (typeof document !== 'undefined') document.title = title;
  },
  newId = () => crypto.randomUUID(),
  readTranscript = readTactiqInput,
  readForm = form => new FormData(form),
} = {}) {
  const app = root;
  if (!app) return null;
  // Supabase 설정(site/supabase-config.js)이 있으면 서버 저장, 없으면 메모리 저장.
  const store = providedStore || (await createStore());
  setDocumentTitle(config.name);

  let state = { mode: 'memory', user: null },
    events = [],
    selected = '',
    page = 'room',
    sourceId = '',
    agentId = '',
    busy = false;

  // 설정 화면 상태.
  //  · 입장 전에는 「회의실 입장하기」만, 입장 후에는 「에이전트 입장하기」·「회의실 관리하기」·「회의실 나가기」.
  //  · 에이전트 입장키 발급과 회의실 관리는 모두 회의실 관리키(마스터키)로 연다.
  //  · 회의실 관리키는 저장하지 않고 이 화면 메모리에만 둔다(닫으면 지워짐).
  let joinOpen = !keyStorage.read(),
    joinError = '',
    agentOpen = false,
    manageOpen = false,
    adminKey = '',
    keyRows = null,
    keyError = '',
    issuedKey = null,
    keyBusy = false,
    masterChecking = false,
    autoNote = '',
    autoCheckedKey = '',
    masterCheckToken = 0,
    pendingSave = null;

  const pendingSeatRemovals = new Map();

  const id = () => newId();

  const keyUi = () => ({
    joinOpen,
    joinError,
    hasPendingSave: Boolean(pendingSave),
    hasAmbiguousSave: Boolean(pendingSave?.ambiguous),
    agentOpen,
    manageOpen,
    joined: Boolean(keyStorage.read()),
    masterVerified: Boolean(adminKey),
    checking: masterChecking,
    autoNote,
    keys: keyRows,
    panelError: keyError,
    pendingSeatRemovals: [...pendingSeatRemovals.values()],
    issued: issuedKey,
    busy: keyBusy,
    endpoint: keyStorage.publicConfig() || {},
    roomUrl: locationUrl(),
  });

  function resetMasterState({ closePanels = true } = {}) {
    masterCheckToken += 1;
    if (closePanels) {
      agentOpen = false;
      manageOpen = false;
    }
    adminKey = '';
    keyRows = null;
    keyError = '';
    issuedKey = null;
    autoNote = '';
    autoCheckedKey = '';
    masterChecking = false;
    keyBusy = false;
  }

  const status = message => {
    const n = app.querySelector('#notice');
    if (n) n.textContent = message;
  };

  async function openMaster(screen) {
    if (screen === 'agent') {
      agentOpen = true;
      manageOpen = false;
    } else {
      manageOpen = true;
      agentOpen = false;
    }
    keyError = '';
    render();
    // 이미 확인한 회의실 관리키를 이 화면 메모리에 들고 있으면 다시 묻지 않는다.
    if (adminKey) return;
    const stored = keyStorage.read();
    if (!stored || autoCheckedKey === stored) return;
    autoCheckedKey = stored;
    const token = ++masterCheckToken;
    masterChecking = true;
    let noticeText = '';
    render();
    try {
      const rows = await store.listKeys(stored);
      if (
        token !== masterCheckToken ||
        keyStorage.read() !== stored ||
        (!agentOpen && !manageOpen)
      ) {
        return;
      }
      keyRows = rows;
      adminKey = stored;
      autoNote = 'auto';
      noticeText =
        '지금 입장한 회의실 입장키가 회의실 관리키여서 다시 입력하지 않고 열었습니다.';
    } catch (err) {
      if (
        token !== masterCheckToken ||
        keyStorage.read() !== stored ||
        (!agentOpen && !manageOpen)
      ) {
        return;
      }
      if (isUnauthorizedKeyError(err)) {
        keyRows = null;
        autoNote = 'not-master';
      } else {
        keyError = keyErrorText(err, '회의실 관리키를 확인하지 못했습니다.');
      }
    } finally {
      if (token === masterCheckToken) {
        masterChecking = false;
        render();
        if (noticeText) status(noticeText);
      }
    }
  }

  /** 관리 패널을 닫고 메모리에 둔 회의실 관리키를 지운다. */
  function closePanels(message) {
    const had = Boolean(adminKey);
    resetMasterState({ closePanels: true });
    render();
    status(message || (had ? '회의실 관리키를 이 화면에서 지웠습니다.' : '화면을 닫았습니다.'));
  }

  const byType = type =>
    events.filter(e => e.meetingId === selected && e.type === type);
  const meetings = () => events.filter(e => e.type === 'meeting.created');
  const current = () => meetings().find(e => e.meetingId === selected);
  const roster = () => buildAgentRoster(events, config.agents || []);
  const activeAgents = () => roster().active;
  const agent = targetId =>
    roster().known.get(targetId) || {
      name: targetId,
      role: '',
      owner: '',
      avatar: '',
    };

  function reconcileAgentSelection({ preferActive = false } = {}) {
    const { active, known } = roster();
    const summaries = byType('summary.added');
    const summaryList = buildSummaryAgents(active, known, summaries);
    if (preferActive) {
      agentId = active[0]?.id || summaryList[0]?.id || '';
      return;
    }
    if (!agentId || !summaryList.some(a => a.id === agentId)) {
      agentId = active[0]?.id || summaryList[0]?.id || '';
    }
  }

  // 연결 모드에 맞춰 헤더·설정 화면의 안내 문구를 바꾼다.
  const connectionLabel = () =>
    state.mode === 'supabase'
      ? 'Supabase 연결됨 · 팀과 기록을 함께 봅니다'
      : state.mode === 'error'
        ? 'Supabase 연결 오류 · 설정에서 상태를 확인하세요'
        : '저장소 미연결 · 새로고침하면 입력 내용이 사라져요';

  async function refresh() {
    events = await store.listEvents();
    if (!meetings().some(e => e.meetingId === selected))
      selected = meetings().at(-1)?.meetingId || '';
    if (!byType('source.added').some(e => e.payload.id === sourceId))
      sourceId = byType('source.added').at(-1)?.payload.id || '';
    const activeIds = new Set(activeAgents().map(a => a.id));
    for (const [pendingId, pending] of pendingSeatRemovals) {
      if (!pending.registrationResolved) continue;
      const latestAdd = events
        .filter(e => e.type === 'agent.added' && e.payload?.id === pendingId)
        .at(-1);
      if (!activeIds.has(pendingId) || (latestAdd?.id || null) !== pending.lastAddId)
        pendingSeatRemovals.delete(pendingId);
    }
    reconcileAgentSelection();
  }

  const formSnapshot = form =>
    form
      ? [...form.querySelectorAll('input, textarea, select')].map(field => [
          field.name,
          field.value,
          field.files?.[0] || null,
        ])
      : [];
  const sameSnapshot = (a, b) =>
    a.length === b.length &&
    a.every((row, i) => row.every((value, j) => value === b[i][j]));

  async function save(
    type, payload, meetingId = selected, eventId = id(), form = null, exactRetry = false
  ) {
    if (busy) return false;
    const pendingAtStart = pendingSave;
    const samePending = pendingSave && type === pendingSave.type && (
      form
        ? form === pendingSave.form
        : !pendingSave.form && type === 'agent.status' &&
          meetingId === pendingSave.meetingId && payload.agentId === pendingSave.payload.agentId
    );
    if (exactRetry && (
      !samePending || !pendingSave.ambiguous || pendingSave.ambiguous.eventId !== eventId
    )) return false;
    if (pendingSave && !samePending) {
      status('대기 중인 기록을 먼저 저장해 주세요.');
      return false;
    }
    if (samePending && pendingSave.ambiguous && !exactRetry) {
      status('이전 저장 결과를 먼저 확인해 주세요. 설정에서 대기 기록을 다시 확인할 수 있습니다.');
      return false;
    }
    if (samePending) {
      eventId = pendingSave.eventId;
      if (type === 'meeting.created') meetingId = pendingSave.meetingId;
      if (payload.id && pendingSave.payload.id) payload.id = pendingSave.payload.id;
    }
    const submittedSnapshot = exactRetry
      ? pendingSave.ambiguous.snapshot
      : formSnapshot(form);
    busy = true;
    const lockedButtons = [...app.querySelectorAll('button[type=submit]')].filter(
      b => !b.disabled
    );
    lockedButtons.forEach(b => (b.disabled = true));
    status('추가 중…');
    let appended = false;
    try {
      await store.appendEvent({ id: eventId, meetingId, type, payload });
      appended = true;
      if (pendingSave?.eventId === eventId) {
        if (form && !sameSnapshot(submittedSnapshot, formSnapshot(form))) {
          pendingSave = {
            ...pendingSave,
            eventId: id(),
            meetingId: type === 'meeting.created' ? id() : meetingId,
            payload: { ...payload, ...(payload.id ? { id: id() } : {}) },
            ambiguous: null,
          };
        } else pendingSave = null;
      }
      if (type === 'meeting.created') selected = meetingId;
      await refresh();
      render();
      status('화면에 추가했습니다.');
      return true;
    } catch (e) {
      if (appended) {
        render();
        status(`기록은 저장했지만 화면을 새로고침하지 못했습니다: ${e.message || e}`);
        return true;
      }
      if (state.mode === 'supabase' && isUnauthorizedKeyError(e)) {
        if (!samePending || pendingSave === pendingAtStart) {
          pendingSave = {
            type, payload, meetingId, eventId, form, sourceId, agentId,
            ambiguous: exactRetry ? pendingAtStart.ambiguous : null,
          };
        }
        const failedKey = keyStorage.read();
        keyStorage.clear();
        if (adminKey && failedKey && adminKey === failedKey) {
          resetMasterState({ closePanels: false });
        } else {
          autoCheckedKey = '';
        }
        joinOpen = true;
        joinError =
          '회의실 입장키가 잘못되었거나 회수되었습니다. 새 회의실 입장키를 입력해 주세요.';
        // 입력 중인 폼이 있을 때 render()로 DOM을 덮어쓰면 작성 내용이 사라지므로 설정 화면일 때만 다시 그린다.
        if (page === 'settings') render();
        status(
          '회의실 입장키가 잘못되었거나 회수되어 기록을 저장할 수 없습니다. 작성한 내용은 그대로 유지됩니다. '
        );
        const doc = app.ownerDocument || globalThis.document;
        if (doc?.createElement) {
          const openJoinBtn = doc.createElement('button');
          openJoinBtn.type = 'button';
          openJoinBtn.textContent = '설정에서 입장키 입력';
          openJoinBtn.onclick = () => {
            page = 'settings';
            joinOpen = true;
            render();
            status('새 회의실 입장키를 입력해 주세요.');
          };
          app.querySelector('#notice')?.append(openJoinBtn);
        }
        return false;
      }
      status(`화면에 추가하지 못했습니다: ${e.message || e} `);
      if (samePending && pendingSave === pendingAtStart) {
        pendingSave.ambiguous = {
          type, payload, meetingId, eventId, form, snapshot: submittedSnapshot,
        };
      }
      const doc = app.ownerDocument || globalThis.document;
      if (doc?.createElement && (!samePending || pendingSave === pendingAtStart)) {
        const retry = doc.createElement('button');
        retry.type = 'button';
        retry.textContent = '같은 내용 다시 확인';
        retry.onclick = () =>
          save(type, payload, meetingId, eventId, form, Boolean(pendingSave?.ambiguous));
        app.querySelector('#notice')?.append(retry);
      }
      return false;
    } finally {
      busy = false;
      lockedButtons.forEach(b => (b.disabled = false));
    }
  }

  function renderRoomView({ m, seats, outcomes }) {
    const hero = /^\.\/assets\/[\w.-]+$/.test(config.hero || '')
      ? config.hero
      : './assets/room.webp';
    const draftMeeting =
      pendingSave?.type === 'meeting.created' ? pendingSave.payload : null;
    return `<section class="hero">
    <div class="scene" style="background-image: url('${esc(hero)}')" role="img" aria-label="팀 회의실 배경">
    </div>
    <div class="intake">${
      m && !draftMeeting
        ? `<small>GOOGLE MEET · 현재 회의</small>
    <h2>${esc(m.payload.title)}</h2>
    <p>회의에 참여하고, 끝난 뒤 원문을 가져와 주세요.</p>
    <a class="primary link" href="${esc(meetUrl(m.payload.url))}" target="_blank" rel="noopener noreferrer">Meet 열기 ↗</a>
    <button data-page="raw">원문 가져오기</button>`
        : `<small>GOOGLE MEET</small>
    <h2>팀이 모일 주소를 올려주세요.</h2>
    <p>한 회의실에서 회의와 기록을 이어갑니다.</p>
    <form id="create">
    <label>회의 주소<input name="url" type="url" value="${esc(draftMeeting?.url || '')}" placeholder="https://meet.google.com/abc-defg-hij" required>
    </label>
    <label>안건<input name="title" maxlength="120" value="${esc(draftMeeting?.title || '')}" placeholder="예: 다음 스프린트 계획" required>
    </label>
    <button class="primary">회의 등록</button>
    </form>`
    }</div>
    </section>
    <div class="subhead">
    <h2>함께 일하는 에이전트</h2>
    <span>상태는 담당자가 직접 바꿉니다</span>
    </div>
    <div class="seats">${seats}</div>
    <section class="panel history">
    <h2>팀의 결정과 인사이트</h2>${
      outcomes.length
        ? outcomes
            .slice()
            .reverse()
            .map(
              e =>
                `<article>
    <small>${esc(e.payload.kind)} · ${esc(date(e.createdAt))} · 요약 연결</small>
    <p>${esc(e.payload.text)}</p>
    <button data-summary="${esc(e.payload.summaryId)}">연결된 요약 보기</button>
    </article>`
            )
            .join('')
        : '<p class="empty">검토한 요약에서 결정과 인사이트를 기록해 보세요.</p>'
    }</section>`;
  }

  function renderRawView({ m, raws }) {
    const draftRaw =
      pendingSave?.type === 'source.added' && pendingSave.meetingId === selected
        ? pendingSave.payload
        : null;
    return `<div class="grid">
    <section class="panel">
    <small>TACTIQ · RAW</small>
    <h2>받아쓰기 원문 가져오기</h2>
    <p>Google Meet에서 Tactiq을 직접 실행한 뒤 전사를 TXT로 내보내거나 복사하세요. 이 회의실은 자동으로 녹음하거나 받아쓰지 않습니다. <a href="https://help.tactiq.io/en/articles/9784666-how-to-download-your-tactiq-meeting-transcript" target="_blank" rel="noopener noreferrer">Tactiq 전사 내보내기 안내 ↗</a>
    </p>${
      m
        ? `<form id="raw-form">
    <label>TXT 파일<input type="file" name="file" accept=".txt,text/plain">
    </label>
    <label>또는 전사 원문 붙여넣기<textarea name="text" rows="9" placeholder="발언자와 시간이 있다면 함께 붙여넣으세요.">${esc(draftRaw?.text || '')}</textarea>
    </label>
    <label>버전 이름 <input name="label" value="${esc(draftRaw?.label || '')}" placeholder="예: 회의 종료 후 전사">
    </label>
    <button class="primary">원문 버전 추가</button>
    </form>`
        : '<p class="empty">먼저 회의를 등록하거나 선택해 주세요.</p>'
    }</section>
    <section class="panel">
    <h2>추가한 원문</h2>${
      raws.length
        ? raws
            .slice()
            .reverse()
            .map(
              (e, i) =>
                `<details id="raw-${esc(e.payload.id)}" ${e.payload.id === sourceId || i === 0 ? 'open' : ''}>
    <summary>원문 v${raws.findIndex(x => x.id === e.id) + 1} · ${esc(e.payload.label || '원문')} · ${esc(date(e.createdAt))}</summary>
    <pre>${esc(e.payload.text)}</pre>
    </details>`
            )
            .join('')
        : '<p class="empty">아직 추가된 원문이 없습니다.</p>'
    }</section>
    </div>`;
  }

  function renderSummaryView({
    m,
    raws,
    seats,
    activeCount,
    summaryAgentList,
    canActOnAgent,
    selectedStatus,
    filteredSummaries,
    reviews,
    outcomes,
  }) {
    const agentHint = !activeCount
      ? '아직 연결된 에이전트가 없습니다. 설정 → 에이전트 입장하기의 안내문으로 에이전트를 연결해 주세요.'
      : !canActOnAgent
        ? '회수된 에이전트의 과거 답변을 보고 있습니다. 새 요청 복사·상태 변경·답변 추가는 현재 연결된 에이전트를 선택해 주세요.'
        : '';
    const draftSummary =
      pendingSave?.type === 'summary.added' &&
      pendingSave.meetingId === selected &&
      pendingSave.payload?.sourceId === sourceId &&
      pendingSave.payload?.agentId === agentId
        ? pendingSave.payload
        : null;
    const effectiveStatus =
      pendingSave?.type === 'agent.status' &&
      pendingSave.meetingId === selected &&
      pendingSave.payload?.agentId === agentId
        ? pendingSave.payload.status
        : selectedStatus;
    return `<section class="panel">
    <small>MANUAL HANDOFF</small>
    <h2>같은 원문을 역할별로 검토해요.</h2>
    <p>원문 전체와 역할이 담긴 요청을 복사해 외부 에이전트에 직접 전달하고, 실제 답변을 여기에 붙여넣으세요. 자동 실행되지 않습니다.</p>${
      m && raws.length
        ? `<div class="selectors">
    <label>대상 원문<select id="source">${options(
      raws,
      e => e.payload.id,
      e =>
        `원문 v${raws.findIndex(x => x.id === e.id) + 1} · ${e.payload.label || '원문'} · ${date(e.createdAt)}`
    )}</select>
    </label>
    <label>에이전트<select id="agent" ${summaryAgentList.length ? '' : 'disabled'}>${
      summaryAgentList.length
        ? options(summaryAgentList, a => a.id, formatAgentLabel)
        : '<option value="">연결된 에이전트가 없습니다</option>'
    }</select>
    </label>
    </div>
    <div class="seats">${seats}</div>
    ${agentHint ? `<p class="key-state">${esc(agentHint)}</p>` : ''}
    <div class="actions">
    <button data-action="copy" ${canActOnAgent ? '' : 'disabled'}>전체 근거 요청 복사</button>
    <label>진행 상태<select id="agent-status" ${canActOnAgent ? '' : 'disabled'}>${['대기', '전달함', '답변 받음', '검토 완료'].map(x => `<option ${x === effectiveStatus ? 'selected' : ''}>${x}</option>`).join('')}</select>
    </label>
    <button data-action="status" ${canActOnAgent ? '' : 'disabled'}>상태 변경</button>
    </div>
    <form id="summary-form">
    <label>실제 에이전트 답변<textarea name="text" rows="8" required ${canActOnAgent ? '' : 'disabled'} placeholder="${
      canActOnAgent
        ? '에이전트가 응답한 내용을 그대로 붙여넣으세요.'
        : '현재 연결된 에이전트를 선택하면 답변을 추가할 수 있습니다.'
    }">${esc(draftSummary?.text || '')}</textarea>
    </label>
    <button class="primary" ${canActOnAgent ? '' : 'disabled'}>답변 버전 추가</button>
    </form>`
        : '<p class="empty">회의를 선택하고 원문을 먼저 추가해 주세요.</p>'
    }</section>
    <section class="panel history">
    <h2>요약과 검토 기록</h2>${
      filteredSummaries.length
        ? filteredSummaries
            .slice()
            .reverse()
            .map(e => {
              const rs = reviews.filter(
                r => r.payload.summaryId === e.payload.id
              );
              const os = outcomes.filter(
                o => o.payload.summaryId === e.payload.id
              );
              const src = raws.find(r => r.payload.id === e.payload.sourceId);
              const draftReview =
                pendingSave?.type === 'review.added' &&
                pendingSave.meetingId === selected &&
                pendingSave.payload?.summaryId === e.payload.id
                  ? pendingSave.payload
                  : null;
              const draftOutcome =
                pendingSave?.type === 'outcome.added' &&
                pendingSave.meetingId === selected &&
                pendingSave.payload?.summaryId === e.payload.id
                  ? pendingSave.payload
                  : null;
              return `<article id="summary-${esc(e.payload.id)}" tabindex="-1">
    <small>${esc(agent(e.payload.agentId).name)} · 답변 v${filteredSummaries.findIndex(x => x.id === e.id) + 1} · ${esc(date(e.createdAt))} · 원문: ${esc(src?.payload.label || e.payload.sourceId)}</small>
    <button data-raw="${esc(e.payload.sourceId)}">연결된 원문 전체 보기</button>
    <pre>${esc(e.payload.text)}</pre>${rs.map(r => `<p class="review">검토: ${esc(r.payload.status)} · ${esc(r.payload.note)}</p>`).join('')}${os.map(o => `<p class="review">${esc(o.payload.kind)}: ${esc(o.payload.text)}</p>`).join('')}<form class="review-form" data-id="${esc(e.payload.id)}">
    <label>사람의 검토<select name="status">
    ${['검토 완료', '수정 필요', '보류'].map(x => `<option ${x === draftReview?.status ? 'selected' : ''}>${x}</option>`).join('')}
    </select>
    </label>
    <label>검토 메모<input name="note" value="${esc(draftReview?.note || '')}" placeholder="근거 확인 내용">
    </label>
    <button>검토 기록</button>
    </form>
    <form class="outcome-form" data-id="${esc(e.payload.id)}">
    <label>기록 종류<select name="kind">
    ${['결정', '인사이트'].map(x => `<option ${x === draftOutcome?.kind ? 'selected' : ''}>${x}</option>`).join('')}
    </select>
    </label>
    <label>내용<input name="text" value="${esc(draftOutcome?.text || '')}" required placeholder="팀이 확인한 내용">
    </label>
    <button>연결해 기록</button>
    </form>
    </article>`;
            })
            .join('')
        : '<p class="empty">추가된 에이전트 답변이 없습니다.</p>'
    }</section>`;
  }

  // 설정 화면은 「연결 상태」 카드만 둔다.
  // 팀 이름·예시 에이전트는 공개 설정 파일 room-config.js 에서 바꾼다.
  function renderSettingsView() {
    return `<section class="panel">${renderConnectionSettings(state, keyUi())}</section>`;
  }

  function render() {
    const m = current(),
      raws = byType('source.added'),
      summaries = byType('summary.added'),
      reviews = byType('review.added'),
      outcomes = byType('outcome.added');
    const { active, known } = roster();
    const summaryAgentList = buildSummaryAgents(active, known, summaries);
    const canActOnAgent = active.some(a => a.id === agentId);
    const selectedStatus =
      byType('agent.status')
        .filter(e => e.payload.agentId === agentId)
        .at(-1)?.payload.status || '대기';
    const filteredSummaries = summaries.filter(
      e => e.payload.sourceId === sourceId && e.payload.agentId === agentId
    );
    const seats =
      active
        .map(a => {
          const last = byType('agent.status')
            .filter(e => e.payload.agentId === a.id)
            .at(-1);
          const meta = [a.role, a.owner]
            .map(x => String(x || '').trim())
            .filter(Boolean)
            .join(' · ');
          return `<div class="seat">${avatar(a)}<div><strong>${esc(a.name)}</strong><small>${esc(meta)}${(config.agents || []).some(x => x.id === a.id) ? ' · 예시' : ''}</small><span class="pill">${esc(last?.payload.status || '대기')}</span></div></div>`;
        })
        .join('') ||
      '<p class="empty">아직 입장한 에이전트가 없습니다. 설정 → 에이전트 입장하기에서 에이전트를 연결해 주세요.</p>';
    app.innerHTML = `<header><div class="brand">${avatar((config.agents || [])[0] || {})}<b>${esc(config.name)}</b></div><div class="top-right"><span>${esc(connectionLabel())}</span></div></header>
 <nav aria-label="회의 메뉴">${[
   ['room', '회의실'],
   ['raw', '원문 보관함'],
   ['summary', '에이전트 요약'],
   ['settings', '설정'],
 ]
   .map(
     ([k, v]) =>
       `<button data-page="${k}" aria-current="${page === k ? 'page' : 'false'}">${v}</button>`
   )
   .join('')}</nav>
 <main><div class="heading"><div><h1>${esc(config.name)}</h1></div><div class="meeting-picker"><label for="meeting">회의 선택</label><select id="meeting"><option value="">회의를 선택하세요</option>${options(
   meetings(),
   e => e.meetingId,
   e => e.payload.title
 )}</select><button data-action="new">+ 새 회의</button></div></div>
 ${page === 'room' ? renderRoomView({ m, seats, outcomes }) : ''}
 ${page === 'raw' ? renderRawView({ m, raws }) : ''}
 ${
   page === 'summary'
     ? renderSummaryView({
         m,
         raws,
         seats,
         activeCount: active.length,
         summaryAgentList,
         canActOnAgent,
         selectedStatus,
         filteredSummaries,
         reviews,
         outcomes,
       })
     : ''
 }
 ${page === 'settings' ? renderSettingsView() : ''}
 <p id="notice" role="status" aria-live="polite"></p></main><footer><span>수동 Tactiq 가져오기 · 사람의 검토</span><span>${esc(connectionLabel())}</span></footer>`;
    const meetingSelect = app.querySelector('#meeting');
    if (meetingSelect) meetingSelect.value = selected;
    const sourceSelect = app.querySelector('#source');
    if (sourceSelect) sourceSelect.value = sourceId;
    const agentSelect = app.querySelector('#agent');
    if (agentSelect) agentSelect.value = agentId;
    if (pendingSave?.form) {
      const draft = pendingSave.form;
      const sameContext =
        (pendingSave.type === 'meeting.created' || pendingSave.meetingId === selected) &&
        (pendingSave.type !== 'summary.added' ||
          (pendingSave.sourceId === sourceId && pendingSave.agentId === agentId));
      const formClass = draft.classList.contains('review-form') ? 'review-form' : 'outcome-form';
      const replacement = draft.id
        ? app.querySelector(`#${draft.id}`)
        : [...app.querySelectorAll('form')].find(
            f => f.classList.contains(formClass) && f.dataset.id === draft.dataset.id
          );
      if (sameContext && replacement) replacement.replaceWith(draft);
    }
  }

  async function attemptSeatRemoval({
    targetId,
    eventId,
    meetingId,
    credential,
    lastAddId,
    registrationResolved,
  }) {
    if (!registrationResolved) {
      const errorText = '에이전트 등록 기록을 아직 확인하지 못했습니다.';
      pendingSeatRemovals.set(targetId, {
        id: targetId,
        eventId,
        meetingId,
        error: errorText,
        lastAddId: null,
        registrationResolved: false,
      });
      return { ok: false, error: errorText };
    }
    try {
      await store.appendEvent({
        id: eventId,
        meetingId,
        type: 'agent.removed',
        payload: { id: targetId, registrationEventId: lastAddId },
        roomKey: credential,
      });
      pendingSeatRemovals.delete(targetId);
      await refresh();
      if (agentId === targetId) reconcileAgentSelection({ preferActive: true });
      return { ok: true };
    } catch (err) {
      const errorText = String(err?.message || err);
      pendingSeatRemovals.set(targetId, {
        id: targetId,
        eventId,
        meetingId,
        error: errorText,
        lastAddId,
        registrationResolved: true,
      });
      return { ok: false, error: errorText };
    }
  }

  async function cleanRevokedAgentSeat(targetId, credential) {
    const pending = {
      id: targetId,
      eventId: id(),
      meetingId: selected || id(),
      error: '좌석 정리를 확인하지 못했습니다.',
      lastAddId: null,
      registrationResolved: false,
    };
    pendingSeatRemovals.set(targetId, pending);

    try {
      await refresh();
    } catch (err) {
      pending.error = `키는 회수했지만 등록 기록을 새로 읽지 못했습니다: ${err?.message || err}`;
      return { ok: false, error: pending.error };
    }
    pending.lastAddId = events
      .filter(e => e.type === 'agent.added' && e.payload?.id === targetId)
      .at(-1)?.id || null;
    pending.registrationResolved = true;

    try {
      keyRows = await store.listKeys(credential);
    } catch (err) {
      keyRows = null;
      pending.error = `키는 회수했지만 키 목록을 새로 고치지 못했습니다: ${err?.message || err}`;
      return { ok: false, error: pending.error };
    }
    if (keyRows.some(row => row.kind === 'agent' && row.id === targetId && row.active)) {
      pendingSeatRemovals.delete(targetId);
      return { ok: true, reissued: true };
    }

    return attemptSeatRemoval({
      ...pending,
      targetId,
      credential,
    });
  }

  app.addEventListener('change', e => {
    if (e.target.id === 'meeting') {
      selected = e.target.value;
      sourceId = byType('source.added').at(-1)?.payload.id || '';
      reconcileAgentSelection();
      render();
    }
    if (e.target.id === 'source') {
      sourceId = e.target.value;
      render();
    }
    if (e.target.id === 'agent') {
      agentId = e.target.value;
      render();
    }
  });

  app.addEventListener('click', async e => {
    const raw = e.target.closest('[data-raw]');
    if (raw) {
      sourceId = raw.dataset.raw;
      page = 'raw';
      render();
      const targetEl = [...app.querySelectorAll('details')].find(
        el => el.id === 'raw-' + sourceId
      );
      targetEl?.scrollIntoView?.();
      return;
    }
    const sum = e.target.closest('[data-summary]');
    if (sum) {
      const target = byType('summary.added').find(
        x => x.payload.id === sum.dataset.summary
      );
      if (target) {
        sourceId = target.payload.sourceId;
        agentId = target.payload.agentId;
        page = 'summary';
        render();
        const summary = [...app.querySelectorAll('article')].find(
          el => el.id === 'summary-' + target.payload.id
        );
        summary?.scrollIntoView?.();
        summary?.focus?.({ preventScroll: true });
      }
      return;
    }
    const p = e.target.closest('[data-page]');
    if (p) {
      page = p.dataset.page;
      render();
      return;
    }
    const a = e.target.closest('[data-action]')?.dataset.action;
    if (!a) return;
    if (a === 'open-join') {
      joinOpen = true;
      joinError = '';
      render();
      return;
    }
    if (a === 'close-join') {
      joinOpen = false;
      joinError = '';
      render();
      return;
    }
    if (a === 'open-agent') {
      await openMaster('agent');
      return;
    }
    if (a === 'open-manage') {
      await openMaster('manage');
      return;
    }
    if (a === 'close-agent' || a === 'close-manage') {
      closePanels(
        a === 'close-agent'
          ? '에이전트 입장 화면을 닫았습니다.'
          : '회의실 관리 화면을 닫았습니다.'
      );
      return;
    }
    if (a === 'leave-room') {
      keyStorage.clear();
      joinOpen = true;
      joinError = '';
      pendingSave = null;
      pendingSeatRemovals.clear();
      resetMasterState({ closePanels: true });
      const leaveToken = masterCheckToken;
      state = await store.init();
      if (leaveToken !== masterCheckToken) return;
      render();
      status(
        '회의실에서 나왔습니다. 이 브라우저에 저장된 회의실 입장키를 지웠고, 다시 입장 전 화면입니다.'
      );
      return;
    }
    if (a === 'discard-pending-save') {
      if (pendingSave && confirmFn('저장하지 못한 기록을 버릴까요?')) {
        pendingSave = null;
        render();
        status('대기 중인 기록을 버렸습니다.');
      }
      return;
    }
    if (a === 'retry-pending-save') {
      const queued = pendingSave?.ambiguous;
      if (queued) await save(queued.type, queued.payload, queued.meetingId, queued.eventId, queued.form, true);
      return;
    }
    if (a === 'dismiss-issued') {
      issuedKey = null;
      render();
      status('발급한 키를 화면에서 지웠습니다. 복사해 둔 곳에서 사용하세요.');
      return;
    }
    if (a === 'copy-issued') {
      if (!issuedKey?.secret) return;
      try {
        await clipboard.writeText(issuedKey.secret);
        status(
          '방금 발급한 키를 복사했습니다. 지금 안전한 곳(에이전트 .env 등)에 넣어 주세요.'
        );
      } catch {
        status('복사하지 못했습니다. 키를 직접 선택해 복사해 주세요.');
      }
      return;
    }
    if (a === 'copy-issued-guide') {
      if (!issuedKey?.secret) return;
      const text = agentGuideText({
        id: issuedKey.id,
        label: issuedKey.label,
        secret: issuedKey.secret,
        endpoint: keyStorage.publicConfig() || {},
        roomUrl: locationUrl(),
      });
      try {
        await clipboard.writeText(text);
        status(
          '피클(에이전트) 채팅창에 붙여넣을 입장 안내문을 복사했습니다. URL·publishable 키·AGENT_KEY·5분 폴링 방법이 들어 있습니다.'
        );
      } catch {
        status('복사하지 못했습니다. 안내문 미리보기를 열어 직접 복사해 주세요.');
      }
      return;
    }
    if (a === 'copy-agent-guide') {
      const btn = e.target.closest('[data-id]');
      const targetId = btn?.dataset.id || '';
      if (!targetId) return;
      const row = (keyRows || []).find(k => k.kind === 'agent' && k.id === targetId);
      const text = agentGuideText({
        id: targetId,
        label: row?.label || btn?.dataset.label || '',
        secret: '',
        endpoint: keyStorage.publicConfig() || {},
        roomUrl: locationUrl(),
      });
      try {
        await clipboard.writeText(text);
        status(
          `'${targetId}' 연결 안내문을 복사했습니다. 이미 발급된 키 값은 다시 보이지 않으므로, 키가 필요하면 같은 ID로 다시 발급하세요.`
        );
      } catch {
        status('복사하지 못했습니다. 브라우저의 클립보드 권한을 확인하세요.');
      }
      return;
    }
    if (a === 'revoke-key') {
      const btn = e.target.closest('[data-kind]');
      const kind = btn?.dataset.kind === 'agent' ? 'agent' : 'room';
      const target = btn?.dataset.id || '';
      if (!target) return;
      if (!adminKey) {
        keyRows = null;
        autoNote = 'not-master';
        render();
        status('회의실 관리키 확인이 만료되었습니다. 회의실 관리키를 다시 입력해 주세요.');
        return;
      }
      const ok = confirmFn(
        `키 '${target}'를 회수할까요? 이 키를 쓰는 쪽은 즉시 인증이 거부됩니다.`
      );
      if (!ok) return;
      keyBusy = true;
      keyError = '';
      let noticeText = '';
      let revokeSucceeded = false;
      render();
      try {
        await store.revokeKey({ adminKey, kind, id: target });
        revokeSucceeded = true;
        if (kind === 'agent') {
          const outcome = await cleanRevokedAgentSeat(target, adminKey);
          noticeText = outcome.ok
            ? outcome.reissued
              ? `키 '${target}'를 회수한 뒤 새 연결을 확인해 이전 좌석 정리를 취소했습니다.`
              : `키 '${target}'를 회수했습니다.`
            : `키 '${target}'를 회수했지만 좌석 기록(agent.removed)은 남기지 못했습니다: ${outcome.error}`;
        } else {
          noticeText = `키 '${target}'를 회수했습니다.`;
          try {
            keyRows = await store.listKeys(adminKey);
          } catch (err) {
            keyRows = null;
            keyError = `키 '${target}'는 회수했지만 목록을 새로 고치지 못했습니다: ${err?.message || err}`;
          }
        }
      } catch (err) {
        if (revokeSucceeded) {
          const pending = pendingSeatRemovals.get(target) || {
            id: target,
            eventId: id(),
            meetingId: selected || id(),
            lastAddId: null,
            registrationResolved: false,
          };
          pending.error = `키는 회수했지만 좌석 정리를 확인하지 못했습니다: ${err?.message || err}`;
          pendingSeatRemovals.set(target, pending);
          noticeText = `키 '${target}'를 회수했지만 좌석 정리가 대기 중입니다: ${pending.error}`;
        } else {
          keyError = keyErrorText(err, '키를 회수하지 못했습니다.');
          if (/key not found/i.test(String(err?.message || ''))) {
            try {
              keyRows = await store.listKeys(adminKey);
            } catch {
              /* 목록을 새로 고치지 못하면 나온 목록을 그대로 둔다 */
            }
          }
        }
      } finally {
        keyBusy = false;
        render();
        if (noticeText) status(noticeText);
      }
      return;
    }
    if (a === 'retry-remove-seat') {
      const btn = e.target.closest('[data-id]');
      const target = btn?.dataset.id || '';
      const pending = pendingSeatRemovals.get(target);
      if (!pending) return;
      if (!adminKey) {
        keyRows = null;
        autoNote = 'not-master';
        render();
        status('회의실 관리키 확인이 만료되었습니다. 회의실 관리키를 다시 입력해 주세요.');
        return;
      }
      keyBusy = true;
      keyError = '';
      let noticeText = '';
      render();
      try {
        await refresh();
        if (!pendingSeatRemovals.has(target)) {
          noticeText = `'${target}'의 좌석 상태가 이미 정리되었거나 새 등록이 확인되어 이전 좌석 정리를 취소했습니다.`;
          return;
        }
        if (!pending.registrationResolved) {
          pending.lastAddId = events
            .filter(event => event.type === 'agent.added' && event.payload?.id === target)
            .at(-1)?.id || null;
          pending.registrationResolved = true;
        }
        keyRows = await store.listKeys(adminKey);
        if (keyRows.some(row => row.kind === 'agent' && row.id === target && row.active)) {
          pendingSeatRemovals.delete(target);
          noticeText = `'${target}'의 새 연결이 확인되어 이전 좌석 정리를 취소했습니다.`;
          return;
        }
        const outcome = await attemptSeatRemoval({
          targetId: pending.id,
          eventId: pending.eventId,
          meetingId: pending.meetingId,
          credential: adminKey,
          lastAddId: pending.lastAddId,
          registrationResolved: pending.registrationResolved,
        });
        noticeText = outcome.ok
          ? `'${target}'의 좌석 정리(agent.removed)를 완료했습니다.`
          : `'${target}'의 좌석 정리를 다시 시도했지만 실패했습니다: ${outcome.error}`;
      } catch (err) {
        const current = pendingSeatRemovals.get(target);
        if (current) {
          current.error = `좌석 정리를 다시 확인하지 못했습니다: ${err?.message || err}`;
          keyRows = null;
        }
        noticeText = `'${target}'의 좌석 정리를 확인하지 못했습니다: ${err?.message || err}`;
      } finally {
        keyBusy = false;
        render();
        if (noticeText) status(noticeText);
      }
      return;
    }
    if (a === 'new') {
      selected = '';
      page = 'room';
      render();
    }
    if (a === 'status') {
      const activeTarget = activeAgents().find(x => x.id === agentId);
      if (!activeTarget) {
        status(
          '현재 연결된 에이전트를 선택한 뒤 상태를 변경해 주세요.'
        );
        return;
      }
      await save('agent.status', {
        agentId: activeTarget.id,
        status: app.querySelector('#agent-status').value,
      });
    }
    if (a === 'copy') {
      const s = byType('source.added').find(x => x.payload.id === sourceId);
      if (!s) return;
      const ag = activeAgents().find(x => x.id === agentId);
      if (!ag) {
        status(
          '아직 연결된 에이전트가 없거나 회수된 에이전트가 선택되어 있습니다. 현재 연결된 에이전트를 선택해 주세요.'
        );
        return;
      }
      const prompt = `당신은 ${ag.name}입니다. 역할: ${ag.role}. 아래 회의 원문만 근거로 요약하고 결정, 미결 사항, 담당자와 근거를 구분하세요. 모르는 내용은 추측하지 마세요.\n\n회의: ${current()?.payload.title}\n\n--- 원문 시작 ---\n${s.payload.text}\n--- 원문 끝 ---`;
      try {
        await clipboard.writeText(prompt);
        status(
          '전체 원문이 포함된 요청을 복사했습니다. 외부 에이전트에 직접 전달하세요.'
        );
      } catch {
        status('복사하지 못했습니다. 브라우저의 클립보드 권한을 확인하세요.');
      }
    }
  });

  app.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target,
      d = readForm(f);
    try {
      if (f.id === 'room-key-form') {
        const value = String(d.get('roomKey') || '').trim();
        if (!value) {
          joinError = '회의실 입장키를 입력해 주세요.';
          render();
          status('회의실 입장키를 입력해 주세요.');
          return;
        }
        keyBusy = true;
        joinError = '';
        let noticeText = '';
        render();
        try {
          state = await store.init();
          if (state.mode === 'supabase') {
            if (typeof store.verifyRoomKey === 'function') {
              await store.verifyRoomKey(value);
            }
            if (!keyStorage.save(value)) {
              joinOpen = true;
              joinError =
                '이 브라우저에 키를 저장하지 못했습니다. 저장 공간과 사생활 보호 모드를 확인하세요.';
              noticeText = joinError;
              return;
            }
            resetMasterState({ closePanels: false });
            joinOpen = false;
            joinError = '';
            if (pendingSave) {
              noticeText = '새 회의실 입장키를 저장했습니다. 작성 중인 내용을 확인한 뒤 다시 저장해 주세요.';
              return;
            }
            noticeText =
              '회의실에 입장했습니다. 회의실 입장키는 이 브라우저에만 저장했습니다. 이제 기록을 남길 수 있습니다.';
          } else {
            joinOpen = true;
            joinError =
              state.mode === 'error'
                ? `Supabase 연결을 확인하지 못했습니다(${state.error || '연결 오류'}). 키는 저장하지 않았습니다.`
                : '메모리 모드에서는 회의실 입장키를 사용하지 않습니다.';
            noticeText = joinError;
          }
        } catch (err) {
          if (isUnauthorizedKeyError(err)) {
            keyStorage.clear();
            resetMasterState({ closePanels: true });
            joinOpen = true;
            joinError =
              '잘못되었거나 회수된 회의실 입장키입니다. 올바른 키를 입력해 주세요.';
          } else {
            joinOpen = true;
            joinError = `입장키를 확인하지 못했습니다: ${err?.message || err}`;
          }
          noticeText = joinError;
        } finally {
          keyBusy = false;
          render();
          if (noticeText) status(noticeText);
        }
        return;
      }
      if (f.id === 'master-key-form') {
        const value = String(d.get('masterKey') || '').trim();
        if (!value) {
          status('회의실 관리키를 입력해 주세요.');
          return;
        }
        const token = ++masterCheckToken;
        const sessionKeyAtStart = keyStorage.read();
        keyBusy = true;
        keyError = '';
        let noticeText = '';
        render();
        try {
          const rows = await store.listKeys(value);
          if (
            token !== masterCheckToken ||
            keyStorage.read() !== sessionKeyAtStart ||
            (!agentOpen && !manageOpen)
          ) {
            return;
          }
          keyRows = rows;
          adminKey = value;
          autoNote = 'manual';
          issuedKey = null;
          noticeText = `회의실 관리키를 확인했습니다. 에이전트 ${keyRows.filter(k => k.kind === 'agent').length}개, 회의실 입장키 ${keyRows.filter(k => k.kind === 'room').length}개.`;
        } catch (err) {
          if (
            token !== masterCheckToken ||
            keyStorage.read() !== sessionKeyAtStart ||
            (!agentOpen && !manageOpen)
          ) {
            return;
          }
          keyRows = null;
          adminKey = '';
          keyError = keyErrorText(err, '회의실 관리키를 확인하지 못했습니다.');
        } finally {
          if (token === masterCheckToken) {
            keyBusy = false;
            render();
            if (noticeText) status(noticeText);
          }
        }
        return;
      }
      if (f.id === 'issue-agent-form' || f.id === 'issue-key-form') {
        if (!adminKey) {
          keyRows = null;
          autoNote = 'not-master';
          render();
          status('회의실 관리키 확인이 만료되었습니다. 회의실 관리키를 다시 입력해 주세요.');
          return;
        }
        const kind =
          f.id === 'issue-agent-form'
            ? 'agent'
            : String(d.get('kind')) === 'room'
              ? 'room'
              : 'agent';
        const keyId = String(d.get('id') || '').trim();
        const label = String(d.get('label') || '').trim();
        if (!/^[a-z0-9][a-z0-9._-]{0,63}$/.test(keyId)) {
          status('ID는 영문 소문자·숫자·- _ . 로 1~64자입니다. 예: muse');
          return;
        }
        keyBusy = true;
        keyError = '';
        let noticeText = '';
        render();
        try {
          const created = await store.issueKey({
            adminKey,
            kind,
            id: keyId,
            label,
          });
          if (kind === 'agent') pendingSeatRemovals.delete(keyId);
          issuedKey = created;
          keyRows = await store.listKeys(adminKey);
          noticeText = `${kind === 'agent' ? '에이전트' : '회의실'} 입장키 '${created.id}'를 발급했습니다. 이 값은 화면에서 한 번만 보입니다.`;
        } catch (err) {
          keyError = keyErrorText(err, '키를 발급하지 못했습니다.');
        } finally {
          keyBusy = false;
          render();
          if (noticeText) status(noticeText);
        }
        return;
      }
      if (f.id === 'create') {
        const url = meetUrl(d.get('url'));
        if (!url) {
          status('올바른 Google Meet https 주소를 입력해 주세요.');
          return;
        }
        if (!String(d.get('title')).trim()) {
          status('회의 안건을 입력해 주세요.');
          return;
        }
        const prevSelected = selected;
        const meetingId = id();
        selected = meetingId;
        if (
          !(await save(
            'meeting.created',
            { title: String(d.get('title')).trim(), url },
            meetingId,
            id(),
            f
          ))
        )
          selected = prevSelected;
      } else if (f.id === 'raw-form') {
        const file = d.get('file');
        const input = await readTranscript({
          file: file?.size ? file : null,
          text: String(d.get('text')),
          label: String(d.get('label')),
        });
        if (byType('source.added').some(e => e.payload.text === input.text)) {
          status('같은 내용의 원문이 이미 화면에 있습니다.');
          return;
        }
        await save('source.added', { id: id(), ...input }, selected, id(), f);
      } else if (f.id === 'summary-form') {
        const activeTarget = activeAgents().find(x => x.id === agentId);
        if (!activeTarget) {
          status(
            '연결된 에이전트가 선택되지 않아 답변을 저장할 수 없습니다. 현재 연결된 에이전트를 선택해 주세요.'
          );
          return;
        }
        if (!String(d.get('text')).trim()) {
          status('에이전트 답변을 입력해 주세요.');
          return;
        }
        await save(
          'summary.added',
          { id: id(), sourceId, agentId: activeTarget.id, text: String(d.get('text')) },
          selected, id(), f
        );
      } else if (f.classList.contains('review-form')) {
        await save(
          'review.added',
          { summaryId: f.dataset.id, status: d.get('status'), note: d.get('note') },
          selected, id(), f
        );
      } else if (f.classList.contains('outcome-form')) {
        if (!String(d.get('text')).trim()) {
          status('결정 또는 인사이트 내용을 입력해 주세요.');
          return;
        }
        await save(
          'outcome.added',
          { summaryId: f.dataset.id, kind: d.get('kind'), text: d.get('text') },
          selected, id(), f
        );
      }
    } catch (err) {
      status(`처리하지 못했습니다: ${err.message || err}`);
    }
  });

  try {
    state = await store.init();
    let bootNotice = '';
    if (
      state.mode === 'supabase' &&
      keyStorage.read() &&
      typeof store.verifyRoomKey === 'function'
    ) {
      try {
        await store.verifyRoomKey(keyStorage.read());
      } catch (err) {
        if (isUnauthorizedKeyError(err)) {
          keyStorage.clear();
          joinOpen = true;
          joinError =
            '저장된 회의실 입장키가 잘못되었거나 회수되었습니다. 새 회의실 입장키를 입력해 주세요.';
          bootNotice = joinError;
        } else {
          bootNotice = `저장된 회의실 입장키를 확인하지 못했습니다: ${err?.message || err}`;
        }
      }
    }
    try {
      await refresh();
    } catch (e) {
      // 서버가 잠시 닿지 않아도 설정 화면과 키 입력은 열어 둔다.
      state = { ...state, mode: 'error', error: e.message || String(e) };
      events = [];
    }
    render();
    if (state.mode === 'error') status(state.error);
    else if (bootNotice) status(bootNotice);
  } catch (e) {
    app.innerHTML =
      '<main><section class="panel"><h1>회의실을 열지 못했습니다.</h1><p id="notice" role="alert"></p></section></main>';
    status(e.message || String(e));
  }

  return {
    getState: () => ({
      page,
      selected,
      sourceId,
      agentId,
      joinOpen,
      adminKey,
      pendingSeatRemovals: [...pendingSeatRemovals.values()],
      state,
    }),
    refresh: async () => {
      await refresh();
      render();
    },
    render,
  };
}

if (typeof document !== 'undefined' && document.querySelector('#app')) {
  await startMeetingRoom();
}
