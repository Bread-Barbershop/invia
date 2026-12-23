import {
  PAPER_BOUNDS,
  PAPER_CENTER,
  PAPER_HEIGHT,
  PAPER_WIDTH,
  createPaperScene,
  drawPosterSlice,
  matchesGalleryPoster,
  paperDate,
} from './paperScene';
import {
  clamp,
  createInscription,
  drawPoster,
  drawPublicPhoto,
  fitImage,
  getPublicPhoto,
  mix,
  parseHex,
  smooth,
  type OpeningSceneFactory,
} from './scene';

export const POLAROID_DURATION = 3.8;

const PHOTO_SIZE = 467;
const INITIAL_PHOTO_Y = 575;
const FILM_COLOR = '#fcfbf8';
const WET_PAPER = '#dedfd4';
const GALLERY_POSTER = '/templates/thumbnails/wedding_01.webp';
const HEART = 'M11 21 C2 11 -6 1 2 0 Q7 -1 11 9 C17 -9 33 -4 22 9 Q17 15 9 23';

const dateGlyphs: Record<string, string> = {
  '0': 'M19 1 C9 -4 -4 23 5 27 C15 31 26 1 19 1',
  '1': 'M0 9 Q8 3 14 0 Q9 11 6 27',
  '2': 'M3 8 C9 -2 24 -2 19 8 Q15 16 2 26 Q10 23 17 25',
  '3': 'M4 5 C19 -6 25 5 11 13 C26 9 19 30 5 26 Q1 25 3 22',
  '4': 'M17 0 Q9 8 2 19 Q10 17 21 16 M22 6 L13 27',
  '5': 'M24 1 L9 3 L5 13 C25 9 17 29 4 27 Q0 26 2 22',
  '6': 'M22 0 C9 7 2 18 4 24 C7 34 24 22 17 15 Q13 12 6 18',
  '7': 'M2 3 Q13 0 22 2 Q10 19 5 28 M7 15 L17 14',
  '8': 'M10 12 C2 3 23 -4 23 3 C23 9 0 17 2 24 C3 33 23 23 16 16 L10 12',
  '9': 'M20 10 C10 24 -3 11 9 3 C22 -6 28 4 15 22 L9 28',
  '.': 'M2 25 l1.5 -.7',
};

function inkPath(data: string) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  node.setAttribute('d', data);
  return { path: new Path2D(data), length: node.getTotalLength() };
}

function trace(
  context: CanvasRenderingContext2D,
  { path, length }: ReturnType<typeof inkPath>,
  progress: number
) {
  if (progress <= 0 || !length) return;
  context.setLineDash(progress >= 1 ? [] : [length * progress, length]);
  context.stroke(path);
}

