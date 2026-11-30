/** Describe extension points without collecting configuration or connecting. */
export function renderConnectionSettings() {
  return `<section aria-labelledby="connection-settings-title">
    <h3 id="connection-settings-title">연결 상태</h3>
    <p>Supabase 미연결 · 연결 기능은 아직 구현되지 않았습니다.</p>
    <p>현재 기록은 이 화면의 메모리에만 있으며 새로고침하면 사라집니다.</p>
    <p>확장 지점: 기록 가져오기 <code>readTactiqInput</code>, 저장소 <code>createSupabaseStore</code> 및 이벤트 목록·추가 인터페이스.</p>
  </section>`;
}
