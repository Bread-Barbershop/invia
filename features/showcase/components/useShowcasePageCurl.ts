'use client';

import { useEffect, useRef } from 'react';

import { getShowcaseOriginalTemplate } from '@/shared/data/showcaseOriginalTemplates';

import { shouldTurnPage, swipeAxis, swipeProgress } from './showcasePageCurl';

import type { PageDirection } from './showcasePageCurl';
import type { RefObject } from 'react';

type Neighbor = { id: string; palette: readonly string[] };
type Options = {
  pageRef: RefObject<HTMLDivElement | null>;
  iframeRef: RefObject<HTMLIFrameElement | null>;
  currentId: string;
  previous: Neighbor;
  next: Neighbor;
  onSelect: (id: string) => void;
};

type Gesture = {
  identifier: number;
  x: number;
  y: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  direction: PageDirection | null;
};

function isInteractive(target: EventTarget | null, doc: Document) {
  const element = target as Element | null;
  if (!element?.closest) return true;
  if (element.closest('button, a, input, select, textarea, label, iframe, video, audio, [role="button"], [role="slider"], [contenteditable], [data-no-page-turn], .touch-pan-y, [class*="group/gallery"]')) return true;
  if (doc.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return true;
  for (let node: Element | null = element; node && node !== doc.body; node = node.parentElement) {
    const overflowX = doc.defaultView?.getComputedStyle(node).overflowX;
    if ((overflowX === 'auto' || overflowX === 'scroll') && node.scrollWidth > node.clientWidth + 4) return true;
  }
  return false;
}

function createLayer(parent: HTMLElement) {
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'absolute', inset: '0', pointerEvents: 'none',
    overflow: 'hidden', zIndex: '2', display: 'none',
  });
  parent.appendChild(layer);
  return layer;
}

/** iframe 문서에서 터치를 읽고 부모의 장식 레이어만 갱신한다.
 *  실제 iframe은 이동시키지 않아 드래그 좌표와 세로 스크롤을 보존한다.
 */
