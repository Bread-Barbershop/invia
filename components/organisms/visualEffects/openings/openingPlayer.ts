import type { AdvancedOpening } from '@/shared/utils/invitationOpenings';
import type { OpeningCustomization } from '@/shared/utils/openingCustomization';

import { openingPosterBounds } from './openingPosterBounds';
import {
  CENTER_X,
  CENTER_Y,
  HEIGHT,
  WIDTH,
  clamp,
  fitImage,
  mix,
  smooth,
  type OpeningScene,
  type OpeningSceneFactory,
  type SceneBounds,
  type SceneOptions,
} from './scene';

export type OpeningOptions = SceneOptions & {
  kind: AdvancedOpening;
  speed?: number;
  posterUrl?: string;
  photoUrl?: string;
  photoUrls?: readonly string[];
  customization?: OpeningCustomization;
};

type SceneDefinition = {
  createScene: OpeningSceneFactory;
  duration: number;
  prepare?: () => Promise<void>;
};

const loadScenes = {
  ribbon: () =>
    import('./ribbonScene').then(({ createRibbonScene, RIBBON_DURATION }) => ({
      createScene: createRibbonScene,
      duration: RIBBON_DURATION,
    })),
  gift: () =>
    import('./giftScene').then(({ createGiftScene, GIFT_DURATION }) => ({
      createScene: createGiftScene,
      duration: GIFT_DURATION,
    })),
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

export function mountOpeningPlayer(
  stage: HTMLElement,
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
  onReady: () => void,
  onComplete: () => void,
  content?: HTMLElement | null
) {
  const isGift = kind === 'gift';
  const isKnot = kind === 'ribbon' || isGift;
  const speedMultiplier =
    typeof speed === 'number' && Number.isFinite(speed)
      ? clamp(speed, 0.5, 2)
      : 1;
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const context = canvas.getContext('2d');
  const supported = !!context && typeof Path2D !== 'undefined';

  let mode: 'loading' | 'playing' | 'done' = 'loading';
  let scene: OpeningScene | null = null;
  let duration = 0;
  let multiplier = speedMultiplier;
  let disposed = false;
  let frame: number | null = null;
  let resumedAt: number | null = null;
  let elapsed = 0;
  let lastPaint = -Infinity;
  let sceneScale = 0;
  let physicalScale = 1;
  let layoutWidth = 0;
  let layoutHeight = 0;
  let bounds: SceneBounds = { x: 0, y: 0, width: WIDTH, height: 0 };
  let poster: HTMLImageElement | null = null;
  let alignPoster: boolean | undefined;
  let photo: HTMLImageElement | null = null;
  const photos: Array<HTMLImageElement | undefined> = [];
  let pendingArtwork = 0;
  let artworkBudgetExpired = false;
  let artworkTimer: number | undefined;
  let sceneTimer: number | undefined;
  const cancelImages: Array<() => void> = [];

  function requestPaint() {
    if (frame === null && !disposed && mode === 'playing' && resumedAt !== null)
      frame = requestAnimationFrame(tick);
  }

  function cancelPaint() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }

  function alignWithCover(time: number, handoff: number) {
    const start = duration - handoff - 0.65;
    if (
      time < start ||
      customization?.transition === 'cut' ||
      alignPoster === false
    )
      return null;
    const target = poster && openingPosterBounds(stage, content);
    // If the real cover isn't ready, keep the normal fade for this playback.
    // Starting a move halfway through the handoff would make the cover jump.
    alignPoster = Boolean(target);
    if (!target || !poster) return null;

    const source = fitImage(
      poster.naturalWidth,
      poster.naturalHeight,
      isKnot
        ? { x: 0, y: 0, width: layoutWidth, height: layoutHeight }
        : {
            x: (layoutWidth - WIDTH * sceneScale) / 2,
            y: (layoutHeight - HEIGHT * sceneScale) / 2,
            width: WIDTH * sceneScale,
            height: HEIGHT * sceneScale,
          }
    );
    const progress = smooth(time, start, duration - handoff);
    const zoom =
      customization?.transition === 'zoom'
        ? 1 + 0.04 * Math.sin(Math.PI * progress)
        : 1;
    const sx = mix(1, target.width / source.width, progress) * zoom;
    const sy = mix(1, target.height / source.height, progress) * zoom;
    const cx = source.x + source.width / 2;
    const cy = source.y + source.height / 2;
    const dx = mix(cx, target.x + target.width / 2, progress) - cx * sx;
    const dy = mix(cy, target.y + target.height / 2, progress) - cy * sy;
    return { progress, sx, sy, dx, dy };
  }

  /**
   * Point the drawing at the live cover. The camera moves inside the canvas:
   * moving the element itself uncovered the page behind its edges and stretched
   * already rasterized pixels.
   */
  function aim({ sx, sy, dx, dy } = { sx: 1, sy: 1, dx: 0, dy: 0 }) {
    const originX = layoutWidth / 2 - CENTER_X * sceneScale;
    const originY = layoutHeight / 2 - CENTER_Y * sceneScale;
    const pixelX = canvas.width / layoutWidth;
    const pixelY = canvas.height / layoutHeight;
    context?.setTransform(
      sceneScale * sx * pixelX,
      0,
      0,
      sceneScale * sy * pixelY,
      (dx + originX * sx) * pixelX,
      (dy + originY * sy) * pixelY
    );
    bounds = {
      x: (-dx / sx - originX) / sceneScale,
      y: (-dy / sy - originY) / sceneScale,
      width: layoutWidth / sx / sceneScale,
      height: layoutHeight / sy / sceneScale,
    };
    return Math.min(sx, sy);
  }

  function render(time: number) {
    if (!sceneScale || !scene) return false;
    const handoff = isKnot ? 0.53 : 0.24;
    try {
      const alignment = alignWithCover(time, handoff);
      const zoom = aim(alignment ?? undefined);
      scene({
        // Land on the scene's final printed image before revealing the live one.
        time: Math.min(duration, time + handoff * (alignment?.progress ?? 0)),
        sidePull: 0,
        bounds,
        cover: isKnot
          ? {
              x: CENTER_X - layoutWidth / sceneScale / 2,
              y: CENTER_Y - layoutHeight / sceneScale / 2,
              width: layoutWidth / sceneScale,
              height: layoutHeight / sceneScale,
            }
          : undefined,
        rasterScale: physicalScale * zoom,
        poster,
        photo,
        photos: photos.filter((image): image is HTMLImageElement =>
          Boolean(image)
        ),
      });
      const progress =
        customization?.transition === 'cut'
          ? 0
          : smooth(time, duration - handoff, duration);
      canvas.style.opacity = String(1 - progress);
      if (alignment === null && customization?.transition === 'zoom')
        canvas.style.scale = String(1 + progress * 0.04);
    } catch {
      finish();
      return false;
    }
    return true;
  }

  function elapsedAt(now: number) {
    return resumedAt === null
      ? elapsed
      : elapsed + Math.max(0, now - resumedAt) * 0.001 * multiplier;
  }

  function tick(now: number) {
    frame = null;
    if (disposed || mode !== 'playing' || resumedAt === null) return;
    const time = elapsedAt(now);
    if (time >= duration || media?.matches) {
      finish();
      return;
    }
    // The clock stays continuous while the canvas renders at up to 30 frames per second.
    if (now - lastPaint >= 30 && sceneScale) {
      render(time);
      lastPaint = now;
    }
    requestPaint();
  }

  function stop() {
    cancelPaint();
    window.clearTimeout(artworkTimer);
    window.clearTimeout(sceneTimer);
    cancelImages.splice(0).forEach(cancel => cancel());
  }

  function finish() {
    if (disposed || mode === 'done') return;
    mode = 'done';
    stop();
    canvas.style.opacity = '0';
    onComplete();
  }

  function maybeAutoplay() {
    if (
      disposed ||
      mode !== 'loading' ||
      !scene ||
      !sceneScale ||
      (pendingArtwork > 0 && !artworkBudgetExpired)
    ) {
      return;
    }
    if (media?.matches) {
      finish();
      return;
    }
    if (!render(0)) return;
    mode = 'playing';
    window.clearTimeout(artworkTimer);
    window.clearTimeout(sceneTimer);
    onReady();
    if (!document.hidden) {
      resumedAt = performance.now();
      lastPaint = resumedAt;
      requestPaint();
    }
  }

  function onVisibilityChange() {
    if (mode !== 'playing') return;
    const now = performance.now();
    if (document.hidden) {
      elapsed = elapsedAt(now);
      resumedAt = null;
      cancelPaint();
    } else if (resumedAt === null) {
      resumedAt = now;
      requestPaint();
    }
  }

  function measure() {
    if (disposed || mode === 'done' || !context || !scene) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const visible = stage.getBoundingClientRect();
    if (!width || !height || !visible.width || !visible.height) {
      sceneScale = 0;
      return;
    }
    sceneScale = Math.min(width / WIDTH, height / (isKnot ? 1360 : HEIGHT));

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
    aim();

    if (mode === 'playing') render(elapsedAt(performance.now()));
    else maybeAutoplay();
  }

  function onMotionPreferenceChange() {
    if (media?.matches) finish();
  }

  function artworkSettled() {
    if (disposed || mode === 'done') return;
    pendingArtwork -= 1;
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
    cancelImages.push(() => {
      image.onload = null;
      image.onerror = null;
    });
  }

  function loadArtwork() {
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
      loadImage(usePosterUrl, image => {
        poster = image;
      });
    }
    if (usePhotoUrl) {
      loadImage(usePhotoUrl, image => {
        photo = image;
      });
    }
    extraUrls.forEach((url, index) => {
      loadImage(url, image => {
        photos[index] = image;
      });
    });
  }

  function initializeScene({
    createScene,
    duration: sceneDuration,
    prepare,
  }: SceneDefinition) {
    if (disposed || mode === 'done' || !context) return;
    duration = sceneDuration;
    if (customization?.duration) {
      multiplier = (sceneDuration / customization.duration) * speedMultiplier;
    }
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
    if (fontFamily) {
      pendingArtwork += 1;
      void import('@/shared/fonts/fontLoader')
        .then(({ loadCustomFont }) => loadCustomFont(fontFamily, '400'))
        .then(() => {
          if (!disposed && mode === 'loading') scene = create();
        })
        .then(artworkSettled, artworkSettled);
    }
    measure();
  }

  canvas.style.opacity = '1';
  canvas.style.scale = '';
  const observer =
    typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
  observer?.observe(stage);
  window.addEventListener('resize', measure);
  document.addEventListener('visibilitychange', onVisibilityChange);
  media?.addEventListener?.('change', onMotionPreferenceChange);
  if (supported && !media?.matches) {
    sceneTimer = window.setTimeout(finish, SCENE_WAIT_MS);
    artworkTimer = window.setTimeout(() => {
      artworkBudgetExpired = true;
      maybeAutoplay();
    }, ARTWORK_WAIT_MS);
    loadArtwork();
    void loadScenes[kind]().then(initializeScene).catch(finish);
  } else {
    sceneTimer = window.setTimeout(finish, 0);
  }

  return {
    dispose() {
      disposed = true;
      stop();
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      media?.removeEventListener?.('change', onMotionPreferenceChange);
    },
  };
}
