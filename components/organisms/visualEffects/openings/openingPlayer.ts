import {
  INTERACTIVE_OPENING_ACTIONS,
  type AdvancedOpening,
} from '@/shared/utils/invitationOpenings';
import type { OpeningCustomization } from '@/shared/utils/openingCustomization';

import {
  CENTER_X,
  CENTER_Y,
  HEIGHT,
  WIDTH,
  clamp,
  inverseEase,
  smooth,
  type OpeningScene,
  type OpeningSceneFactory,
  type SceneBounds,
  type SceneOptions,
} from './scene';

export type OpeningMode = 'idle' | 'playing' | 'paused' | 'done';
export type OpeningOptions = SceneOptions & {
  kind: AdvancedOpening;
  speed?: number;
  posterUrl?: string;
  photoUrl?: string;
  photoUrls?: readonly string[];
  customization?: OpeningCustomization;
};

type DragMotion = {
  duration: number;
  displacement: (time: number) => number;
  scale: number;
};

type SceneDefinition = {
  createScene: OpeningSceneFactory;
  duration: number;
  prepare?: () => Promise<void>;
  dragMotion?: DragMotion;
};

const loadScenes = {
  ribbon: async () => {
    const scene = await import('./ribbonScene');
    return {
      createScene: scene.createRibbonScene,
      duration: scene.RIBBON_DURATION,
      dragMotion: {
        duration: scene.RIBBON_DRAG_DURATION,
        displacement: scene.ribbonDisplacement,
        scale: 1,
      },
    };
  },
  gift: async () => {
    const scene = await import('./giftScene');
    return {
      createScene: scene.createGiftScene,
      duration: scene.GIFT_DURATION,
      dragMotion: {
        duration: scene.GIFT_DRAG_DURATION,
        displacement: scene.giftDisplacement,
        scale: scene.GIFT_BOX_SCALE,
      },
    };
  },
  polaroid: () =>
    import('./polaroidScene').then(
      ({ createPolaroidScene, POLAROID_DURATION }) => ({
        createScene: createPolaroidScene,
        duration: POLAROID_DURATION,
      })
    ),
  handwriting: () =>
    import('./handwritingScene').then(
      ({ createHandwritingScene, HANDWRITING_DURATION }) => ({
        createScene: createHandwritingScene,
        duration: HANDWRITING_DURATION,
      })
    ),
  dreamBlur: () =>
    import('./dreamBlurScene').then(
      ({ createDreamBlurScene, DREAM_BLUR_DURATION, loadDreamBlurFont }) => ({
        createScene: createDreamBlurScene,
        duration: DREAM_BLUR_DURATION,
        prepare: loadDreamBlurFont,
      })
    ),
  birthdayPost: () =>
    import('./birthdayPostScene').then(
      ({ createBirthdayPostScene, BIRTHDAY_POST_DURATION }) => ({
        createScene: createBirthdayPostScene,
        duration: BIRTHDAY_POST_DURATION,
      })
    ),
  typewriter: () =>
    import('./typographyScenes').then(
      module => module.typographyScenes.typewriter
    ),
  editorial: () =>
    import('./typographyScenes').then(
      module => module.typographyScenes.editorial
    ),
  goldenLettering: () =>
    import('./typographyScenes').then(
      module => module.typographyScenes.goldenLettering
    ),
  verticalLetter: () =>
    import('./typographyScenes').then(
      module => module.typographyScenes.verticalLetter
    ),
  waxSeal: () =>
    import('./invitationScenes').then(
      module => module.invitationScenes.waxSeal
    ),
  curtain: () =>
    import('./invitationScenes').then(
      module => module.invitationScenes.curtain
    ),
  weddingDoor: () =>
    import('./invitationScenes').then(
      module => module.invitationScenes.weddingDoor
    ),
  storybook: () =>
    import('./invitationScenes').then(
      module => module.invitationScenes.storybook
    ),
  filmProjector: () =>
    import('./cinemaScenes').then(module => module.cinemaScenes.filmProjector),
  cinematic: () =>
    import('./cinemaScenes').then(module => module.cinemaScenes.cinematic),
  memoryCollage: () =>
    import('./cinemaScenes').then(module => module.cinemaScenes.memoryCollage),
  floatingBalloons: () =>
    import('./celebrationScenes').then(
      module => module.celebrationScenes.floatingBalloons
    ),
  crayonDiary: () =>
    import('./celebrationScenes').then(
      module => module.celebrationScenes.crayonDiary
    ),
  birthdayCandle: () =>
    import('./celebrationScenes').then(
      module => module.celebrationScenes.birthdayCandle
    ),
  starryStory: () =>
    import('./celebrationScenes').then(
      module => module.celebrationScenes.starryStory
    ),
} satisfies Record<AdvancedOpening, () => Promise<SceneDefinition>>;

