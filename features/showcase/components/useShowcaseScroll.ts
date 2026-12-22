import { useEffect, type RefObject } from 'react';

const HIDE_DISTANCE = 32;
const SHOW_DISTANCE = 12;
const HIDDEN = 'data-showcase-reading';

export function useShowcaseScroll(
  iframeRef: RefObject<HTMLIFrameElement | null>,
  stageRef: RefObject<HTMLDivElement | null>
) {
  useEffect(() => {
    const frame = iframeRef.current;
    const stage = stageRef.current;
    const dialog = stage?.closest('dialog');
    if (!frame || !stage || !dialog) return;

    let doc: Document | null = null;
    let mobile = false;
    let hidden = false;
    let anchor = 0;

    const change = (
      next: boolean,
      y = doc?.documentElement?.scrollTop ?? 0
    ) => {
      anchor = y;
      if (hidden === next) return;
      hidden = next;
      dialog.toggleAttribute(HIDDEN, next);
      doc?.documentElement?.toggleAttribute(HIDDEN, next);
    };

    const onScroll = () => {
      const root = doc?.documentElement;
      if (!mobile || !root) return;
      const y = root.scrollTop;
      // 맨 위와 제작 버튼을 찾는 맨 아래에서는 바운스 중에도 메뉴를 유지한다.
      if (y <= 0 || y >= root.scrollHeight - root.clientHeight - 1) {
        change(false, Math.max(0, y));
        return;
      }
      // 한 프레임의 이동량이 아닌, 방향을 바꾼 지점부터의 거리를 본다.
      anchor = hidden ? Math.max(anchor, y) : Math.min(anchor, y);
      if (hidden) {
        if (anchor - y >= SHOW_DISTANCE) change(false, y);
      } else if (y - anchor >= HIDE_DISTANCE) {
        change(!dialog.querySelector('[aria-expanded="true"]'), y);
      }
    };

    // 사진 확대 등 내부 대화상자에서 바깥 도구가 닫기 버튼을 덮지 않게 한다.
    const inModal = () =>
      doc?.activeElement?.closest('dialog[open], [aria-modal="true"]');
    const onFocus = () => {
      if (mobile && inModal()) change(true);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && !inModal()) change(false);
    };

    // 도구가 사라져도 iframe 크기와 표지 비율은 변하지 않도록 실제 여백만 전달한다.
    const measure = () => {
      const isMobile = window.innerWidth < 800;
      if (isMobile !== mobile) {
        mobile = isMobile;
        change(false);
      }
      const bounds = dialog.getBoundingClientRect();
      const slot = stage.getBoundingClientRect();
      for (const target of [dialog, doc?.documentElement]) {
        target?.style.setProperty(
          '--showcase-top',
          mobile ? `${slot.top - bounds.top}px` : '0px'
        );
        target?.style.setProperty(
          '--showcase-bottom',
          mobile ? `${bounds.bottom - slot.bottom}px` : '0px'
        );
      }
    };

    const detach = () => {
      doc?.removeEventListener('scroll', onScroll);
      doc?.removeEventListener('keydown', onKeyDown);
      doc?.removeEventListener('focusin', onFocus);
      change(false, 0);
    };
    const attach = () => {
      detach();
      doc = frame.contentDocument;
      measure();
      doc?.addEventListener('scroll', onScroll, { passive: true });
      doc?.addEventListener('keydown', onKeyDown);
      doc?.addEventListener('focusin', onFocus);
    };
    attach();
    frame.addEventListener('load', attach);
    dialog.addEventListener('keydown', onKeyDown);
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(measure)
        : null;
    observer?.observe(dialog);
    observer?.observe(stage);
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      frame.removeEventListener('load', attach);
      dialog.removeEventListener('keydown', onKeyDown);
      detach();
    };
  }, [iframeRef, stageRef]);
}
