/**
 * 연결 상태 안내 + 회의실 입장(회의실 키) + 키 관리(관리자).
 *
 * 모드는 store.init() 이 돌려준 값을 그대로 받는다.
 *   supabase : Supabase 저장 (팀 기록이 서버에 남는다)
 *   error    : 설정은 있으나 접속·권한 확인 실패
 *   memory   : 설정 없음(또는 확인 전) → 새로고침하면 사라지는 메모리 모드
 *
 * 두 진입점
 *   회의실 입장하기 : 팀에서 받은 참여자/회의실 키를 브라우저 localStorage 에 저장한다.
 *                     이 키로 회의 생성·원문·요약·검토를 남길 수 있다.
 *   키 관리하기     : 관리자 키로 room_list_keys 를 호출해 에이전트/참여자 키를 보고,
 *                     새 키를 발급하거나 회수한다. 관리자 키는 저장하지 않고 메모리에만 둔다.
 *
 * 회의실 키도 관리자 키도 화면에 다시 그리지 않는다(입력칸은 항상 비어 있다).
 * 발급한 평문 키만 "이번 한 번" 박스에 보여 준다.
 */
import { readRoomKey } from './store.js';

const esc = (x = '') =>
  String(x).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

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
  'service_role(secret) 키나 회의실 키는 어떤 파일에도 넣지 마세요.' +
  '</p>';

const when = x => {
  try {
    return new Date(x).toLocaleString('ko-KR');
  } catch {
    return '';
  }
};

function joinPanel({ joinOpen }) {
  if (!joinOpen) return '';
  const saved = Boolean(readRoomKey());
  return `<form id="room-key-form" class="key-form">
    <label for="room-key">회의실 키 <small>팀에서 받은 키 · 이 브라우저에만 저장</small></label>
    <input id="room-key" name="roomKey" type="password" autocomplete="off" spellcheck="false" placeholder="${
      saved ? '새 키로 교체할 때만 입력' : '회의실 키를 붙여넣으세요'
    }" />
    <div class="key-actions">
      <button class="primary" type="submit">회의실 키 저장</button>
      ${saved ? '<button type="button" data-action="clear-room-key">저장된 키 삭제</button>' : ''}
      <button type="button" data-action="close-join">닫기</button>
    </div>
    <p class="key-state">${
      saved
        ? '회의실 키가 이 브라우저에 저장되어 있습니다. 회의록·검토·결정을 남길 수 있습니다.'
        : '회의를 읽는 것은 누구나 가능하고, 기록을 남기려면 회의실 키가 한 번 필요합니다.'
    }</p>
  </form>`;
}

function keyTable(rows, kind, { busy }) {
  if (!rows.length)
    return `<p class="empty">${
      kind === 'agent' ? '등록된 에이전트 키가 없습니다.' : '등록된 참여자 키가 없습니다.'
    }</p>`;
  return `<div class="key-table-wrap"><table class="key-table">
    <thead><tr><th>ID</th><th>표시 이름</th><th>상태</th><th>발급일</th><th>관리</th></tr></thead>
    <tbody>${rows
      .map(
        row => `<tr class="${row.active ? '' : 'inactive'}">
        <td><code>${esc(row.id)}</code>${row.isAdmin ? ' <span class="pill admin">관리자</span>' : ''}</td>
        <td>${esc(row.label)}</td>
        <td>${row.active ? '사용 중' : '중지됨'}</td>
        <td>${esc(row.createdAt ? when(row.createdAt) : '')}</td>
        <td><button type="button" class="danger" data-action="revoke-key" data-kind="${esc(
          kind
        )}" data-id="${esc(row.id)}" ${
          busy ? 'disabled' : ''
        } title="이 키를 지우면 그 키로는 더 이상 인증되지 않습니다.">회수</button></td>
      </tr>`
      )
      .join('')}</tbody>
  </table></div>`;
}

function issuedBox(issued) {
  if (!issued) return '';
  return `<div class="issued-key" role="status">
    <strong>새 키가 발급되었습니다. 이 값은 지금 한 번만 보입니다.</strong>
    <p><code>${esc(issued.secret)}</code></p>
    <div class="key-actions">
      <button type="button" data-action="copy-issued">복사</button>
      <button type="button" data-action="dismiss-issued">확인했습니다</button>
    </div>
    <p class="key-state">${
      issued.kind === 'agent'
        ? '이 키를 그 에이전트의 .env(AGENT_KEY)에 넣어 주세요. 창을 닫으면 다시 볼 수 없고, DB에는 해시만 남습니다.'
        : '이 키를 팀원에게 전달하면 그 사람이 회의실 화면에서 기록을 남길 수 있습니다. 창을 닫으면 다시 볼 수 없습니다.'
    }</p>
  </div>`;
}

