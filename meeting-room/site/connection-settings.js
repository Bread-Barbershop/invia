/**
 * 연결 상태 안내 + 회의실 입장 + 에이전트 입장 + 회의실 관리.
 *
 * 모드는 store.init() 이 돌려준 값을 그대로 받는다.
 *   supabase : Supabase 저장 (팀 기록이 서버에 남는다)
 *   error    : 설정은 있으나 접속·권한 확인 실패
 *   memory   : 설정 없음(또는 확인 전) → 새로고침하면 사라지는 메모리 모드
 *
 * 세 가지 키
 *   회의실 입장키 : 사람이 웹 회의실에서 기록을 남길 때 쓰는 키(room_keys, is_admin=false).
 *                   이 브라우저의 localStorage 에만 저장한다.
 *   회의실 관리키 : 관리자가 「회의실 관리하기」에 들어갈 때 쓰는 마스터키(room_keys, is_admin=true).
 *                   저장하지 않고 이 화면 메모리에만 둔다. *   에이전트 입장키 : 피클 같은 에이전트가 회의실을 읽고 남길 때 쓰는 키(agent_keys).
 *                   발급 응답에서 한 번만 보이고, DB 에는 해시만 남는다.
 *
 * 화면 흐름
 *   입장 전 : 「회의실 입장하기」만 보인다.
 *   입장 후 : 「에이전트 입장하기」 · 「회의실 관리하기」 · 「회의실 나가기」 세 버튼.
 *
 * 어떤 키도 화면에 다시 그리지 않는다(입력칸은 항상 비어 있다).
 * 발급한 평문 키만 "이번 한 번" 박스에 보여 준다.
 */
const esc = (x = '') =>
  String(x).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

