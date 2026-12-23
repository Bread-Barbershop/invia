import { drawPosterSlice, matchesGalleryPoster } from './paperScene';
import {
  HEIGHT,
  WIDTH,
  clamp,
  createCanvasPainter,
  createInscription,
  createRandom,
  drawPoster,
  drawPublicPhoto,
  fitImage,
  getPublicPhoto,
  makeCanvas,
  mix,
  smooth,
  softFocus,
  type OpeningSceneFactory,
  type SceneBounds,
} from './scene';

export const HANDWRITING_DURATION = 3.95;

const WIDTH_REF = 563;
const HEIGHT_REF = 1218;
const CENTER = WIDTH_REF / 2;
const COVER = { x: 0, y: 0, width: WIDTH_REF, height: HEIGHT_REF };
const SKY = { x: 30, y: 156, width: 503, height: 894 };
const GALLERY_POSTER = '/templates/thumbnails/wedding_02_kor.webp';

const WEDDING_DAY_STROKES = [
  'M92 106 C72 95 95 82 115 87 M108 82 C114 89 82 134 93 137 C100 141 125 114 129 100 C130 89 126 79 128 98 C130 128 152 133 157 111 C162 89 150 74 139 83',
  'M167 111 C184 105 187 90 178 95 C168 100 157 123 171 119 C180 118 187 106 194 99',
  'M212 91 C204 83 182 112 191 114 C200 116 239 64 230 62 C219 59 201 125 214 119 L217 117',
  'M240 86 C232 78 211 108 220 109 C228 111 268 59 259 57 C248 54 230 120 243 114 L247 111',
  'M252 97 L259 83 C253 103 254 114 272 91 M261 75 L263 71',
  'M271 94 L274 82 L270 102 C279 85 294 66 288 84 C282 105 292 101 304 84',
  'M324 72 C316 63 292 94 304 95 C313 96 324 75 325 75 C318 101 312 128 302 123 C294 116 324 98 335 77',
  'M360 68 C337 66 364 34 394 36 C431 38 406 87 377 83 C368 82 359 68 362 72 C364 86 366 101 371 79 C376 60 381 45 389 45',
  'M440 53 C432 43 411 71 419 75 C426 76 438 54 439 56 C432 77 440 80 455 56',
  'M461 49 C453 54 449 69 456 69 C463 69 473 50 476 44 C468 75 460 103 452 98 C445 91 479 66 485 52',
];

const PETALS = [
  [463.587, -88.452, 4.382, 7.427],
  [21.934, 15.257, 4.536, 5.919],
  [507.783, -136.295, 2.296, 6.759],
  [76.672, -199.733, 4.802, 7.296],
  [516.868, 13.15, 2.786, 6.93],
  [86.957, 769.75, 2.703, 8.582],
  [551.63, -210.484, 4.454, 7.839],
  [50.451, -185.844, 3.253, 9.462],
  [525.115, 151.253, 2.337, 5.369],
  [6.338, -270.946, 5.355, 4.449],
  [522.526, -18.862, 0.943, 7.62],
  [5.453, 70.396, 4.247, 8.148],
  [451.86, -0.785, 1.041, 5.666],
];

function createPen(color: string) {
  const ink = makeCanvas(850, 238);
  const pen = ink.getContext('2d');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  if (!pen || typeof path.getTotalLength !== 'function') return null;

  const segments: {
    at: number;
    from: DOMPoint;
    to: DOMPoint;
    slope: number;
  }[] = [];
  let total = 0;
  WEDDING_DAY_STROKES.forEach((letter, index) => {
    letter.split(/(?=M)/).forEach(stroke => {
      path.setAttribute('d', stroke);
      const length = path.getTotalLength();
      let from = path.getPointAtLength(0);
      total += index === 7 ? 27 : 8;
      for (let offset = 0; offset < length; ) {
        const next = Math.min(offset + 1.35, length);
        const to = path.getPointAtLength(next);
        const slope = (to.y - from.y) / (next - offset);
        total += (next - offset) * (0.8 + 0.28 * Math.abs(slope));
        segments.push({ at: total, from, to, slope });
        offset = next;
        from = to;
      }
    });
  });

  pen.setTransform(2, 0, 0, 2, -144, -58);
  pen.strokeStyle = color;
  pen.lineCap = 'round';
  let painted = 0;
  return (target: CanvasRenderingContext2D, progress: number) => {
    const distance = progress * total;
    if (painted && distance < segments[painted - 1].at) {
      pen.clearRect(72, 29, 425, 119);
      painted = 0;
    }
    for (
      ;
      painted < segments.length && segments[painted].at <= distance;
      painted += 1
    ) {
      const { from, to, slope } = segments[painted];
      pen.lineWidth = 1.8 + 2.9 * Math.max(slope, 0);
      pen.beginPath();
      pen.moveTo(from.x, from.y);
      pen.lineTo(to.x, to.y);
      pen.stroke();
    }
    if (painted) target.drawImage(ink, 72, 29, 425, 119);
  };
}

