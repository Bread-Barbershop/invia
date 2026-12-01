import { agentGuideText, renderConnectionSettings } from './connection-settings.js';
import { roomConfig as config } from './room-config.js';
import {
  clearRoomKey,
  createStore,
  publicConfig,
  readRoomKey,
  saveRoomKey,
} from './store.js';
import { readTactiqInput } from './transcript.js';
const app = document.querySelector('#app');
// Supabase 설정(site/supabase-config.js)이 있으면 서버 저장, 없으면 메모리 저장.
const store = await createStore();
document.title = config.name;
let state = { mode: 'memory', user: null },
  events = [],
  selected = '',
  page = 'room',
  sourceId = '',
  agentId = config.agents[0]?.id || '',
  busy = false;
// 설정 화면 상태.
//  · 입장 전에는 「회의실 입장하기」만, 입장 후에는 「에이전트 입장하기」·「회의실 관리하기」·「회의실 나가기」.
//  · 에이전트 입장키 발급과 회의실 관리는 모두 회의실 관리키(마스터키)로 연다.
//  · 회의실 관리키는 저장하지 않고 이 화면 메모리에만 둔다(닫으면 지워짐).
let joinOpen = !readRoomKey(),
  agentOpen = false,
  manageOpen = false,
  adminKey = '',
  keyRows = null,
  keyError = '',
  issuedKey = null,
  keyBusy = false,
  masterChecking = false,
  autoNote = '',
  autoCheckedKey = '';
const keyUi = () => ({
  joinOpen,
  agentOpen,
  manageOpen,
  joined: Boolean(readRoomKey()),
  masterVerified: Boolean(adminKey),
  checking: masterChecking,
  autoNote,
  keys: keyRows,
  panelError: keyError,
  issued: issuedKey,
  busy: keyBusy,
  endpoint: publicConfig() || {},
  roomUrl: globalThis.location?.href || '',
});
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
  if (err?.status === 403) return MASTER_ONLY;
  if (err?.status === 404) return '이미 없어진 키입니다. 목록을 새로 고쳤습니다.';
  const message = String(err?.message || err || '');
  if (/key not found/i.test(message)) return '이미 없어진 키입니다. 목록을 새로 고쳤습니다.';
  return message && !/^\d{3}$/.test(message)
    ? message.replace(' 실패: ', ' — ')
    : `${fallback} (${message || '알 수 없는 오류'})`;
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
  const stored = readRoomKey();
  if (!stored || autoCheckedKey === stored) return;
  autoCheckedKey = stored;
  masterChecking = true;
  render();
  try {
    keyRows = await store.listKeys(stored);
    adminKey = stored;
    autoNote = 'auto';
    status('지금 입장한 회의실 입장키가 회의실 관리키여서 다시 입력하지 않고 열었습니다.');
  } catch (err) {
    if (err?.status === 403) {
      keyRows = null;
      autoNote = 'not-master';
    } else {
      keyError = keyErrorText(err, '회의실 관리키를 확인하지 못했습니다.');
    }
  } finally {
    masterChecking = false;
    render();
  }
}

/** 관리 패널을 닫고 메모리에 둔 회의실 관리키를 지운다. */
function closePanels(message) {
  const had = Boolean(adminKey);
  agentOpen = false;
  manageOpen = false;
  adminKey = '';
  keyRows = null;
  keyError = '';
  issuedKey = null;
  autoNote = '';
  // 저장된 회의실 입장키가 관리키일 수 있으니 다음에 열 때 다시 한 번 확인한다.
  autoCheckedKey = '';
  render();
  status(message || (had ? '회의실 관리키를 이 화면에서 지웠습니다.' : '화면을 닫았습니다.'));
}

const id = () => crypto.randomUUID();
const date = x => {
  try {
    return new Date(x).toLocaleString('ko-KR');
  } catch {
    return '';
  }
};
const byType = type =>
  events.filter(e => e.meetingId === selected && e.type === type);