const shSingleQuote = value => `'${String(value).replace(/'/g, `'\\''`)}'`;

const MODES = {
  supabase: {
    label: 'Supabase 연결됨',
    detail:
      '이 팀의 회의 기록이 Supabase에 저장됩니다. 새로고침하거나 다른 기기에서 열어도 이어지고, 에이전트도 같은 기록을 읽습니다.',
  },
  error: {
    label: 'Supabase 연결 오류',
    detail:
      '설정은 있지만 서버에 닿지 못했습니다. 주소·publishable 키와 프로젝트 상태(무료 플랜은 1주 비활성 시 일시정지)를 확인하세요.',
  },
  memory: {
    label: '메모리 모드',
    detail:
      '아직 Supabase 설정이 없어 기록이 이 화면의 메모리에만 있습니다. 새로고침하거나 창을 닫으면 사라집니다.',
  },
};

const memoryHint =
  '<p class="key-state">' +
  '`site/supabase-config.js` 에 Project URL 과 publishable(anon) 키를 채우면 이 화면이 Supabase 모드로 열립니다. ' +
  'service_role(secret) 키나 어떤 입장키도 파일에 넣지 마세요.' +
  '</p>';

const when = x => {
  try {
    return new Date(x).toLocaleString('ko-KR');
  } catch {
    return '';
  }
};

/** 에이전트(피클 등) 채팅창에 그대로 붙여넣어 보낼 입장 안내문. */
export function agentGuideText({
  id = '',
  label = '',
  secret = '',
  endpoint = {},
  roomUrl = '',
} = {}) {
  const agentId = id || '<에이전트 ID>';
  const name = label || agentId;
  const secretLine = secret
    ? secret
    : '(이미 발급된 키 · 화면에는 다시 보이지 않습니다. 같은 ID로 다시 발급하면 새 키로 교체됩니다)';
  const url = endpoint.url || '<Supabase Project URL>';
  const publishable = endpoint.key || '<publishable(anon) 키>';
  const lines = [
    `${name}, INVIA 회의실(meeting-room)에 에이전트로 입장해 주세요.`,
    '',
    '● 에이전트 입장키 (이 메시지에서 한 번만 보입니다 · 비밀번호처럼 다루세요)',
    `AGENT_KEY=${secretLine}`,
    `에이전트 ID: ${agentId}`,
  ];
  if (label && label !== agentId) lines.push(`표시 이름: ${label}`);
  const registrationPayload = shSingleQuote(
    JSON.stringify({ id: agentId, name, role: '<역할>' })
  );
  const summaryPayload = shSingleQuote(
    JSON.stringify({
      id: '<요약 ID>',
      sourceId: '<원문 ID>',
      agentId,
      text: '<요약 본문>',
    })
  );
  lines.push(
    '',
    '● 작업 폴더 .env 에 넣을 값 (커밋 금지)',
    `SUPABASE_URL=${url}`,
    `SUPABASE_ANON_KEY=${publishable}`,
    `AGENT_KEY=${secretLine}`,
    'ROOM_MEETING_ID=latest',
    '',
    '● 회의실 읽기 — meeting-room 브랜치의 scripts/room-poll.sh, 5분 폴링',
    '# 새 이벤트가 있으면 exit 0, 없으면 exit 1 (없을 때는 모델을 부르지 않아 토큰을 쓰지 않습니다)',
    'sh meeting-room/scripts/room-poll.sh --check',
    'sh meeting-room/scripts/room-poll.sh          # 새 이벤트를 읽고 확인 위치 저장',
    'sh meeting-room/scripts/room-poll.sh --ack    # 지금까지를 확인 처리',
    '',
    '● 첫 연결 때 회의실 좌석에 자신을 표시 (한 번만 · 회의가 아직 없어도 실행됩니다)',
    '# 키만 발급한 상태에서는 회의실 화면에 보이지 않습니다. 실제로 연결한 뒤 이 이벤트를 남기면 좌석에 나타납니다.',
    `sh meeting-room/scripts/room-poll.sh --append agent.added ${registrationPayload}`,
    '',
    '● 요약 남기기 (선택)',
    `sh meeting-room/scripts/room-poll.sh --append summary.added ${summaryPayload}`,
    '',
    '● 주의',
    '- 이 키는 비밀번호입니다. 저장소·이슈·채팅에 붙이지 말고 .env 나 비밀 저장소에만 두세요.',
    '- 올린 사람(actor_id)은 서버가 키로 정합니다. 다른 이름으로 쓰지 않습니다.',
    '- 5분 폴링은 스케줄러(cron 등)에 한 줄로 걸어 두면 됩니다.'
  );
  if (roomUrl) lines.push('', `회의실 화면: ${roomUrl}`);
  return lines.join('\n');
}

function joinPanel({ joinOpen, joinError = '', busy = false, hasPendingSave = false }) {
  if (!joinOpen) return '';
  return `<form id="room-key-form" class="key-form">
    <label for="room-key">회의실 입장키 <small>팀에서 받은 키 · 이 브라우저에만 저장</small></label>
    <input id="room-key" name="roomKey" type="password" autocomplete="off" spellcheck="false" placeholder="회의실 입장키를 붙여넣으세요" ${busy ? 'disabled' : ''} />
    <div class="key-actions">
      <button class="primary" type="submit" ${busy ? 'disabled' : ''}>${busy ? '입장키 확인 중…' : '회의실 입장키 저장하고 입장'}</button>
      <button type="button" data-action="close-join" ${busy ? 'disabled' : ''}>닫기</button>
    </div>
    ${
      hasPendingSave
        ? '<p class="key-state" role="status">아직 저장하지 못한 기록이 대기 중입니다. 새 회의실 입장키로 입장한 뒤 내용을 확인하고 다시 저장해 주세요. <button type="button" data-action="discard-pending-save">대기 기록 버리기</button></p>'
        : ''
    }
    ${
      joinError
        ? `<p class="key-error" role="alert">${esc(joinError)}</p>`
        : '<p class="key-state">회의를 읽는 것은 누구나 가능하고, 기록을 남기려면 올바른 회의실 입장키가 한 번 필요합니다.</p>'
    }
  </form>`;
}

/** 관리키 입력 게이트. 이미 확인했으면(ui.masterVerified) 아무것도 그리지 않는다. */
function masterGate(ui, screen) {
  if (ui.masterVerified) return '';
  if (ui.checking)
    return `<p class="key-state" role="status">회의실 관리키인지 확인하는 중입니다…</p>`;
  const notMaster = ui.autoNote === 'not-master';
  const purpose =
    screen === 'agent'
      ? '에이전트 입장키 발급은 회의실 관리키가 있어야 합니다'
      : '키 관리·수정은 회의실 관리키가 있어야 합니다';
  return `<form id="master-key-form" class="key-form">
    <label for="master-key">회의실 관리키 <small>${purpose} · 저장하지 않고 이 화면 메모리에만 둡니다</small></label>
    <input id="master-key" name="masterKey" type="password" autocomplete="off" spellcheck="false" placeholder="회의실 관리키(마스터키)를 붙여넣으세요" />
    <div class="key-actions">
      <button class="primary" type="submit" ${ui.busy ? 'disabled' : ''}>회의실 관리키로 열기</button>
      <button type="button" data-action="close-${screen}">닫기</button>
    </div>
    ${
      ui.panelError
        ? `<p class="key-error" role="alert">${esc(ui.panelError)}</p>`
        : notMaster
          ? '<p class="key-error" role="alert">회의실 관리키(마스터키)가 아닙니다. 지금 입장한 회의실 입장키로는 이 화면을 열 수 없습니다. 회의실 관리키를 입력해 주세요.</p>'
          : '<p class="key-state">회의실 관리키가 아니면 열리지 않습니다. 회의실 입장키(일반 참여자)로는 이 화면에 들어갈 수 없습니다.</p>'
    }
  </form>`;
}

function masterConfirmed(ui, screen) {
  if (!ui.masterVerified) return '';
  return `<p class="key-state master-ok"><span class="pill ok">회의실 관리키 확인됨</span> 이 화면 메모리에만 보관하고, 닫으면 지웁니다. <button type="button" data-action="close-${screen}">닫기</button></p>`;
}

function keyTable(rows, kind, { busy }) {
  if (!rows.length)
    return `<p class="empty">${
      kind === 'agent'
        ? '등록된 에이전트 입장키가 없습니다.'
        : '등록된 회의실 입장키가 없습니다.'
    }</p>`;
  return `<div class="key-table-wrap"><table class="key-table">
    <thead><tr><th>ID</th><th>표시 이름</th><th>상태</th><th>발급일</th><th>관리</th></tr></thead>
    <tbody>${rows
      .map(
        row => `<tr class="${row.active ? '' : 'inactive'}">
        <td><code>${esc(row.id)}</code>${row.isAdmin ? ' <span class="pill admin">관리</span>' : ''}</td>
        <td>${esc(row.label)}</td>
        <td>${row.active ? '사용 중' : '중지됨'}</td>
        <td>${esc(row.createdAt ? when(row.createdAt) : '')}</td>
        <td class="row-actions">
          <button type="button" class="danger" data-action="revoke-key" data-kind="${esc(
            kind
          )}" data-id="${esc(row.id)}" ${
            busy ? 'disabled' : ''
          } title="이 키를 회수하면 그 키로는 더 이상 인증되지 않습니다.">회수</button>
          ${
            kind === 'agent'
              ? `<button type="button" data-action="copy-agent-guide" data-id="${esc(
                  row.id
                )}" data-label="${esc(row.label)}">안내문 복사</button>`
              : ''
          }
        </td>
      </tr>`
      )
      .join('')}</tbody>
  </table></div>`;
}

