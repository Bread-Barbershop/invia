'use client';

import { useEffect, useRef } from 'react';

import { getShowcaseOriginalTemplate } from '@/shared/data/showcaseOriginalTemplates';

import {
  createCurlQuality,
  curlGeometry,
  playPageTurnHaptic,
  recordCurlFrame,
  shouldTurnPage,
  swipeAxis,
  swipeProgress,
} from './showcasePageCurl';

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
  const qualityRef = useRef(createCurlQuality());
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
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    const defs = document.createElementNS(svgNS, 'defs');
    const foldGradient = document.createElementNS(svgNS, 'linearGradient');
    const shadowGradient = document.createElementNS(svgNS, 'linearGradient');
    const fold = document.createElementNS(svgNS, 'path');
    const shadow = document.createElementNS(svgNS, 'path');
    const idPrefix = 'showcase-curl-' + currentId;
    function makeGradient(gradient: SVGLinearGradientElement, name: string, stops: [string, string, string][]) {
      gradient.setAttribute('id', idPrefix + name);
      gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
      for (const [offset, color, opacity] of stops) {
        const stop = document.createElementNS(svgNS, 'stop');
        stop.setAttribute('offset', offset);
        stop.setAttribute('stop-color', color);
        stop.setAttribute('stop-opacity', opacity);
        gradient.appendChild(stop);
      }
      defs.appendChild(gradient);
    }
    makeGradient(foldGradient, '-paper', [
      ['0%', '#a6a19a', '1'], ['18%', '#e2dfd7', '1'],
      ['43%', '#fffdf7', '1'], ['72%', '#e8e4db', '1'],
      ['100%', '#aaa39a', '1'],
    ]);
    makeGradient(shadowGradient, '-shadow', [
      ['0%', '#000000', '0.29'], ['100%', '#000000', '0'],
    ]);
    fold.setAttribute('fill', 'url(#' + idPrefix + '-paper)');
    shadow.setAttribute('fill', 'url(#' + idPrefix + '-shadow)');
    svg.append(defs, shadow, fold);
    Object.assign(svg.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'hidden' });
    Object.assign(reveal.style, { position: 'absolute', inset: '0', backgroundRepeat: 'no-repeat', backgroundPosition: 'center top' });
    layer.append(reveal, svg);

    let gesture: Gesture | null = null;
    let doc: Document | null = null;
    let raf = 0;
    let progress = 0;
    let direction: PageDirection = 1;
    let settling = false;
    let ready = false;
    let disposed = false;
    let anchor = 0.5;
    let deltaY = 0;
    let dirty = false;
    let lastDragFrame: number | null = null;
    const quality = qualityRef.current;
    const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

    function paint(value: number) {
      const p = Math.min(1, Math.max(0, value));
      const width = page!.clientWidth;
      const height = page!.clientHeight;
      progress = p;
      if (p === 0 || !width || !height || reducedMotion()) {
        layer.style.display = 'none';
        return;
      }
      layer.style.display = 'block';
      const neighbor = neighbors[String(direction) as '-1' | '1'];
      reveal.style.backgroundColor = neighbor.color;
      reveal.style.backgroundImage = neighbor.poster ? 'url("' + neighbor.poster + '")' : 'none';
      reveal.style.backgroundSize = window.innerWidth >= 800 ? '100% auto' : 'contain';
      const geometry = curlGeometry(width, height, p, direction, anchor, deltaY, quality.level);
      reveal.style.clipPath = p === 1 ? 'none' : geometry.revealClip;
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
      const { x1, x2, y1, y2, shadowX2, shadowY2 } = geometry.gradient;
      function setGradient(gradient: SVGLinearGradientElement, fromX: number, fromY: number, toX: number, toY: number) {
        gradient.setAttribute('x1', String(fromX));
        gradient.setAttribute('y1', String(fromY));
        gradient.setAttribute('x2', String(toX));
        gradient.setAttribute('y2', String(toY));
      }
      setGradient(foldGradient, x1, y1, x2, y2);
      setGradient(shadowGradient, x2, y2, shadowX2, shadowY2);
      fold.setAttribute('d', geometry.foldPath);
      shadow.setAttribute('d', geometry.shadowPath);
      fold.style.filter = quality.level === 'high' ? 'drop-shadow(0 0 5px rgb(0 0 0 / 22%))' : 'none';
      shadow.style.opacity = quality.level === 'high' ? '1' : quality.level === 'medium' ? '0.65' : '0';
      // 완료 시 접힌 면은 숨기고 다음 포스터만 남긴다.
      svg.style.visibility = p === 1 ? 'hidden' : 'visible';
    }

    // 드래그 중에만 프레임을 관찰하고 좌표가 바뀐 프레임만 그린다.
    function dragTick(time: number) {
      raf = 0;
      if (!gesture?.direction || settling || disposed) return;
      if (dirty) {
        if (lastDragFrame !== null) recordCurlFrame(quality, time - lastDragFrame);
        lastDragFrame = time;
        dirty = false;
        paint(progress);
      } else {
        lastDragFrame = null;
      }
      raf = window.requestAnimationFrame(dragTick);
    }

    function reset() {
      window.cancelAnimationFrame(raf);
      raf = 0;
      gesture = null;
      settling = false;
      dirty = false;
      lastDragFrame = null;
      anchor = 0.5;
      deltaY = 0;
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
        if (commit) {
          if (id !== currentId && !reducedMotion()) {
            playPageTurnHaptic(doc?.defaultView?.navigator, window.navigator);
          }
          onSelect(id);
        } else reset();
      };
      if (reducedMotion() || start === end) {
        finish();
        return;
      }
      const duration = Math.max(130, Math.min(360, Math.abs(end - start) * 360));
      let began: number | null = null;
      let lastFrame: number | null = null;
      const tick = (time: number) => {
        if (lastFrame !== null) recordCurlFrame(quality, time - lastFrame);
        lastFrame = time;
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
      anchor = Math.min(1, Math.max(0, touch.clientY / Math.max(1, page!.clientHeight)));
      deltaY = 0;
      lastDragFrame = null;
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
      deltaY = dy;
      // RAF 실행 전 손을 떼도 최종 거리로 판단한다.
      progress = swipeProgress(dx, page!.clientWidth, direction);
      dirty = true;
      if (!raf && !reducedMotion()) raf = window.requestAnimationFrame(dragTick);
    }

    function touchEnd(event: TouchEvent) {
      if (!gesture || settling) return;
      const touch = Array.from(event.changedTouches).find(item => item.identifier === gesture?.identifier);
      if (!touch) return;
      if (gesture.direction === null) { gesture = null; return; }
      const value = swipeProgress(touch.clientX - gesture.x, page!.clientWidth, direction);
      deltaY = touch.clientY - gesture.y;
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
      anchor = 0.5;
      deltaY = 0;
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