function reconstructGallerySky(poster: HTMLImageElement) {
  const sky = makeCanvas(SKY.width, SKY.height);
  const context = sky.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  drawPosterSlice(
    context,
    poster,
    SKY,
    { x: 0, y: 0, width: SKY.width, height: SKY.height },
    COVER
  );

  // The gallery thumbnail includes two printed bands over the sky. Use the
  // adjacent pixels from this sample photograph during the animated writing.
  const pixels = context.getImageData(0, 0, SKY.width, SKY.height);
  const source = pixels.data.slice();
  const horizontal = Array.from({ length: 483 }, (_, index) => {
    const x = index + 40;
    return smooth(x, 40, 71) * (1 - smooth(x, 498, 523));
  });
  for (const [top, bottom] of [
    [229, 362],
    [484, 618],
  ]) {
    for (let y = top; y < bottom; y += 1) {
      const depth = smooth(y, top + 18, bottom - 18);
      const fade =
        smooth(y, top, top + 14) * (1 - smooth(y, bottom - 13, bottom));
      const upper = top - Math.floor((y - top) * 0.5);
      const lower = bottom + Math.floor((bottom - y) * 0.52);
      for (let x = 40; x < 523; x += 1) {
        const opacity = fade * horizontal[x - 40];
        const column = (x - SKY.x) * 4;
        const at = (y - SKY.y) * SKY.width * 4 + column;
        const above = (upper - SKY.y) * SKY.width * 4 + column;
        const below = (lower - SKY.y) * SKY.width * 4 + column;
        for (let channel = 0; channel < 3; channel += 1) {
          pixels.data[at + channel] = mix(
            source[at + channel],
            mix(source[above + channel], source[below + channel], depth),
            opacity
          );
        }
      }
    }
  }
  context.putImageData(pixels, 0, 0);
  return sky;
}

