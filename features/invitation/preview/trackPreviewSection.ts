/** 같은 출처의 초안에서 화면 가운데를 통과하는 페이지 한 곳만 추적한다. */
export function trackPreviewSection(
  doc: Document,
  change: (id: string | null) => void
) {
  const view = doc.defaultView;
  if (!view || !doc.elementFromPoint) return;

  let current: string | null = null;
  let frame: number | null = null;
  function measure() {
    frame = null;
    const { clientWidth, clientHeight } = doc.documentElement;
    const element = doc.elementFromPoint(clientWidth / 2, clientHeight / 2);
    const id = element?.closest('[data-opening-poster]')
      ? 'mainPoster'
      : (element
          ?.closest('[data-preview-section]')
          ?.getAttribute('data-preview-section') ?? null);
    if (id !== current) {
      current = id;
      change(id);
    }
  }
  const schedule = () => {
    if (frame === null) frame = window.requestAnimationFrame(measure);
  };

  measure();
  // 고정된 오프닝이 닫혀도 본문 크기와 스크롤 위치는 그대로일 수 있다.
  // close는 버블링하지 않고 dialog가 문서에서 제거된 뒤에도 발생한다.
  const opening = doc.querySelector('dialog[open]');
  opening?.addEventListener('close', schedule);
  doc.addEventListener('scroll', schedule, { passive: true });
  view.addEventListener('resize', schedule);
  const observer =
    typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
  observer?.observe(doc.body);
  return () => {
    if (frame !== null) window.cancelAnimationFrame(frame);
    opening?.removeEventListener('close', schedule);
    doc.removeEventListener('scroll', schedule);
    view.removeEventListener('resize', schedule);
    observer?.disconnect();
    change(null);
  };
}
