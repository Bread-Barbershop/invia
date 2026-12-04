import {
  GIFT_BOX_SCALE,
  GIFT_DRAG_DURATION,
  GIFT_DURATION,
  createGiftScene,
  giftDisplacement,
} from './giftScene';
import {
  RIBBON_DRAG_DURATION,
  RIBBON_DURATION,
  createRibbonScene,
  ribbonDisplacement,
} from './ribbonScene';
import {
  CENTER_X,
  CENTER_Y,
  WIDTH,
  clamp,
  inverseEase,
  smooth,
  type SceneBounds,
  type SceneOptions,
} from './scene';

export type KnotKind = 'ribbon' | 'gift';
export type OpeningMode = 'idle' | 'playing' | 'paused' | 'done';
export type OpeningOptions = SceneOptions & {
  kind: KnotKind;
  speed?: number;
  posterUrl?: string;
  photoUrl?: string;
};

type PointerLocation = { pointerId: number; clientX: number; clientY: number };
type Drag = {
  id: number;
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  moved: boolean;
};

export function mountOpeningPlayer(
  stage: HTMLButtonElement,
  canvas: HTMLCanvasElement,
  { kind, speed, posterUrl, photoUrl, ...options }: OpeningOptions,
  onModeChange: (mode: OpeningMode) => void,
  onComplete: () => void
) {
  const isGift = kind === 'gift';
  const duration = isGift ? GIFT_DURATION : RIBBON_DURATION;
  const dragDuration = isGift ? GIFT_DRAG_DURATION : RIBBON_DRAG_DURATION;
  const displacement = isGift ? giftDisplacement : ribbonDisplacement;
  const multiplier =
    typeof speed === 'number' && Number.isFinite(speed)
      ? clamp(speed, 0.5, 2)
      : 1;
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const context = canvas.getContext('2d');
  const scene =
    context && typeof Path2D !== 'undefined'
      ? (isGift ? createGiftScene : createRibbonScene)(context, options)
      : null;

  let mode: OpeningMode = 'idle';
  let disposed = false;
  let frame: number | null = null;
  let time = 0;
  let sidePull = 0;
  let startedAt = 0;
  let startTime = 0;
  let startPull = 0;
  let lastPaint = -Infinity;
  let sceneScale = 0;
  let physicalScale = 1;
  let layoutWidth = 0;
  let layoutHeight = 0;
  let bounds: SceneBounds = { x: 0, y: 0, width: WIDTH, height: 0 };
  let drag: Drag | null = null;
  let suppressStageClick = false;
  let poster: HTMLImageElement | null = null;
  let photo: HTMLImageElement | null = null;
  let artworkRequested = false;
  let cancelPoster: (() => void) | undefined;
  let cancelPhoto: (() => void) | undefined;

  function setMode(next: OpeningMode) {
    if (mode === next) return;
    mode = next;
    onModeChange(next);
  }

  function requestPaint() {
    if (frame === null && !disposed && mode !== 'done')
      frame = requestAnimationFrame(tick);
  }

  function cancelPaint() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }

  function render() {
    if (!sceneScale || !scene) return;
    scene({
      time,
      sidePull,
      bounds,
      rasterScale: physicalScale,
      poster,
      photo,
    });
    canvas.style.opacity = String(1 - smooth(time, duration - 0.53, duration));
  }

  function updateTime(now: number) {
    time = startTime + Math.max(0, now - startedAt) * 0.001 * multiplier;
    sidePull = startPull * (1 - smooth(time, startTime, startTime + 0.4));
  }

  function tick(now: number) {
    frame = null;
    if (disposed || mode === 'done') return;
    if (mode === 'playing') {
      updateTime(now);
      if (time >= duration || media?.matches) {
        finish();
        return;
      }
      // The clock stays continuous while the canvas renders at up to 30 frames per second.
      if (now - lastPaint >= 30 && sceneScale) {
        render();
        lastPaint = now;
      }
      requestPaint();
      return;
    }
    render();
  }

  function finish() {
    if (disposed || mode === 'done') return;
    cancelPaint();
    drag = null;
    canvas.style.opacity = '0';
    setMode('done');
    onComplete();
  }

  function play() {
    if (disposed || mode === 'done') return;
    if (media?.matches || !scene) {
      finish();
      return;
    }
    drag = null;
    startedAt = performance.now();
    startTime = time;
    startPull = sidePull;
    lastPaint = -Infinity;
    setMode('playing');
    requestPaint();
  }

  function toggle() {
    if (mode === 'playing') {
      updateTime(performance.now());
      if (time >= duration) {
        finish();
        return;
      }
      setMode('paused');
      render();
      return;
    }
    play();
  }

  function measure() {
    if (disposed || mode === 'done' || !context || !scene) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const visible = stage.getBoundingClientRect();
    sceneScale = Math.min(width / WIDTH, height / 1360);
    if (!sceneScale || !visible.width || !visible.height) return;

    // Allocate for the transformed size on screen, with a pixel cap for high-DPR phones.
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      2,
      Math.sqrt(1_000_000 / (visible.width * visible.height))
    );
    const pixelWidth = Math.max(1, Math.round(visible.width * ratio));
    const pixelHeight = Math.max(1, Math.round(visible.height * ratio));
    if (
      width === layoutWidth &&
      height === layoutHeight &&
      pixelWidth === canvas.width &&
      pixelHeight === canvas.height
    )
      return;
    layoutWidth = width;
    layoutHeight = height;
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    const scaleX = canvas.width / width;
    const scaleY = canvas.height / height;
    const designScaleX = sceneScale * scaleX;
    const designScaleY = sceneScale * scaleY;
    physicalScale = Math.min(designScaleX, designScaleY);
    context.setTransform(
      designScaleX,
      0,
      0,
      designScaleY,
      canvas.width / 2 - CENTER_X * designScaleX,
      canvas.height / 2 - CENTER_Y * designScaleY
    );
    const designWidth = width / sceneScale;
    const designHeight = height / sceneScale;
    bounds = {
      x: CENTER_X - designWidth / 2,
      y: CENTER_Y - designHeight / 2,
      width: designWidth,
      height: designHeight,
    };

    const tailX = isGift ? 397 : 390;
    const tailY = isGift ? 779 : 747;
    stage.style.setProperty(
      '--tail-left',
      `${width / 2 + (tailX - CENTER_X) * sceneScale}px`
    );
    stage.style.setProperty(
      '--tail-top',
      `${height / 2 + (tailY - CENTER_Y) * sceneScale}px`
    );
    stage.style.setProperty(
      '--tail-width',
      `${(isGift ? 210 : 285) * sceneScale}px`
    );
    stage.style.setProperty(
      '--tail-height',
      `${(isGift ? 390 : 405) * sceneScale}px`
    );
    render();
  }

  function beginDrag({ pointerId, clientX, clientY }: PointerLocation) {
    if (!scene || !sceneScale || media?.matches || mode !== 'idle' || drag)
      return false;
    const visible = stage.getBoundingClientRect();
    const boxScale = isGift ? GIFT_BOX_SCALE : 1;
    const scaleX = (sceneScale * boxScale * visible.width) / stage.clientWidth;
    const scaleY =
      (sceneScale * boxScale * visible.height) / stage.clientHeight;
    if (!scaleX || !scaleY) return false;
    drag = {
      id: pointerId,
      x: clientX,
      y: clientY,
      scaleX,
      scaleY,
      moved: false,
    };
    suppressStageClick = false;
    return true;
  }

  function moveDrag({ pointerId, clientX, clientY }: PointerLocation) {
    if (mode !== 'idle' || drag?.id !== pointerId) return;
    const dx = (clientX - drag.x) / drag.scaleX;
    const dy = (clientY - drag.y) / drag.scaleY;
    const pull = isGift ? dy : dy + 0.33 * dx;
    if (!drag.moved && pull < 6) return;
    drag.moved = true;
    if (isGift) sidePull = clamp(dx, -88, 88) * smooth(pull, 0, 40);
    time = inverseEase(pull, dragDuration, displacement);
    requestPaint();
  }

  function endDrag(pointerId: number, canceled = false) {
    if (drag?.id !== pointerId) return;
    const moved = drag.moved;
    drag = null;
    suppressStageClick = moved;
    if (
      !canceled &&
      moved &&
      (isGift ? displacement(time) >= 8 : time > 0.21)
    ) {
      play();
    } else {
      time = sidePull = 0;
      requestPaint();
    }
  }

  function stageClick(keyboard: boolean) {
    if (keyboard || !suppressStageClick) toggle();
    suppressStageClick = false;
  }

  function onMotionPreferenceChange() {
    if (!media?.matches) {
      loadArtwork();
      return;
    }
    if (mode !== 'idle') finish();
    else if (drag) endDrag(drag.id, true);
  }

  function loadImage(
    url: string | undefined,
    receive: (image: HTMLImageElement) => void
  ) {
    if (!url || !scene) return undefined;
    const image = new Image();
    image.onload = () => {
      if (disposed || mode === 'done') return;
      receive(image);
      requestPaint();
    };
    image.src = url;
    return () => {
      image.onload = null;
    };
  }

  function loadArtwork() {
    if (media?.matches || mode === 'done' || artworkRequested) return;
    artworkRequested = true;
    cancelPoster = loadImage(posterUrl, image => {
      poster = image;
    });
    if (isGift)
      cancelPhoto = loadImage(photoUrl, image => {
        photo = image;
      });
  }

  canvas.style.opacity = '1';
  onModeChange(mode);
  measure();
  const observer =
    typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
  observer?.observe(stage);
  window.addEventListener('resize', measure);
  media?.addEventListener?.('change', onMotionPreferenceChange);
  loadArtwork();

  return {
    toggle,
    finish,
    stageClick,
    beginDrag,
    moveDrag,
    endDrag,
    resetStageClick() {
      suppressStageClick = false;
    },
    dispose() {
      disposed = true;
      cancelPaint();
      drag = null;
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      media?.removeEventListener?.('change', onMotionPreferenceChange);
      cancelPoster?.();
      cancelPhoto?.();
    },
  };
}