export const createHandwritingScene: OpeningSceneFactory = (
  context,
  options
) => {
  const painter = createCanvasPainter(context, createRandom());
  const { fade, grad, keep, rect, texture } = painter;
  const color = options.color || '#fff';
  const customText = options.message?.trim() || options.posterOccasion?.trim();
  const isFixedTitle = !customText || customText === 'Wedding Day';
  const writing = isFixedTitle ? createPen(color) : null;
  const inscription = createInscription(context, {
    text: writing ? undefined : (customText ?? 'Wedding Day'),
    width: 416,
    size: 34,
    weight: 500,
    color,
    preferredLines: 5,
    maxHeight: 204,
    wrapWords: true,
  });
  const petal = new Path2D(
    'M-1 0 Q-.75 -.73 .4 -.76 Q1.06 -.78 .87 -.28 L.69 -.03 Q1.19 .25 .67 .48 Q-.46 .84 -1 0'
  );
  const petalColor = grad(-1, 0, 1, 0.17, '#ebc5c4', '#fff7f3');
  let samplePoster: HTMLImageElement | null = null;
  let gallerySky: HTMLCanvasElement | null = null;
  let backdropImage: HTMLImageElement | null = null;
  let backdrop: HTMLCanvasElement | null = null;

  function drawInscription(progress: number) {
    if (writing) {
      writing(context, progress * 0.76 + smooth(progress, 0, 1) * 0.24);
      return;
    }
    inscription.draw(CENTER, 86, progress);
  }

  return ({ time, bounds, poster, photo }) => {
    if (samplePoster !== poster) {
      samplePoster = poster;
      gallerySky = null;
      if (
        options.galleryPreview &&
        poster &&
        matchesGalleryPoster(poster, GALLERY_POSTER)
      ) {
        try {
          gallerySky = reconstructGallerySky(poster);
        } catch (error) {
          if (
            !(error instanceof DOMException && error.name === 'SecurityError')
          )
            throw error;
        }
      }
    }

    const crop = options.posterPhotoCrop;
    const artwork = getPublicPhoto(poster, photo, crop, options.photoCrop);
    const artworkImage = artwork?.image ?? null;
    const flattened =
      artworkImage !== null && artworkImage === poster && !gallerySky;
    if (backdropImage !== artworkImage) {
      backdropImage = artworkImage;
      backdrop = null;
      if (flattened && artwork) backdrop = softFocus(artwork, 16);
    }

    const cover = poster
      ? fitImage(poster.naturalWidth, poster.naturalHeight, COVER)
      : COVER;
    const region: SceneBounds =
      gallerySky || !crop || !artwork
        ? SKY
        : {
            x: cover.x + crop.x * cover.width,
            y: cover.y + crop.y * cover.height,
            width: crop.width * cover.width,
            height: crop.height * cover.height,
          };
    const move = smooth(time, 2.44, 3.67);
    const opacity = smooth(time, 3.64, 3.94);
    const scale = mix(
      Math.max(1.374, WIDTH_REF / region.width, HEIGHT_REF / region.height),
      1,
      move
    );
    const focusX = region.x + region.width / 2;
    const focusY = region.y + region.height / 2;
    const drawRegion = (image: CanvasImageSource) =>
      context.drawImage(image, region.x, region.y, region.width, region.height);

    rect('#fff', bounds.x, bounds.y, bounds.width, bounds.height);
    keep(() => {
      context.scale(WIDTH / WIDTH_REF, HEIGHT / HEIGHT_REF);
      const follow = () => {
        context.translate(
          mix(CENTER, focusX, move),
          mix(HEIGHT_REF / 2, focusY, move)
        );
        context.scale(scale, scale);
        context.translate(-focusX, -focusY);
      };
      const wash = ({ x, y, width, height }: SceneBounds) => {
        rect(
          grad(
            x,
            y,
            x + width * 0.8,
            y + height,
            '#426985',
            '#83a1b3',
            '#d8d7d3'
          ),
          x,
          y,
          width,
          height
        );
        const blurredPhoto = backdrop;
        if (blurredPhoto)
          fade(0.48, () =>
            context.drawImage(blurredPhoto, x, y, width, height)
          );
        fade(0.2, () => texture(x, y, width, height));
      };

      keep(() => {
        follow();
        // The rest of the cover lies around the photo as the camera pulls back.
        if (poster && crop && artwork && !gallerySky)
          fade(flattened ? 1 : smooth(time, 2.44, 2.9), () =>
            drawPoster(context, poster, COVER)
          );
        if (gallerySky) drawRegion(gallerySky);
        else if (artwork && !flattened) {
          drawPublicPhoto(
            context,
            artwork,
            region.x,
            region.y,
            region.width,
            region.height
          );
        } else if (!flattened) wash(region);
      });
      // A photo cut from the cover starts out of focus across the whole stage,
      // then clears while the cover comes into view.
      if (flattened)
        fade(1 - smooth(time, 2.7, 3.6), () =>
          wash({
            x: (bounds.x * WIDTH_REF) / WIDTH,
            y: (bounds.y * HEIGHT_REF) / HEIGHT,
            width: (bounds.width * WIDTH_REF) / WIDTH,
            height: (bounds.height * HEIGHT_REF) / HEIGHT,
          })
        );
      keep(() => {
        follow();

        fade(flattened ? 1 - smooth(time, 2.62, 3.1) : 1 - opacity, () => {
          context.translate(
            focusX,
            mix(
              focusY - region.height * 0.124,
              region.y + region.height * 0.157,
              move
            )
          );
          const size = Math.min(
            mix(1.374 * 0.83, 1, move) / scale,
            region.width / 430
          );
          context.scale(size, size);
          context.translate(-CENTER, -86);
          drawInscription(clamp((time - 0.12) / 2.2));
        });

        if (gallerySky && poster) {
          fade(smooth(time, 3.09, 3.82), () => {
            const band = { x: SKY.x, y: 484, width: SKY.width, height: 134 };
            drawPosterSlice(context, poster, band, band, COVER);
          });
        }
      });

      if (poster) fade(opacity, () => drawPoster(context, poster, COVER));

      fade(0.78 * (1 - smooth(time, 2.74, 3.54)), () => {
        for (const [x, y, angle, radius] of PETALS) {
          keep(() => {
            context.translate(
              x + Math.sin(time * 1.3 + angle) * 28 + 7 * time,
              y + time * (75 + radius * 7) - 13 * Math.sin(time + angle)
            );
            context.rotate(0.93 * time + angle + Math.sin(angle + time) * 0.6);
            context.scale(
              radius,
              radius * (0.26 + 0.61 * Math.abs(Math.cos(time + angle)))
            );
            context.fillStyle = petalColor;
            context.fill(petal);
          });
        }
      });
    });
  };
};