export function useShowcasePageCurl({ pageRef, iframeRef, currentId, previous, next, onSelect }: Options) {
  const controller = useRef<((direction: PageDirection) => boolean) | null>(null);
  const previousId = previous.id;
  const nextId = next.id;
  const previousColor = previous.palette[0];
  const nextColor = next.palette[0];

  useEffect(() => {
    const page = pageRef.current;
    const iframe = iframeRef.current;
    if (!page || !iframe || (previousId === currentId && nextId === currentId)) return;
    const neighbors = {
      '-1': { id: previousId, color: previousColor, poster: getShowcaseOriginalTemplate(previousId)?.thumbnailUrl },
      '1': { id: nextId, color: nextColor, poster: getShowcaseOriginalTemplate(nextId)?.thumbnailUrl },
    };
    // 실제 인접 템플릿의 기존 WebP 포스터만 예열한다. iframe 추가 로딩은 하지 않는다.
    for (const neighbor of Object.values(neighbors)) {
      if (neighbor.poster) {
        const image = new window.Image();
        image.src = neighbor.poster;
      }
    }

    const layer = createLayer(page);
    const reveal = document.createElement('div');
    const fold = document.createElement('div');
    const shadow = document.createElement('div');
    Object.assign(reveal.style, { position: 'absolute', inset: '0', backgroundRepeat: 'no-repeat', backgroundPosition: 'center top' });
    Object.assign(fold.style, { position: 'absolute', top: '0', bottom: '0', willChange: 'transform', transformOrigin: 'center' });
    Object.assign(shadow.style, { position: 'absolute', top: '0', bottom: '0' });
    layer.append(reveal, shadow, fold);

    let gesture: Gesture | null = null;
    let doc: Document | null = null;
    let raf = 0;
    let progress = 0;
    let direction: PageDirection = 1;
    let settling = false;
    let ready = false;
    let disposed = false;
    const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

    function paint(value: number) {
      const p = Math.min(1, Math.max(0, value));
      const width = page!.clientWidth;
      progress = p;
      if (p === 0 || !width || reducedMotion()) {
        layer.style.display = 'none';
        return;
      }
      layer.style.display = 'block';
      const neighbor = neighbors[String(direction) as '-1' | '1'];
      reveal.style.backgroundColor = neighbor.color;
      reveal.style.backgroundImage = neighbor.poster ? 'url("' + neighbor.poster + '")' : 'none';
      reveal.style.backgroundSize = window.innerWidth >= 800 ? '100% auto' : 'contain';
      const remaining = (1 - p) * 100;
      reveal.style.clipPath = direction === 1 ? 'inset(0 0 0 ' + remaining + '%)' : 'inset(0 ' + remaining + '% 0 0)';
      const boundary = width * (direction === 1 ? 1 - p : p);
      const curl = Math.min(width * 0.23, width * p * 0.8, width * (1 - p) * 0.85);
      const left = direction === 1 ? boundary - curl : boundary;
      const angle = direction === 1 ? 90 : 270;
      fold.style.width = curl + 'px';
      fold.style.transform = 'translateX(' + left + 'px)';
      fold.style.borderRadius = direction === 1 ? '45% 4% 4% 45% / 2% 0 0 2%' : '4% 45% 45% 4% / 0 2% 2% 0';
      fold.style.background = 'linear-gradient(' + angle + 'deg, #a6a19a 0%, #e2dfd7 15%, #fffdf7 42%, #e8e4db 73%, #aaa39a 100%)';
      fold.style.boxShadow = curl > 0 ? (direction === 1 ? '-4px' : '4px') + ' 0 12px rgb(0 0 0 / 18%)' : 'none';
      const shadeWidth = curl * 0.65;
      shadow.style.width = shadeWidth + 'px';
      shadow.style.left = (direction === 1 ? boundary : boundary - shadeWidth) + 'px';
      shadow.style.background = 'linear-gradient(' + angle + 'deg, rgb(0 0 0 / 27%), transparent)';
    }

    function reset() {
      window.cancelAnimationFrame(raf);
      raf = 0;
      gesture = null;
      settling = false;
      paint(0);
    }

    function settle(commit: boolean) {
      if (settling) return;
      window.cancelAnimationFrame(raf);
      gesture = null;
      settling = true;
      const start = progress;
      const end = commit ? 1 : 0;
      const id = neighbors[String(direction) as '-1' | '1'].id;
      const finish = () => {
        if (disposed) return;
        if (commit) onSelect(id);
        else reset();
      };
      if (reducedMotion() || start === end) {
        finish();
        return;
      }
      const duration = Math.max(130, Math.min(360, Math.abs(end - start) * 360));
      let began: number | null = null;
      const tick = (time: number) => {
        began ??= time;
        const t = Math.min(1, (time - began) / duration);
        paint(start + (end - start) * (1 - Math.pow(1 - t, 3)));
        if (t < 1) raf = window.requestAnimationFrame(tick);
        else finish();
      };
      raf = window.requestAnimationFrame(tick);
    }

    function touchStart(event: TouchEvent) {
      if (settling || !ready || !doc || event.touches.length !== 1 || isInteractive(event.target, doc)) {
        if (gesture && !settling) settle(false);
        return;
      }
      const touch = event.touches[0];
      gesture = { identifier: touch.identifier, x: touch.clientX, y: touch.clientY, lastX: touch.clientX, lastTime: event.timeStamp, velocity: 0, direction: null };
    }

    function touchMove(event: TouchEvent) {
      if (!gesture || settling) return;
      if (event.touches.length !== 1) {
        settle(false);
        return;
      }
      const touch = event.touches[0];
      if (touch.identifier !== gesture.identifier) return;
      const dx = touch.clientX - gesture.x;
      const dy = touch.clientY - gesture.y;
      if (gesture.direction === null) {
        const axis = swipeAxis(dx, dy);
        if (axis === 'vertical') { gesture = null; return; }
        if (axis !== 'horizontal') return;
        direction = dx < 0 ? 1 : -1;
        gesture.direction = direction;
      }
      if (!event.cancelable) { settle(false); return; }
      event.preventDefault();
      const dt = event.timeStamp - gesture.lastTime;
      if (dt > 0) gesture.velocity = (touch.clientX - gesture.lastX) * 1000 / dt;
      gesture.lastX = touch.clientX;
      gesture.lastTime = event.timeStamp;
      const value = swipeProgress(dx, page!.clientWidth, direction);
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => paint(value));
      // RAF 실행 전 손을 떼도 최종 거리로 판단한다.
      progress = value;
    }

    function touchEnd(event: TouchEvent) {
      if (!gesture || settling) return;
      const touch = Array.from(event.changedTouches).find(item => item.identifier === gesture?.identifier);
      if (!touch) return;
      if (gesture.direction === null) { gesture = null; return; }
      const value = swipeProgress(touch.clientX - gesture.x, page!.clientWidth, direction);
      const velocity = event.timeStamp - gesture.lastTime <= 100 ? gesture.velocity : 0;
      paint(value);
      settle(shouldTurnPage(value, velocity, direction));
    }

    function touchCancel() {
      if (gesture && !settling) settle(false);
    }

    function detach() {
      doc?.removeEventListener('touchstart', touchStart, true);
      doc?.removeEventListener('touchmove', touchMove, true);
      doc?.removeEventListener('touchend', touchEnd, true);
      doc?.removeEventListener('touchcancel', touchCancel, true);
      doc = null;
      ready = false;
    }

    function attach() {
      detach();
      reset();
      try {
        doc = iframe!.contentDocument;
        ready = Boolean(doc?.querySelector('[data-opening-poster]'));
      } catch { return; }
      if (!ready || !doc) return;
      doc.addEventListener('touchstart', touchStart, { capture: true, passive: true });
      doc.addEventListener('touchmove', touchMove, { capture: true, passive: false });
      doc.addEventListener('touchend', touchEnd, { capture: true, passive: true });
      doc.addEventListener('touchcancel', touchCancel, { capture: true, passive: true });
    }

    controller.current = value => {
      if (settling || gesture?.direction) return true;
      if (!ready || !page.clientWidth || reducedMotion()) return false;
      direction = value;
      settle(true);
      return true;
    };
    iframe.addEventListener('load', attach);
    window.addEventListener('resize', reset);
    attach();
    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      iframe.removeEventListener('load', attach);
      window.removeEventListener('resize', reset);
      detach();
      layer.remove();
      controller.current = null;
    };
  }, [currentId, iframeRef, nextColor, nextId, onSelect, pageRef, previousColor, previousId]);

  return (direction: PageDirection) => {
    if (!controller.current?.(direction)) onSelect(direction === 1 ? nextId : previousId);
  };
}