export const createPolaroidScene: OpeningSceneFactory = (context, options) => {
  const { keep, fade, rect, grad, shadow, texture, frame } =
    createPaperScene(context);
  const ink =
    options.color && parseHex(options.color) ? options.color : '#393537';
  const date = paperDate(options.posterDate);
  const dateCaption =
    date && [date.day, date.month, date.year.slice(-2)].join('.');
  const handwritten: { stroke: ReturnType<typeof inkPath>; left: number }[] =
    [];
  let dateWidth = 0;
  for (const character of dateCaption ?? '') {
    handwritten.push({
      stroke: inkPath(dateGlyphs[character]),
      left: dateWidth,
    });
    dateWidth += character === '.' ? 12 : 26;
  }
  const heart = inkPath(HEART);
  const extendedMessage = Array.from(options.message ?? '').length > 24;
  const filmNote = createInscription(context, {
    text: extendedMessage ? undefined : options.message,
    width: 440,
    size: 28,
    color: ink,
    preferredLines: 2,
    maxHeight: 72,
    wrapWords: true,
  });
  const tableNote = createInscription(context, {
    text: extendedMessage ? options.message : undefined,
    width: 458,
    size: 34,
    color: ink,
    preferredLines: 5,
    maxHeight: 180,
    wrapWords: true,
  });
  const namePair =
    !options.message && options.posterNames?.length === 2
      ? options.posterNames.map(text =>
          createInscription(context, {
            text,
            width: 382,
            size: 44,
            color: ink,
            maxHeight: 96,
            wrapWords: true,
          })
        )
      : undefined;
  const keepsakeNote = createInscription(context, {
    text: namePair
      ? undefined
      : options.message ||
        options.posterNames?.[0] ||
        options.posterTitle ||
        options.posterOccasion ||
        '소중한 순간에 초대합니다',
    width: 382,
    size: 41,
    color: ink,
    preferredLines: 5,
    maxHeight: 165,
    wrapWords: true,
  });

  function dateOnFilm(time: number) {
    fade(1 - smooth(time, 2.75, 3.11), () => {
      const captionWidth = dateCaption ? dateWidth + 28 : 25;
      context.translate(-captionWidth / 2, 282);
      context.rotate(-0.036);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = ink;
      context.lineWidth = 2.4;
      const progress = clamp((time - 1.27) / 0.78) * handwritten.length;
      handwritten.forEach(({ stroke, left }, index) => {
        keep(() => {
          context.translate(left, 0);
          trace(context, stroke, clamp(progress - index));
        });
      });
      context.translate(dateCaption ? dateWidth + 8 : 0, 0);
      context.strokeStyle = '#b63430';
      context.lineWidth = 2.85;
      trace(context, heart, smooth(time, 2.05, 2.34));
    });
  }

  return current => {
    const { time, poster, photo } = current;
    const artwork = getPublicPhoto(
      poster,
      photo,
      options.posterPhotoCrop,
      options.photoCrop
    );
    const showSampleText =
      options.galleryPreview &&
      !options.message &&
      poster &&
      matchesGalleryPoster(poster, GALLERY_POSTER);
    const rise = 1 - (1 - clamp(time / 1.84)) ** 3.7;
    const zoom = smooth(time, 2.47, 3.68);
    const edge = 1 - smooth(time, 2.8, 3.52);
    const cover =
      poster &&
      fitImage(poster.naturalWidth, poster.naturalHeight, PAPER_BOUNDS);
    const crop =
      artwork?.image === poster ? options.posterPhotoCrop : undefined;
    const photoCenter =
      cover && crop
        ? {
            x: cover.x + (crop.x + crop.width / 2) * cover.width,
            y: cover.y + (crop.y + crop.height / 2) * cover.height,
          }
        : { x: PAPER_CENTER, y: 510.5 };
    const slot =
      cover && crop
        ? {
            width: crop.width * cover.width,
            height: crop.height * cover.height,
          }
        : { width: PHOTO_SIZE, height: PHOTO_SIZE };
    const endScale = Math.min(slot.width, slot.height) / PHOTO_SIZE;
    // The square print opens up to the shape of the photo on the cover.
    const photoWidth = mix(PHOTO_SIZE, slot.width / endScale, zoom);
    const photoHeight = mix(PHOTO_SIZE, slot.height / endScale, zoom);

    frame(current, ({ x, y, width, height }) => {
      rect('#fff', x, y, width, height);
      fade(1 - zoom, () => {
        rect(
          grad(0, 0, PAPER_WIDTH, PAPER_HEIGHT, '#f3f1ed', '#e2dfda'),
          x,
          y,
          width,
          height
        );
        texture(x, y, width, height);
      });
      keep(() => {
        context.translate(
          mix(PAPER_CENTER + 22 * (1 - rise), photoCenter.x, zoom),
          mix(mix(1080, INITIAL_PHOTO_Y, rise), photoCenter.y, zoom)
        );
        context.rotate(mix(mix(0.095, -0.078, rise), 0, zoom));
        const scale = mix(0.81, endScale, zoom);
        context.scale(scale, scale);
        fade(edge, () => {
          const stock = () => rect(FILM_COLOR, -259, -260, 518, 609);
          shadow(36, 9, 22, 0.21, stock);
          shadow(4, 1, 3, 0.18, stock);
          texture(-259, -260, 518, 609);
          if (artwork && filmNote.height) {
            fade(smooth(time, 0.92, 1.4), () => filmNote.draw(0, 290));
          } else if (!options.message) {
            dateOnFilm(time);
          }
        });
        const left = -PHOTO_SIZE / 2;
        rect(
          WET_PAPER,
          -photoWidth / 2,
          -photoHeight / 2,
          photoWidth,
          photoHeight
        );
        if (artwork) {
          drawPublicPhoto(
            context,
            artwork,
            -photoWidth / 2,
            -photoHeight / 2,
            photoWidth,
            photoHeight
          );
        } else {
          rect(
            grad(left, left, -left, -left, '#efebe3', '#d4cbbe'),
            left,
            left,
            PHOTO_SIZE,
            PHOTO_SIZE
          );
          fade(smooth(time, 0.64, 1.4), () => {
            if (namePair) {
              const [first, second] = namePair;
              first.draw(0, -17 - second.height / 2);
              second.draw(0, 17 + first.height / 2);
            } else {
              keepsakeNote.draw(0, 0);
            }
          });
          texture(left, left, PHOTO_SIZE, PHOTO_SIZE);
        }
        fade(1 - smooth(time, 0.29, 1.95), () => {
          rect(
            grad(-180, -210, 170, 230, '#c8c9c0', '#e2e1cd', '#babfaf'),
            left,
            left,
            PHOTO_SIZE,
            PHOTO_SIZE
          );
        });
        fade(0.21 * Math.sin(Math.PI * clamp((time - 0.6) / 1.64)), () => {
          rect('#7a5843', left, left, PHOTO_SIZE, PHOTO_SIZE);
        });
      });
      if (artwork && extendedMessage) {
        const noteOpacity =
          smooth(time, 1, 1.45) * (1 - smooth(time, 2.77, 3.12));
        fade(noteOpacity, () => tableNote.draw(PAPER_CENTER, 1008));
      }
      if (showSampleText && poster) {
        const bands = [
          { y: 192, height: 57, start: 3.12 },
          { y: 784, height: 58, start: 3.25 },
          { y: 929, height: 101, start: 3.37 },
        ];
        for (const band of bands) {
          const opacity = smooth(time, band.start, POLAROID_DURATION);
          fade(opacity, () => {
            const source = { ...PAPER_BOUNDS, ...band };
            drawPosterSlice(context, poster, source, {
              ...source,
              y: band.y + 7 * (1 - opacity),
            });
          });
        }
      }
      // The last part aligns the developed print with the public cover.
      fade(smooth(time, showSampleText ? 3.55 : 3.12, POLAROID_DURATION), () =>
        drawPoster(context, poster, PAPER_BOUNDS)
      );
    });
  };
};
