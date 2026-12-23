import { loadCustomFont } from '@/shared/fonts/fontLoader';

import { drawPosterSlice, matchesGalleryPoster } from './paperScene';
import {
  CENTER_X,
  CENTER_Y,
  HEIGHT,
  WIDTH,
  coverAround,
  createCanvasPainter,
  createInscription,
  createRandom,
  drawPoster,
  drawPublicPhoto,
  fitImage,
  getPublicPhoto,
  mix,
  smooth,
  softFocus,
  type OpeningSceneFactory,
  type SceneBounds,
} from './scene';

export const DREAM_BLUR_DURATION = 4.25;

const COVER = { x: 0, y: 0, width: WIDTH, height: HEIGHT };
const GALLERY_PHOTO = { x: 41, y: 215, width: 706, height: 943 };
const GALLERY_POSTER = '/templates/thumbnails/wedding_03.webp';

export function loadDreamBlurFont() {
  return loadCustomFont('Allura', '400');
}

function createLenses(artwork: NonNullable<ReturnType<typeof getPublicPhoto>>) {
  return [34, 68, 136].flatMap(detail => softFocus(artwork, detail) ?? []);
}

function samplePosterStrip(
  context: CanvasRenderingContext2D,
  poster: HTMLImageElement,
  region: SceneBounds
) {
  if (!matchesGalleryPoster(poster, GALLERY_POSTER)) return;
  const start = 1006;
  const height = 1195 - start;
  drawPosterSlice(
    context,
    poster,
    { x: 0, y: start, width: WIDTH, height },
    {
      x: region.x - (GALLERY_PHOTO.x * region.width) / GALLERY_PHOTO.width,
      y:
        region.y +
        ((start - GALLERY_PHOTO.y) * region.height) / GALLERY_PHOTO.height,
      width: (WIDTH * region.width) / GALLERY_PHOTO.width,
      height: (height * region.height) / GALLERY_PHOTO.height,
    },
    COVER
  );
}