function issuedBox(ui) {
  const issued = ui.issued;
  if (!issued) return '';
  const endpoint = ui.endpoint || {};
  const guide =
    issued.kind === 'agent'
      ? agentGuideText({
          id: issued.id,
          label: issued.label,
          secret: issued.secret,
          endpoint,
          roomUrl: ui.roomUrl,
        })
      : '';
  return `<div class="issued-key" role="status">
    <strong>${
      issued.kind === 'agent' ? '에이전트 입장키' : '회의실 입장키'
    }가 발급되었습니다. 이 값은 지금 한 번만 보입니다.</strong>
    <p><code>${esc(issued.secret)}</code></p>
    <div class="key-actions">
      <button type="button" data-action="copy-issued">키만 복사</button>
      ${
        issued.kind === 'agent'
          ? '<button type="button" class="primary" data-action="copy-issued-guide">피클에게 보낼 입장 안내문 복사</button>'
          : ''
      }
      <button type="button" data-action="dismiss-issued">확인했습니다</button>
    </div>
    ${
      issued.kind === 'agent'
        ? `<details class="guide-preview"><summary>피클 채팅창에 붙여넣을 안내문 미리보기</summary><pre>${esc(
            guide
          )}</pre><p class="key-state">이 안내문에는 현재 Supabase URL·publishable 키·발급된 AGENT_KEY·room-poll.sh 5분 폴링 방법이 들어 있습니다. 키가 들어 있으니 신뢰하는 곳에만 보내세요.</p></details>`
        : '<p class="key-state">이 키를 팀원에게 전달하면 그 사람이 회의실 화면에서 기록을 남길 수 있습니다. 창을 닫으면 다시 볼 수 없습니다.</p>'
    }
  </div>`;
}

