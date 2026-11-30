/**
 * 연결 상태 안내 + 회의실 키 입력.
 *
 * 모드는 store.init() 이 돌려준 값을 그대로 받는다.
 *   supabase : Supabase 저장 (팀 기록이 서버에 남는다)
 *   error    : 설정은 있으나 접속·권한 확인 실패
 *   memory   : 설정 없음(또는 확인 전) → 새로고침하면 사라지는 메모리 모드
 *
 * 회의실 키는 화면에 다시 그리지 않는다(입력칸은 항상 비어 있고),
 * 저장 여부만 알려 준다. 값은 localStorage 에만 있다.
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

function roomKeyForm() {
  const saved = Boolean(readRoomKey());
  return `<form id="room-key-form" class="key-form">
    <label for="room-key">회의실 키 <small>팀에서 받은 키 · 이 브라우저에만 저장</small></label>
    <input id="room-key" name="roomKey" type="password" autocomplete="off" spellcheck="false" placeholder="${saved ? '새 키로 교체할 때만 입력' : '회의실 키를 붙여넣으세요'}" />
    <div class="key-actions">
      <button class="primary" type="submit">회의실 키 저장</button>
      ${saved ? '<button type="button" data-action="clear-room-key">저장된 키 삭제</button>' : ''}
    </div>
    <p class="key-state">${
      saved
        ? '회의실 키가 이 브라우저에 저장되어 있습니다. 회의록·검토·결정을 남길 수 있습니다.'
        : '회의를 읽는 것은 누구나 가능하고, 기록을 남기려면 회의실 키가 한 번 필요합니다.'
    }</p>
  </form>`;
}

const memoryHint = `<p class="key-state">` +
  '`site/supabase-config.js` 에 Project URL 과 publishable(anon) 키를 채우면 이 화면이 Supabase 모드로 열립니다. ' +
  'service_role(secret) 키나 회의실 키는 어떤 파일에도 넣지 마세요.' +
  '</p>';

export function renderConnectionSettings(state = {}) {
  const mode = MODES[state.mode] ? state.mode : 'memory';
  const info = MODES[mode];
  const error =
    mode === 'error' && state.error
      ? `<p class="key-error" role="alert">${esc(state.error)}</p>`
      : '';
  return `<section aria-labelledby="connection-settings-title" class="connection">
    <h3 id="connection-settings-title">연결 상태</h3>
    <p><strong>${info.label}</strong> · ${info.detail}</p>
    ${error}
    ${mode === 'memory' ? memoryHint : roomKeyForm()}
  </section>`;
}