export const createDreamBlurScene: OpeningSceneFactory = (context, options) => {
  const { fade, grad, keep, rect, texture } = createCanvasPainter(
    context,
    createRandom()
  );
  const color = options.color || '#fff7eb';
  const title = options.posterOccasion?.trim();
  const customText =
    options.message?.trim() || (title !== 'Wedding Day' ? title : undefined);
  const inscription = createInscription(context, {
    text: customText,
    width: 576,
    size: 62,
    color,
    preferredLines: 4,
    maxHeight: 210,
    weight: 500,
    wrapWords: true,
  });
  let lensSource: HTMLImageElement | null = null;
  let lenses: HTMLCanvasElement[] = [];

  function drawTitle(focus: number, rasterScale: number) {
    keep(() => {
      context.translate(CENTER_X, 453 - 22 * focus);
      context.rotate(-0.091);
      context.shadowColor = 'rgba(59, 36, 21, .28)';
      context.shadowBlur = 11 * rasterScale;
      context.shadowOffsetY = 3 * rasterScale;
      if (customText) {
        inscription.draw(0, 0);
        return;
      }

      context.fillStyle = color;
      context.font = '134px Allura, "Segoe Script", cursive';
      context.textAlign = 'right';
      context.textBaseline = 'alphabetic';
      context.fillText('We’re getting', 252, -8, 558);
      context.fillText('married', 260, 91, 348);
    });
  }

  return ({ time, bounds, rasterScale, poster, photo }) => {
    const crop = options.posterPhotoCrop;
    const artwork = getPublicPhoto(poster, photo, crop, options.photoCrop);
    const image = artwork?.image ?? null;
    if (lensSource !== image) {
      lensSource = image;
      lenses = artwork ? createLenses(artwork) : [];
    }

    const cover = poster
      ? fitImage(poster.naturalWidth, poster.naturalHeight, COVER)
      : COVER;
    const destination =
      crop && artwork
        ? {
            x: cover.x + crop.x * cover.width,
            y: cover.y + crop.y * cover.height,
            width: crop.width * cover.width,
            height: crop.height * cover.height,
          }
        : artwork && !options.galleryPreview
          ? fitImage(artwork.width, artwork.height, GALLERY_PHOTO)
          : GALLERY_PHOTO;
    const focus = smooth(time, 0.13, 2.82);
    // On the saved Sunlight Garden layout, the title is already flattened
    // into the bottom of the public photo slot. Keep it below the opening shot
    // until the script fades and the camera returns to the cover framing.
    const printedTitle =
      image !== null &&
      image === poster &&
      crop &&
      Math.abs(crop.x * WIDTH - GALLERY_PHOTO.x) < 2 &&
      Math.abs(crop.y * HEIGHT - GALLERY_PHOTO.y) < 2 &&
      Math.abs(crop.width * WIDTH - GALLERY_PHOTO.width) < 2 &&
      Math.abs(crop.height * HEIGHT - GALLERY_PHOTO.height) < 2;
    const reframe = smooth(time, printedTitle ? 2.56 : 2.1, 4.06);
    const safeHeight = printedTitle
      ? bounds.height / 0.86 + 40
      : Math.max(HEIGHT, bounds.height);
    const startWidth =
      Math.max(
        (destination.width * 1244) / GALLERY_PHOTO.width,
        (safeHeight * destination.width) / destination.height + 20,
        WIDTH * 1.25,
        bounds.width * 1.1
      ) +
      43 * (1 - focus);
    const width = mix(startWidth, destination.width, reframe);
    const height = (width * destination.height) / destination.width;
    const x = mix(392 - width * 0.53, destination.x, reframe);
    let y = mix(
      printedTitle ? bounds.y : CENTER_Y - height / 2,
      destination.y,
      reframe
    );
    if (crop && artwork) {
      // Keep the cover's top edge out of sight until it reaches its place.
      const above = (destination.y - cover.y) * (width / destination.width);
      y = Math.min(y, mix(bounds.y, cover.y, reframe) + above);
    }
    const region = { x, y, width, height };

    rect('#fff', bounds.x, bounds.y, bounds.width, bounds.height);
    // The rest of the cover lies around the photo while the camera pulls back.
    if (poster && crop && artwork)
      fade(smooth(time, 2.1, 2.5), () =>
        drawPoster(context, poster, coverAround(region, crop, cover))
      );
    if (artwork) {
      const phase = focus * lenses.length;
      const index = Math.floor(phase);
      const drawLayer = (layer: number) => {
        if (lenses[layer])
          context.drawImage(lenses[layer], x, y, width, height);
        else drawPublicPhoto(context, artwork, x, y, width, height);
      };
      drawLayer(index);
      fade(phase - index, () => drawLayer(index + 1));
    } else {
      rect(
        grad(
          x,
          y,
          x + width * 0.7,
          y + height,
          '#777b69',
          '#a3a38c',
          '#d7c7a5'
        ),
        x,
        y,
        width,
        height
      );
    }

    fade(1 - smooth(time, 0.6, 2.7), () => {
      const light = context.createRadialGradient(
        6 - 115 * focus,
        4,
        0,
        -90,
        -40,
        1060
      );
      light.addColorStop(0, '#fff5cfdd');
      light.addColorStop(0.35, '#fadd9966');
      light.addColorStop(1, '#ffe8c500');
      rect(light, bounds.x, bounds.y, bounds.width, bounds.height);
      fade(0.36, () =>
        texture(bounds.x, bounds.y, bounds.width, bounds.height)
      );
    });

    const titleOpacity =
      smooth(time, 0.05, 0.95) * (1 - smooth(time, 1.85, 2.75));
    fade(titleOpacity, () => drawTitle(focus, rasterScale));

    if (poster) {
      if (options.galleryPreview && photo) {
        fade(smooth(time, 3.23, 4.11), () =>
          samplePosterStrip(context, poster, region)
        );
      }
      fade(smooth(time, 3.83, DREAM_BLUR_DURATION), () =>
        drawPoster(context, poster, COVER)
      );
    }
  };
};