const ARTWORK_WAIT_MS = 1000;
const SCENE_WAIT_MS = 5000;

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
  {
    kind,
    speed,
    posterUrl,
    photoUrl,
    photoUrls,
    customization,
    ...options
  }: OpeningOptions,
  onModeChange: (mode: OpeningMode) => void,
  onComplete: () => void
) {
  const isGift = kind === 'gift';
  const isKnot = kind === 'ribbon' || isGift;
  const auto = customization?.trigger
    ? customization.trigger === 'auto'
    : !INTERACTIVE_OPENING_ACTIONS[kind];
  const speedMultiplier =
    typeof speed === 'number' && Number.isFinite(speed)
      ? clamp(speed, 0.5, 2)
      : 1;
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const context = canvas.getContext('2d');
  const supported = !!context && typeof Path2D !== 'undefined';

  let mode: OpeningMode = 'idle';
  let scene: OpeningScene | null = null;
  let duration = 0;
  let multiplier = speedMultiplier;
  let dragMotion: DragMotion | undefined;
  let disposed = false;
  let sceneLoading = supported;
  let playRequested = false;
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
  const photos: Array<HTMLImageElement | undefined> = [];
  let artworkRequested = false;
  let pendingArtwork = 0;
  let artworkBudgetExpired = false;
  let artworkTimer: number | undefined;
  let sceneTimer: number | undefined;
  let cancelPoster: (() => void) | undefined;
  let cancelPhoto: (() => void) | undefined;
  const cancelExtraPhotos: Array<() => void> = [];
  let suspendedByVisibility = false;

  function setMode(next: OpeningMode) {
    if (mode === next) return;
    mode = next;
    onModeChange(next);
  }

  function requestPaint() {
    if (
      frame === null &&
      !disposed &&
      mode !== 'done' &&
      !suspendedByVisibility
    )
      frame = requestAnimationFrame(tick);
  }

  function cancelPaint() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }

  function render() {
    if (!sceneScale || !scene) return;
    try {
      scene({
        time,
        sidePull,
        bounds,
        rasterScale: physicalScale,
        poster,
        photo,
        photos: photos.filter((image): image is HTMLImageElement =>
          Boolean(image)
        ),
      });
    } catch {
      finish();
      return;
    }
    const handoff = isKnot ? 0.53 : 0.24;
    const progress =
      customization?.transition === 'cut'
        ? 0
        : smooth(time, duration - handoff, duration);
    canvas.style.opacity = String(1 - progress);
    if (customization?.transition === 'zoom')
      canvas.style.scale = String(1 + progress * 0.04);
  }

  function updateTime(now: number) {
    time = startTime + Math.max(0, now - startedAt) * 0.001 * multiplier;
    sidePull = startPull * (1 - smooth(time, startTime, startTime + 0.4));
  }

  function tick(now: number) {
    frame = null;
    if (disposed || mode === 'done' || suspendedByVisibility) return;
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
    window.clearTimeout(artworkTimer);
    window.clearTimeout(sceneTimer);
    cancelPoster?.();
    cancelPhoto?.();
    cancelExtraPhotos.forEach(cancel => cancel());
    drag = null;
    canvas.style.opacity = '0';
    setMode('done');
    onComplete();
  }

  function play() {
    if (disposed || mode === 'done') return;
    if (sceneLoading && !media?.matches) {
      playRequested = true;
      return;
    }
    if (media?.matches || !scene) {
      finish();
      return;
    }
    window.clearTimeout(artworkTimer);
    drag = null;
    startedAt = performance.now();
    startTime = time;
    startPull = sidePull;
    lastPaint = -Infinity;
    setMode('playing');
    if (document.hidden) {
      suspendedByVisibility = true;
      cancelPaint();
      return;
    }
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
      cancelPaint();
      render();
      return;
    }
    play();
  }

  function onVisibilityChange() {
    const now = performance.now();
    if (document.hidden && mode === 'playing' && !suspendedByVisibility) {
      updateTime(now);
      suspendedByVisibility = true;
      cancelPaint();
    } else if (!document.hidden && suspendedByVisibility) {
      suspendedByVisibility = false;
      if (mode === 'playing') {
        startedAt = now;
        startTime = time;
        startPull = sidePull;
        requestPaint();
      }
    }
  }

  function measure() {
    if (disposed || mode === 'done' || !context || !scene) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const visible = stage.getBoundingClientRect();
    sceneScale = Math.min(width / WIDTH, height / (isKnot ? 1360 : HEIGHT));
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

    if (isKnot) {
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
    }
    render();
  }

  function beginDrag({ pointerId, clientX, clientY }: PointerLocation) {
    if (!dragMotion || !sceneScale || media?.matches || mode !== 'idle' || drag)
      return false;
    const visible = stage.getBoundingClientRect();
    const boxScale = dragMotion.scale;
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
    if (!dragMotion || mode !== 'idle' || drag?.id !== pointerId) return;
    const dx = (clientX - drag.x) / drag.scaleX;
    const dy = (clientY - drag.y) / drag.scaleY;
    const pull = isGift ? dy : dy + 0.33 * dx;
    if (!drag.moved && pull < 6) return;
    drag.moved = true;
    if (isGift) sidePull = clamp(dx, -88, 88) * smooth(pull, 0, 40);
    time = inverseEase(pull, dragMotion.duration, dragMotion.displacement);
    requestPaint();
  }

  function endDrag(pointerId: number, canceled = false) {
    if (!dragMotion || drag?.id !== pointerId) return;
    const moved = drag.moved;
    drag = null;
    suppressStageClick = moved;
    if (
      !canceled &&
      moved &&
      (isGift ? dragMotion.displacement(time) >= 8 : time > 0.21)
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
    if (auto || mode !== 'idle') finish();
    else if (drag) endDrag(drag.id, true);
  }

  function maybeAutoplay() {
    if (
      auto &&
      !sceneLoading &&
      mode === 'idle' &&
      (!pendingArtwork || artworkBudgetExpired || media?.matches || !scene)
    ) {
      play();
    }
  }

  function artworkSettled() {
    if (disposed || mode === 'done') return;
    pendingArtwork -= 1;
    requestPaint();
    maybeAutoplay();
  }

  function loadImage(url: string, receive: (image: HTMLImageElement) => void) {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      receive(image);
      artworkSettled();
    };
    image.onerror = artworkSettled;
    image.src = url;
    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }

  function loadArtwork() {
    if (!supported || media?.matches || mode === 'done' || artworkRequested)
      return;
    artworkRequested = true;
    const usePhotos = customization?.photoSource !== 'none';
    const usePosterUrl = usePhotos ? posterUrl : undefined;
    const usePhotoUrl =
      usePhotos && photoUrl && (isGift || !isKnot) ? photoUrl : undefined;
    const extraUrls =
      usePhotos && kind === 'memoryCollage'
        ? (photoUrls ?? []).slice(0, 3)
        : [];
    pendingArtwork +=
      Number(!!usePosterUrl) + Number(!!usePhotoUrl) + extraUrls.length;
    if (usePosterUrl) {
      cancelPoster = loadImage(usePosterUrl, image => {
        poster = image;
      });
    }
    if (usePhotoUrl) {
      cancelPhoto = loadImage(usePhotoUrl, image => {
        photo = image;
      });
    }
    extraUrls.forEach((url, index) => {
      cancelExtraPhotos.push(
        loadImage(url, image => {
          photos[index] = image;
        })
      );
    });
  }

  function initializeScene({
    createScene,
    duration: sceneDuration,
    prepare,
    dragMotion: motion,
  }: SceneDefinition) {
    if (disposed || mode === 'done' || !context) return;
    window.clearTimeout(sceneTimer);
    duration = sceneDuration;
    if (customization?.duration) {
      multiplier = (sceneDuration / customization.duration) * speedMultiplier;
    }
    dragMotion = motion;
    const create = () =>
      createScene(context, {
        ...options,
        subtitle: customization?.subtitle,
        textStyle: customization?.textStyle,
        backgroundColor: customization?.backgroundColor,
        texture: customization?.texture,
        sealText: customization?.sealText,
        filmCountdown: customization?.filmCountdown,
        photoCrop:
          customization?.photoSource === 'gallery'
            ? customization.photoCrop
            : undefined,
      });
    scene = create();
    if (prepare) {
      pendingArtwork += 1;
      void prepare().then(artworkSettled, artworkSettled);
    }
    const fontFamily = customization?.textStyle?.fontFamily;
    if (fontFamily && !media?.matches) {
      pendingArtwork += 1;
      void import('@/shared/fonts/fontLoader')
        .then(({ loadCustomFont }) => loadCustomFont(fontFamily, '400'))
        .then(() => {
          if (!disposed && mode === 'idle') scene = create();
        })
        .then(artworkSettled, artworkSettled);
    }
    sceneLoading = false;
    measure();
    if (playRequested) play();
    else maybeAutoplay();
  }

  canvas.style.opacity = '1';
  onModeChange(mode);
  const observer =
    typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
  observer?.observe(stage);
  window.addEventListener('resize', measure);
  document.addEventListener('visibilitychange', onVisibilityChange);
  media?.addEventListener?.('change', onMotionPreferenceChange);
  loadArtwork();
  if (sceneLoading && (!auto || !media?.matches)) {
    sceneTimer = window.setTimeout(finish, SCENE_WAIT_MS);
    if (auto) {
      artworkTimer = window.setTimeout(() => {
        artworkBudgetExpired = true;
        maybeAutoplay();
      }, ARTWORK_WAIT_MS);
    }
    void loadScenes[kind]()
      .then(initializeScene)
      .catch(() => {
        if (!disposed) finish();
      });
  } else if (auto) {
    artworkTimer = window.setTimeout(finish, 0);
  }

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
      window.clearTimeout(artworkTimer);
      window.clearTimeout(sceneTimer);
      drag = null;
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      media?.removeEventListener?.('change', onMotionPreferenceChange);
      cancelPoster?.();
      cancelPhoto?.();
      cancelExtraPhotos.forEach(cancel => cancel());
    },
  };
}
