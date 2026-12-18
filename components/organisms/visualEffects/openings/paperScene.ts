import { isValidDateParts } from '@/shared/utils/dateValidation';

import {
  HEIGHT,
  WIDTH,
  createCanvasPainter,
  createRandom,
  type SceneBounds,
  type SceneFrame,
} from './scene';

export const PAPER_WIDTH = 563;
export const PAPER_HEIGHT = 1218;
export const PAPER_CENTER = PAPER_WIDTH / 2;
export const PAPER_BOUNDS = {
  x: 0,
  y: 0,
  width: PAPER_WIDTH,
  height: PAPER_HEIGHT,
};

const SHOWCASE_ID_BY_POSTER: Record<string, string> = {
  '/templates/thumbnails/wedding_01.webp': 'showcase-1',
  '/templates/thumbnails/wedding_02_kor.webp': 'showcase-2',
  '/templates/thumbnails/wedding_03.webp': 'showcase-3',
  '/templates/thumbnails/firstBirthday_09.webp': 'showcase-31',
};

export function createPaperScene(context: CanvasRenderingContext2D) {
  const paint = createCanvasPainter(context, createRandom());
  const sampleScale = WIDTH / PAPER_WIDTH;

  return {
    ...paint,
    frame(
      { bounds, rasterScale }: SceneFrame,
      draw: (paper: SceneBounds) => void
    ) {
      paint.keep(() => {
        context.scale(sampleScale, HEIGHT / PAPER_HEIGHT);
        paint.setRasterScale(rasterScale * sampleScale);
        draw({
          x: bounds.x / sampleScale,
          y: (bounds.y * PAPER_HEIGHT) / HEIGHT,
          width: bounds.width / sampleScale,
          height: (bounds.height * PAPER_HEIGHT) / HEIGHT,
        });
      });
    },
    fill(path: Path2D, color: string | CanvasGradient) {
      context.fillStyle = color;
      context.fill(path);
    },
  };
}

export function drawPosterSlice(
  context: CanvasRenderingContext2D,
  poster: HTMLImageElement,
  source: SceneBounds,
  destination: SceneBounds,
  design = PAPER_BOUNDS
) {
  const scaleX = poster.naturalWidth / design.width;
  const scaleY = poster.naturalHeight / design.height;
  context.drawImage(
    poster,
    source.x * scaleX,
    source.y * scaleY,
    source.width * scaleX,
    source.height * scaleY,
    destination.x,
    destination.y,
    destination.width,
    destination.height
  );
}

export function matchesGalleryPoster(poster: HTMLImageElement, path: string) {
  const url = new URL(poster.currentSrc || poster.src, window.location.href);
  if (url.origin !== window.location.origin) return false;
  if (url.pathname === path) return true;

  // Opening scenes retain their legacy asset keys while gallery posters now
  // render from the scheduled endpoint. Keep this small mapping local so the
  // opening bundle does not import the full showcase catalog.
  const showcaseId = SHOWCASE_ID_BY_POSTER[path];
  return (
    Boolean(showcaseId) && url.pathname === `/showcase/${showcaseId}/poster`
  );
}

export function paperDate(date?: string) {
  const yearFirst =
    /^\s*(\d{4})(?:\s*[./-]\s*|\s*년\s*)(\d{1,2})(?:\s*[./-]\s*|\s*월\s*)(\d{1,2})(?!\d)/.exec(
      date ?? ''
    );
  const dayFirst =
    /^\s*(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{4})(?!\d)/.exec(
      date ?? ''
    );
  const [year, month, day] = yearFirst
    ? [yearFirst[1], yearFirst[2], yearFirst[3]]
    : dayFirst
      ? [dayFirst[3], dayFirst[2], dayFirst[1]]
      : [];
  if (
    !year ||
    !month ||
    !day ||
    !isValidDateParts({
      year: Number(year),
      month: Number(month),
      day: Number(day),
    })
  )
    return null;
  return { year, month: month.padStart(2, '0'), day: day.padStart(2, '0') };
}