const meetings = () => events.filter(e => e.type === 'meeting.created');
const current = () => meetings().find(e => e.meetingId === selected);
const agents = () => [
  ...config.agents,
  ...events.filter(e => e.type === 'agent.added').map(e => e.payload),
];
const agent = id =>
  agents().find(a => a.id === id) || {
    name: id,
    role: '',
    owner: '',
    avatar: '',
  };
const avatar = a =>
  /^\.\/assets\/[\w.-]+$/.test(a.avatar || '')
    ? `<img src="${esc(a.avatar)}" alt="">`
    : '<span class="avatar-fallback">●</span>';
const options = (items, value, label) =>
  items
    .map(x => `<option value="${esc(value(x))}">${esc(label(x))}</option>`)
    .join('');
// 연결 모드에 맞춰 헤더·설정 화면의 안내 문구를 바꾼다.
const connectionLabel = () =>
  state.mode === 'supabase'
    ? 'Supabase 연결됨 · 팀과 기록을 함께 봅니다'
    : state.mode === 'error'
      ? 'Supabase 연결 오류 · 설정에서 상태를 확인하세요'
      : '저장소 미연결 · 새로고침하면 입력 내용이 사라져요';
const storageNote = () =>
  state.mode === 'supabase'
    ? '기록은 Supabase에 저장됩니다. 남기기(쓰기)에는 이 브라우저에 저장한 회의실 입장키가 필요합니다.'
    : '현재 기록은 이 화면의 메모리에만 있으며 새로고침하면 사라집니다.';
