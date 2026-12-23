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
  doc.addEventListener('scroll', schedule, { passive: true });
  view.addEventListener('resize', schedule);
  const observer =
    typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
  observer?.observe(doc.body);
  return () => {
    if (frame !== null) window.cancelAnimationFrame(frame);
    doc.removeEventListener('scroll', schedule);
    view.removeEventListener('resize', schedule);
    observer?.disconnect();
    change(null);
  };
}