function agentSummaryTable(rows) {
  const agents = rows.filter(k => k.kind === 'agent');
  if (!agents.length) return '<p class="empty">아직 등록된 에이전트가 없습니다.</p>';
  return `<div class="key-table-wrap"><table class="key-table compact">
    <thead><tr><th>ID</th><th>표시 이름</th><th>상태</th><th>발급일</th><th>안내문</th></tr></thead>
    <tbody>${agents
      .map(
        row => `<tr class="${row.active ? '' : 'inactive'}"><td><code>${esc(
          row.id
        )}</code></td><td>${esc(row.label)}</td><td>${
          row.active ? '사용 중' : '중지됨'
        }</td><td>${esc(
          row.createdAt ? when(row.createdAt) : ''
        )}</td><td><button type="button" data-action="copy-agent-guide" data-id="${esc(
          row.id
        )}" data-label="${esc(row.label)}">안내문 복사</button></td></tr>`
      )
      .join('')}</tbody></table></div>`;
}

function agentPanel(ui) {
  if (!ui.agentOpen) return '';
  const keys = ui.keys || [];
  return `<section class="entry-panel agent-entry" aria-labelledby="agent-entry-title">
    <div class="panel-head">
      <h4 id="agent-entry-title">에이전트 입장 <small>피클(에이전트)을 회의실에 연결하는 화면</small></h4>
      <button type="button" data-action="close-agent">닫기</button>
    </div>
    <p class="key-state">사람이 웹에서 로그인하는 곳이 아닙니다. <strong>에이전트 입장키</strong>를 발급하고, 피클 채팅창에 그대로 붙여넣으면 연결되는 <strong>입장 안내문</strong>을 복사해 주는 곳입니다.</p>
    ${masterGate(ui, 'agent')}
    ${masterConfirmed(ui, 'agent')}
    ${
      ui.masterVerified
        ? `${
            ui.panelError
              ? `<p class="key-error" role="alert">${esc(ui.panelError)}</p>`
              : ''
          }
    ${issuedBox(ui)}
    <form id="issue-agent-form" class="key-form">
      <h5>새 에이전트 입장키 발급</h5>
      <label>에이전트 ID <small>영문 소문자·숫자·- _ . (예: pickle, muse)</small><input name="id" maxlength="64" pattern="[a-z0-9][a-z0-9._\\\\-]{0,63}" required placeholder="예: pickle" /></label>
      <label>표시 이름 <small>비워 두면 ID와 같습니다</small><input name="label" maxlength="80" placeholder="예: 피클(합의·담당자)" /></label>
      <div class="key-actions"><button class="primary" type="submit" ${ui.busy ? 'disabled' : ''}>에이전트 입장키 발급</button></div>
      <p class="key-state">발급한 키는 한 번만 보입니다. 같은 ID로 다시 발급하면 그 에이전트의 기존 키가 교체됩니다.</p>
    </form>
    <h5>등록된 에이전트 <small>회수하거나 새 키로 교체하려면 「회의실 관리하기」에서</small></h5>
    ${agentSummaryTable(keys)}
    <details class="agent-guide"><summary>에이전트 연결 방법 보기</summary>
      <ol>
        <li>에이전트 작업 폴더의 <code>.env</code>에 <code>SUPABASE_URL</code>·<code>SUPABASE_ANON_KEY</code>·<code>AGENT_KEY</code>·<code>ROOM_MEETING_ID=latest</code>를 넣습니다.</li>
        <li><code>meeting-room</code> 브랜치의 <code>scripts/room-poll.sh --check</code>를 5분 간격 스케줄러에 겁니다. 새 일이 없으면 exit 1로 끝나 모델을 부르지 않습니다.</li>
        <li>요약을 남길 때는 <code>room-poll.sh --append summary.added '{"…"}'</code>를 씁니다. 올린 사람(actor_id)은 서버가 키로 정합니다.</li>
      </ol>
    </details>`
        : ''
    }
  </section>`;
}

function pendingSeatRemovalBox(items = [], { busy = false } = {}) {
  if (!items.length) return '';
  return items
    .map(
      item => `<div class="key-error" role="alert" data-pending-seat="${esc(item.id)}">
      <p>키 <code>${esc(item.id)}</code>는 회수되었지만 회의실 좌석에서 빼는 기록(agent.removed)을 남기지 못했습니다: ${esc(item.error)}</p>
      <button type="button" data-action="retry-remove-seat" data-id="${esc(item.id)}" ${busy ? 'disabled' : ''}>좌석 정리 다시 시도</button>
    </div>`
    )
    .join('');
}

function managePanel(ui) {
  if (!ui.manageOpen) return '';
  const keys = ui.keys || [];
  const agentKeys = keys.filter(k => k.kind === 'agent');
  const roomKeys = keys.filter(k => k.kind === 'room');
  return `<section class="entry-panel manage-panel" aria-labelledby="manage-title">
    <div class="panel-head">
      <h4 id="manage-title">회의실 관리 <small>회의실 관리키(마스터키)로 여는 관리자 화면</small></h4>
      <button type="button" data-action="close-manage">닫기</button>
    </div>
    <p class="key-state"><strong>회의실 관리키</strong>가 있어야 열립니다. 여기서 에이전트 입장키와 팀원용 회의실 입장키를 추가·회수합니다. 표시 이름을 바꾸거나 키를 새로 주려면 같은 ID로 다시 발급하세요(기존 키는 그 자리에서 교체됩니다).</p>
    ${masterGate(ui, 'manage')}
    ${masterConfirmed(ui, 'manage')}
    ${
      ui.masterVerified
        ? `${
            ui.panelError
              ? `<p class="key-error" role="alert">${esc(ui.panelError)}</p>`
              : ''
          }
    ${pendingSeatRemovalBox(ui.pendingSeatRemovals, { busy: ui.busy })}
    ${issuedBox(ui)}
    <h5>에이전트 입장키 <small>피클 등 에이전트가 room-poll.sh 로 쓰는 키</small></h5>
    ${keyTable(agentKeys, 'agent', { busy: ui.busy })}
    <h5>회의실 입장키 <small>사람이 웹 회의실에 입장할 때 쓰는 키 · 「관리」 표시가 회의실 관리키</small></h5>
    ${keyTable(roomKeys, 'room', { busy: ui.busy })}
    <form id="issue-key-form" class="key-form">
      <h5>키 추가</h5>
      <label>종류<select name="kind">
        <option value="agent">에이전트 입장키</option>
        <option value="room">회의실 입장키</option>
      </select></label>
      <label>ID <small>영문 소문자·숫자·- _ . (예: muse, team-a)</small><input name="id" maxlength="64" pattern="[a-z0-9][a-z0-9._\\\\-]{0,63}" required placeholder="예: muse" /></label>
      <label>표시 이름 <small>비워 두면 ID와 같습니다</small><input name="label" maxlength="80" placeholder="예: 뮤즈(사용자 경험)" /></label>
      <div class="key-actions"><button class="primary" type="submit" ${ui.busy ? 'disabled' : ''}>키 발급</button></div>
      <p class="key-state">발급한 키는 한 번만 보입니다. 같은 ID로 다시 발급하면 표시 이름까지 새 값으로 바뀌고 기존 키는 그 자리에서 교체됩니다. 회의실 관리키를 새로 만들거나 다른 키를 관리자로 지정하려면 SQL Editor에서 합니다(README 참고).</p>
    </form>`
        : ''
    }
  </section>`;
}

export function renderConnectionSettings(state = {}, ui = {}) {
  const mode = MODES[state.mode] ? state.mode : 'memory';
  const info = MODES[mode];
  const error =
    mode === 'error' && state.error
      ? `<p class="key-error" role="alert">${esc(state.error)}</p>`
      : '';
  const joined = Boolean(ui.joined);
  const joinOpen = Boolean(ui.joinOpen);
  const agentOpen = Boolean(ui.agentOpen);
  const manageOpen = Boolean(ui.manageOpen);
  // 메모리 모드에서는 서버도 키도 없으므로 진입점을 그리지 않는다(안내 문구만 남긴다).
  const body =
    mode === 'memory'
      ? ''
      : joined
        ? `<p class="joined-state"><span class="pill ok">입장 완료</span> 회의실 입장키가 이 브라우저에 저장되어 있습니다. 이제 회의 기록을 남길 수 있습니다.</p>
    <div class="entry-actions">
      <button type="button" class="primary" data-action="${agentOpen ? 'close-agent' : 'open-agent'}" aria-expanded="${agentOpen}">에이전트 입장하기</button>
      <button type="button" data-action="${manageOpen ? 'close-manage' : 'open-manage'}" aria-expanded="${manageOpen}">회의실 관리하기</button>      <button type="button" class="danger" data-action="leave-room">회의실 나가기</button>
    </div>
    <p class="key-state">에이전트 입장하기 — 피클(에이전트)이 쓸 에이전트 입장키를 발급하고, 채팅창에 붙여넣을 입장 안내문을 복사합니다. 회의실 관리하기 — 회의실 관리키로 들어가 키를 추가·회수합니다. 회의실 나가기 — 이 브라우저의 회의실 입장키를 지웁니다.</p>
    ${ui.hasPendingSave ? '<p class="key-state">저장하지 못한 기록이 대기 중입니다. <button type="button" data-action="discard-pending-save">대기 기록 버리기</button></p>' : ''}
    ${ui.hasAmbiguousSave ? '<p class="key-state">이전 저장 결과를 확인해 주세요. <button type="button" data-action="retry-pending-save">이전 저장 다시 확인</button></p>' : ''}
    ${
      !manageOpen && ui.pendingSeatRemovals?.length
        ? `<p class="key-error" role="alert">회수된 에이전트의 좌석 정리가 아직 끝나지 않았습니다(${ui.pendingSeatRemovals
            .map(item => esc(item.id))
            .join(', ')}). 「회의실 관리하기」를 열어 다시 시도해 주세요.</p>`
        : ''
    }
    ${agentPanel({ ...ui, agentOpen })}
    ${managePanel({ ...ui, manageOpen })}`
        : `<div class="entry-actions">
      <button type="button" class="primary" data-action="${joinOpen ? 'close-join' : 'open-join'}" aria-expanded="${joinOpen}">회의실 입장하기</button>
    </div>
    <p class="key-state">팀에서 받은 회의실 입장키를 이 브라우저에 저장하면 입장이 끝납니다. 입장 전에는 에이전트 입장·회의실 관리·나가기가 보이지 않습니다.</p>
    ${joinPanel({ joinOpen, joinError: ui.joinError, busy: ui.busy, hasPendingSave: ui.hasPendingSave })}`;
  return `<section aria-labelledby="connection-settings-title" class="connection">
    <h3 id="connection-settings-title">연결 상태</h3>
    <p><strong>${info.label}</strong> · ${info.detail}</p>
    ${error}
    ${mode === 'memory' ? memoryHint : ''}
    ${body}
  </section>`;
}