const status = message => {
  const n = document.querySelector('#notice');
  if (n) n.textContent = message;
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
async function refresh() {
  events = await store.listEvents();
  if (!meetings().some(e => e.meetingId === selected))
    selected = meetings().at(-1)?.meetingId || '';
  if (!byType('source.added').some(e => e.payload.id === sourceId))
    sourceId = byType('source.added').at(-1)?.payload.id || '';
}
async function save(type, payload, meetingId = selected, eventId = id()) {
  if (busy) return false;
  busy = true;
  document
    .querySelectorAll('button[type=submit]')
    .forEach(b => (b.disabled = true));
  status('추가 중…');
  try {
    await store.appendEvent({ id: eventId, meetingId, type, payload });
    await refresh();
    render();
    status('화면에 추가했습니다.');
    return true;
  } catch (e) {
    status(`화면에 추가하지 못했습니다: ${e.message || e} `);
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = '같은 내용 다시 확인';
    retry.onclick = () => save(type, payload, meetingId, eventId);
    document.querySelector('#notice')?.append(retry);
    return false;
  } finally {
    busy = false;
    document
      .querySelectorAll('button[type=submit]')
      .forEach(b => (b.disabled = false));
  }
}
function renderRoomView({ m, seats, outcomes }) {
  const hero = /^\.\/assets\/[\w.-]+$/.test(config.hero || '')
    ? config.hero
    : './assets/room.webp';
  return `<section class="hero">
    <div class="scene" style="background-image: url('${esc(hero)}')" role="img" aria-label="세 에이전트가 모인 작은 회의실">
    </div>
    <div class="intake">${
      m
        ? `<small>GOOGLE MEET · 현재 회의</small>
    <h2>${esc(m.payload.title)}</h2>
    <p>회의에 참여하고, 끝난 뒤 원문을 가져와 주세요.</p>
    <a class="primary link" href="${esc(meetUrl(m.payload.url))}" target="_blank" rel="noopener noreferrer">Meet 열기 ↗</a>
    <button data-page="raw">원문 가져오기</button>`
        : `<small>GOOGLE MEET</small>
    <h2>팀이 모일 주소를 올려주세요.</h2>
    <p>한 회의실에서 회의와 기록을 이어갑니다.</p>
    <form id="create">
    <label>회의 주소<input name="url" type="url" placeholder="https://meet.google.com/abc-defg-hij" required>
    </label>
    <label>안건<input name="title" maxlength="120" placeholder="예: 다음 스프린트 계획" required>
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
    <label>또는 전사 원문 붙여넣기<textarea name="text" rows="9" placeholder="발언자와 시간이 있다면 함께 붙여넣으세요."></textarea>
    </label>
    <label>버전 이름 <input name="label" placeholder="예: 회의 종료 후 전사">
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
  selectedStatus,
  filteredSummaries,
  reviews,
  outcomes,
}) {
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
    <label>에이전트<select id="agent">${options(
      agents(),
      a => a.id,
      a => `${a.name} · ${a.role}`
    )}</select>
    </label>
    </div>
    <div class="seats">${seats}</div>
    <div class="actions">
    <button data-action="copy">전체 근거 요청 복사</button>
    <label>진행 상태<select id="agent-status">${['대기', '전달함', '답변 받음', '검토 완료'].map(x => `<option ${x === selectedStatus ? 'selected' : ''}>${x}</option>`).join('')}</select>
    </label>
    <button data-action="status">상태 변경</button>
    </div>
    <form id="summary-form">
    <label>실제 에이전트 답변<textarea name="text" rows="8" required placeholder="에이전트가 응답한 내용을 그대로 붙여넣으세요."></textarea>
    </label>
    <button class="primary">답변 버전 추가</button>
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
              return `<article id="summary-${esc(e.payload.id)}" tabindex="-1">
    <small>${esc(agent(e.payload.agentId).name)} · 답변 v${filteredSummaries.findIndex(x => x.id === e.id) + 1} · ${esc(date(e.createdAt))} · 원문: ${esc(src?.payload.label || e.payload.sourceId)}</small>
    <button data-raw="${esc(e.payload.sourceId)}">연결된 원문 전체 보기</button>
    <pre>${esc(e.payload.text)}</pre>${rs.map(r => `<p class="review">검토: ${esc(r.payload.status)} · ${esc(r.payload.note)}</p>`).join('')}${os.map(o => `<p class="review">${esc(o.payload.kind)}: ${esc(o.payload.text)}</p>`).join('')}<form class="review-form" data-id="${esc(e.payload.id)}">
    <label>사람의 검토<select name="status">
    <option>검토 완료</option>
    <option>수정 필요</option>
    <option>보류</option>
    </select>
    </label>
    <label>검토 메모<input name="note" placeholder="근거 확인 내용">
    </label>
    <button>검토 기록</button>
    </form>
    <form class="outcome-form" data-id="${esc(e.payload.id)}">
    <label>기록 종류<select name="kind">
    <option>결정</option>
    <option>인사이트</option>
    </select>
    </label>
    <label>내용<input name="text" required placeholder="팀이 확인한 내용">
    </label>
    <button>연결해 기록</button>
    </form>
    </article>`;
            })
            .join('')
        : '<p class="empty">추가된 에이전트 답변이 없습니다.</p>'
    }</section>`;
}
function renderSettingsView() {
  return `<section class="panel">
    <h2>우리 팀에 맞게 설정하기</h2>
    <p>이 설치는 하나의 팀을 위한 회의실입니다. 배포 저장소의 <code>room-config.js</code>에서 회의실 이름과 에이전트 이름, 역할, 담당자, 이미지를 바꿀 수 있습니다. 이 파일은 공개되므로 비밀 정보를 넣지 마세요.</p>
    <h2>우리 팀 에이전트 등록</h2>
    <p>아래 캐릭터는 예시입니다. 이름과 담당자를 입력하면 같은 캐릭터를 여러 팀원이 사용할 수 있어요.</p>
    <form id="agent-form">
    <label>이름<input name="name" maxlength="80" required>
    </label>
    <label>담당자<input name="owner" maxlength="80" required>
    </label>
    <label>역할<input name="role" maxlength="120" required>
    </label>
    <label>캐릭터<select name="avatar">
    <option value="pickle">초록 피클</option>
    <option value="muse">크림 뮤즈</option>
    <option value="dots">파란 베레모 닷츠</option>
    </select>
    </label>
    <button class="primary">에이전트 등록</button>
    </form>
    <p>${esc(storageNote())}</p>
    <a href="./meeting-room-template.zip" download>회의실 템플릿 내려받기 ↓</a>
    </section>
    <section class="panel history">${renderConnectionSettings(state, keyUi())}</section>`;
}
function render() {
  const m = current(),
    raws = byType('source.added'),
    summaries = byType('summary.added'),
    reviews = byType('review.added'),
    outcomes = byType('outcome.added');
  const selectedStatus =
    byType('agent.status')
      .filter(e => e.payload.agentId === agentId)
      .at(-1)?.payload.status || '대기';
  const filteredSummaries = summaries.filter(
    e => e.payload.sourceId === sourceId && e.payload.agentId === agentId
  );
  const seats = agents()
    .map(a => {
      const last = byType('agent.status')
        .filter(e => e.payload.agentId === a.id)
        .at(-1);
      return `<div class="seat">${avatar(a)}<div><strong>${esc(a.name)}</strong><small>${esc(a.role)} · ${esc(a.owner)}${config.agents.some(x => x.id === a.id) ? ' · 예시' : ''}</small><span class="pill">${esc(last?.payload.status || '대기')}</span></div></div>`;
    })
    .join('');
  app.innerHTML = `<header><div class="brand">${avatar(config.agents[0] || {})}<b>${esc(config.name)}</b></div><div class="top-right"><span>${esc(connectionLabel())}</span></div></header>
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
 ${page === 'summary' ? renderSummaryView({ m, raws, seats, selectedStatus, filteredSummaries, reviews, outcomes }) : ''}
 ${page === 'settings' ? renderSettingsView() : ''}
 <p id="notice" role="status" aria-live="polite"></p></main><footer><span>수동 Tactiq 가져오기 · 사람의 검토</span><span>${esc(connectionLabel())}</span></footer>`;
  const meetingSelect = document.querySelector('#meeting');
  if (meetingSelect) meetingSelect.value = selected;
  const sourceSelect = document.querySelector('#source');
  if (sourceSelect) sourceSelect.value = sourceId;
  const agentSelect = document.querySelector('#agent');
  if (agentSelect) agentSelect.value = agentId;
}
app.addEventListener('change', e => {
  if (e.target.id === 'meeting') {
    selected = e.target.value;
    sourceId = byType('source.added').at(-1)?.payload.id || '';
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
    document.getElementById('raw-' + sourceId)?.scrollIntoView();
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
      const summary = document.getElementById('summary-' + target.payload.id);
      summary?.scrollIntoView();
      summary?.focus({ preventScroll: true });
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
    render();
    return;
  }
  if (a === 'close-join') {
    joinOpen = false;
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
      a === 'close-agent' ? '에이전트 입장 화면을 닫았습니다.' : '회의실 관리 화면을 닫았습니다.'
    );
    return;
  }
  if (a === 'leave-room') {
    clearRoomKey();
    joinOpen = true;
    agentOpen = false;
    manageOpen = false;
    adminKey = '';
    keyRows = null;
    keyError = '';
    issuedKey = null;
    autoNote = '';
    autoCheckedKey = '';
    state = await store.init();
    render();
    status(
      '회의실에서 나왔습니다. 이 브라우저에 저장된 회의실 입장키를 지웠고, 다시 입장 전 화면입니다.'
    );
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
      await navigator.clipboard.writeText(issuedKey.secret);
      status('방금 발급한 키를 복사했습니다. 지금 안전한 곳(에이전트 .env 등)에 넣어 주세요.');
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
      endpoint: publicConfig() || {},
      roomUrl: globalThis.location?.href || '',
    });
    try {
      await navigator.clipboard.writeText(text);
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
      endpoint: publicConfig() || {},
      roomUrl: globalThis.location?.href || '',
    });
    try {
      await navigator.clipboard.writeText(text);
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
    const ok =
      typeof window.confirm === 'function'
        ? window.confirm(
            `키 '${target}'를 회수할까요? 이 키를 쓰는 쪽은 즉시 인증이 거부됩니다.`
          )
        : true;
    if (!ok) return;
    keyBusy = true;
    keyError = '';
    render();
    try {
      await store.revokeKey({ adminKey, kind, id: target });
      keyRows = await store.listKeys(adminKey);
      status(`키 '${target}'를 회수했습니다.`);
    } catch (err) {
      keyError = keyErrorText(err, '키를 회수하지 못했습니다.');
      if (/key not found/i.test(String(err?.message || ''))) {
        try {
          keyRows = await store.listKeys(adminKey);
        } catch {
          /* 목록을 새로 고치지 못하면 나온 목록을 그대로 둔다 */
        }
      }
    } finally {
      keyBusy = false;
      render();
    }
    return;
  }
  if (a === 'new') {
    selected = '';
    page = 'room';
    render();
  }
  if (a === 'status')
    await save('agent.status', {
      agentId,
      status: document.querySelector('#agent-status').value,
    });
  if (a === 'copy') {
    const s = byType('source.added').find(x => x.payload.id === sourceId);
    if (!s) return;
    const ag = agent(agentId);
    const prompt = `당신은 ${ag.name}입니다. 역할: ${ag.role}. 아래 회의 원문만 근거로 요약하고 결정, 미결 사항, 담당자와 근거를 구분하세요. 모르는 내용은 추측하지 마세요.\n\n회의: ${current()?.payload.title}\n\n--- 원문 시작 ---\n${s.payload.text}\n--- 원문 끝 ---`;
    try {
      await navigator.clipboard.writeText(prompt);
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
    d = new FormData(f);
  try {
    if (f.id === 'room-key-form') {
      const value = String(d.get('roomKey') || '').trim();
      if (!value) {
        status('회의실 입장키를 입력해 주세요.');
        return;
      }
      if (!saveRoomKey(value)) {
        status('이 브라우저에 키를 저장하지 못했습니다. 저장 공간과 사생활 보호 모드를 확인하세요.');
        return;
      }
      // 새 회의실 입장키가 관리키일 수도 있으니 자동 확인 기록을 지운다.
      autoCheckedKey = '';
      joinOpen = false;
      state = await store.init();
      render();
      status(
        state.mode === 'supabase'
          ? '회의실에 입장했습니다. 회의실 입장키는 이 브라우저에만 저장했습니다. 이제 기록을 남길 수 있습니다.'
          : '회의실 입장키를 저장했지만 Supabase 연결을 확인하지 못했습니다. 연결 상태를 확인하세요.'
      );
      return;
    }
    if (f.id === 'master-key-form') {
      const value = String(d.get('masterKey') || '').trim();
      if (!value) {
        status('회의실 관리키를 입력해 주세요.');
        return;
      }
      keyBusy = true;
      keyError = '';
      render();
      try {
        keyRows = await store.listKeys(value);
        adminKey = value;
        autoNote = 'manual';
        issuedKey = null;
        status(
          `회의실 관리키를 확인했습니다. 에이전트 ${keyRows.filter(k => k.kind === 'agent').length}개, 회의실 입장키 ${keyRows.filter(k => k.kind === 'room').length}개.`
        );
      } catch (err) {
        keyRows = null;
        adminKey = '';
        keyError = keyErrorText(err, '회의실 관리키를 확인하지 못했습니다.');
      } finally {
        keyBusy = false;
        render();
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
        f.id === 'issue-agent-form' ? 'agent' : String(d.get('kind')) === 'room' ? 'room' : 'agent';
      const keyId = String(d.get('id') || '').trim();
      const label = String(d.get('label') || '').trim();
      if (!/^[a-z0-9][a-z0-9._-]{0,63}$/.test(keyId)) {
        status('ID는 영문 소문자·숫자·- _ . 로 1~64자입니다. 예: muse');
        return;
      }
      keyBusy = true;
      keyError = '';
      render();
      try {
        const created = await store.issueKey({ adminKey, kind, id: keyId, label });
        issuedKey = created;
        keyRows = await store.listKeys(adminKey);
        status(
          `${kind === 'agent' ? '에이전트' : '회의실'} 입장키 '${created.id}'를 발급했습니다. 이 값은 화면에서 한 번만 보입니다.`
        );
      } catch (err) {
        keyError = keyErrorText(err, '키를 발급하지 못했습니다.');
      } finally {
        keyBusy = false;
        render();
      }
      return;
    }
    if (f.id === 'agent-form') {
      if (['name', 'owner', 'role'].some(key => !String(d.get(key)).trim())) {
        status('이름, 담당자, 역할을 입력해 주세요.');
        return;
      }
      await save(
        'agent.added',
        {
          id: id(),
          name: String(d.get('name')).trim(),
          owner: String(d.get('owner')).trim(),
          role: String(d.get('role')).trim(),
          avatar: `./assets/${d.get('avatar')}.webp`,
        },
        selected || id()
      );
    } else if (f.id === 'create') {
      const url = meetUrl(d.get('url'));
      if (!url) {
        status('올바른 Google Meet https 주소를 입력해 주세요.');
        return;
      }
      if (!String(d.get('title')).trim()) {
        status('회의 안건을 입력해 주세요.');
        return;
      }
      const meetingId = id();
      selected = meetingId;
      if (
        !(await save(
          'meeting.created',
          { title: String(d.get('title')).trim(), url },
          meetingId
        ))
      )
        selected = '';
    } else if (f.id === 'raw-form') {
      const file = d.get('file');
      const input = await readTactiqInput({
        file: file?.size ? file : null,
        text: String(d.get('text')),
        label: String(d.get('label')),
      });
      if (byType('source.added').some(e => e.payload.text === input.text)) {
        status('같은 내용의 원문이 이미 화면에 있습니다.');
        return;
      }
      await save('source.added', { id: id(), ...input });
    } else if (f.id === 'summary-form') {
      if (!String(d.get('text')).trim()) {
        status('에이전트 답변을 입력해 주세요.');
        return;
      }
      await save('summary.added', {
        id: id(),
        sourceId,
        agentId,
        text: String(d.get('text')),
      });
    } else if (f.classList.contains('review-form')) {
      await save('review.added', {
        summaryId: f.dataset.id,
        status: d.get('status'),
        note: d.get('note'),
      });
    } else if (f.classList.contains('outcome-form')) {
      if (!String(d.get('text')).trim()) {
        status('결정 또는 인사이트 내용을 입력해 주세요.');
        return;
      }
      await save('outcome.added', {
        summaryId: f.dataset.id,
        kind: d.get('kind'),
        text: d.get('text'),
      });
    }
  } catch (err) {
    status(`처리하지 못했습니다: ${err.message || err}`);
  }
});
try {
  state = await store.init();
  try {
    await refresh();
  } catch (e) {
    // 서버가 잠시 닿지 않아도 설정 화면과 키 입력은 열어 둔다.
    state = { ...state, mode: 'error', error: e.message || String(e) };
    events = [];
  }
  render();
  if (state.mode === 'error') status(state.error);
} catch (e) {
  app.innerHTML =
    '<main><section class="panel"><h1>회의실을 열지 못했습니다.</h1><p id="notice" role="alert"></p></section></main>';
  status(e.message || String(e));
}