function adminPanel(ui) {
  if (!ui.adminOpen) return '';
  const { keys, panelError, busy, issued } = ui;
  if (!keys)
    return `<form id="admin-key-form" class="key-form">
      <label for="admin-key">관리자 키 <small>키 관리는 관리자 키로만 · 저장하지 않고 이 화면 메모리에만 둡니다</small></label>
      <input id="admin-key" name="adminKey" type="password" autocomplete="off" spellcheck="false" placeholder="관리자 키를 붙여넣으세요" />
      <div class="key-actions">
        <button class="primary" type="submit" ${busy ? 'disabled' : ''}>관리자 키로 확인</button>
        <button type="button" data-action="close-admin">닫기</button>
      </div>
      ${
        panelError
          ? `<p class="key-error" role="alert">${esc(panelError)}</p>`
          : '<p class="key-state">관리자 키가 아니면 목록이 열리지 않습니다. 참여자 키로는 키 관리에 들어갈 수 없습니다.</p>'
      }
    </form>`;

  const agentKeys = keys.filter(k => k.kind === 'agent');
  const roomKeys = keys.filter(k => k.kind === 'room');
  return `<div class="admin-panel">
    <div class="panel-head">
      <h4>키 관리</h4>
      <button type="button" data-action="close-admin">관리자 키 지우기</button>
    </div>
    ${issuedBox(issued)}
    ${
      panelError
        ? `<p class="key-error" role="alert">${esc(panelError)}</p>`
        : ''
    }
    <h4>에이전트 키 <small>에이전트 폴링 스크립트(room-poll.sh)가 쓰는 키</small></h4>
    ${keyTable(agentKeys, 'agent', { busy })}
    <h4>참여자 키 <small>사람이 회의실 화면에서 쓰는 키</small></h4>
    ${keyTable(roomKeys, 'room', { busy })}
    <form id="issue-key-form" class="key-form">
      <h4>새 키 발급</h4>
      <label>종류<select name="kind">
        <option value="agent">에이전트</option>
        <option value="room">참여자</option>
      </select>
      </label>
      <label>ID <small>영문 소문자·숫자·- _ . (예: muse, team-a)</small><input name="id" maxlength="64" pattern="[a-z0-9][a-z0-9._\\-]{0,63}" required placeholder="예: muse"></label>
      <label>표시 이름 <small>비워 두면 ID와 같습니다</small><input name="label" maxlength="80" placeholder="예: 뮤즈(사용자 경험)"></label>
      <div class="key-actions"><button class="primary" type="submit" ${busy ? 'disabled' : ''}>키 발급</button></div>
      <p class="key-state">발급한 키는 한 번만 보입니다. 같은 ID로 다시 발급하면 그 키는 교체됩니다.</p>
    </form>
  </div>`;
}

export function renderConnectionSettings(state = {}, ui = {}) {
  const mode = MODES[state.mode] ? state.mode : 'memory';
  const info = MODES[mode];
  const error =
    mode === 'error' && state.error
      ? `<p class="key-error" role="alert">${esc(state.error)}</p>`
      : '';
  const joinOpen = Boolean(ui.joinOpen);
  const adminOpen = Boolean(ui.adminOpen);
  // 메모리 모드에서는 키도 관리자도 없으므로 진입점을 그리지 않는다(안내 문구만 남긴다).
  const entry =
    mode === 'memory'
      ? ''
      : `<div class="entry-actions">
      <button type="button" class="primary" data-action="${joinOpen ? 'close-join' : 'open-join'}" aria-expanded="${joinOpen}">회의실 입장하기</button>
      <button type="button" data-action="${adminOpen ? 'close-admin' : 'open-admin'}" aria-expanded="${adminOpen}">키 관리하기</button>
    </div>
    <p class="key-state">회의실 입장하기 — 팀에서 받은 키를 이 브라우저에 저장하고 회의록을 남깁니다. 키 관리하기 — 관리자 키로 에이전트·참여자 키를 발급하거나 회수합니다.</p>
    ${joinPanel(ui)}
    ${adminPanel({ ...ui, adminOpen })}`;
  return `<section aria-labelledby="connection-settings-title" class="connection">
    <h3 id="connection-settings-title">연결 상태</h3>
    <p><strong>${info.label}</strong> · ${info.detail}</p>
    ${error}
    ${mode === 'memory' ? memoryHint : ''}
    ${entry}
  </section>`;
}
