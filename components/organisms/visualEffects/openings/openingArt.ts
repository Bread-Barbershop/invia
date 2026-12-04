import {
  CENTER_X,
  HEIGHT,
  WIDTH,
  clamp,
  createCanvasPainter,
  createRandom,
  drawPoster,
  drawPublicPhoto,
  getPublicPhoto,
  makeCanvas,
  parseHex,
  smooth,
  type OpeningSceneFactory,
  type SceneBounds,
  type SceneFrame,
  type SceneOptions,
} from './scene';

export const COVER = { x: 0, y: 0, width: WIDTH, height: HEIGHT };
export const SERIF = '"Noto Serif KR", "Batang", Georgia, serif';
export const SANS =
  'Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
export const MONO =
  '"Courier New", "Apple SD Gothic Neo", "Malgun Gothic", monospace';

export type ArtScene = { duration: number; createScene: OpeningSceneFactory };
export type Artwork = NonNullable<ReturnType<typeof getPublicPhoto>>;
export type ArtPaint = ReturnType<typeof createOpeningArt>;

const segmenter =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('ko', { granularity: 'grapheme' })
    : undefined;

export function graphemes(text: string) {
  return segmenter
    ? Array.from(segmenter.segment(text), item => item.segment)
    : Array.from(text);
}

type SceneTypography = {
  size: number;
  width: number;
  maxLines?: number;
  maxHeight?: number;
  family?: string;
  weight?: number;
  lineHeight?: number;
  style?: SceneOptions['textStyle'];
};

export function typography(
  context: CanvasRenderingContext2D,
  text: string | undefined,
  {
    size,
    width,
    maxLines = 3,
    maxHeight = 260,
    family = SERIF,
    weight = 500,
    lineHeight = 1.22,
    style,
  }: SceneTypography
) {
  const copy = text?.trim() ?? '';
  const tracking = style?.letterSpacing ?? 0;
  const fontFamily = style?.fontFamily
    ? '"' + style.fontFamily.replace(/["\\]/g, '') + '", ' + family
    : family;

  function measure(value: string) {
    const trackingWidth = tracking
      ? Math.max(0, graphemes(value).length - 1) * tracking
      : 0;
    return context.measureText(value).width + trackingWidth;
  }

  function write(value: string, x: number, y: number, align: CanvasTextAlign) {
    if (!tracking) {
      context.fillText(value, x, y, width);
      return;
    }
    const left =
      align === 'right'
        ? x - measure(value)
        : align === 'center'
          ? x - measure(value) / 2
          : x;
    context.textAlign = 'left';
    let offset = left;
    for (const letter of graphemes(value)) {
      context.fillText(letter, offset, y);
      offset += context.measureText(letter).width + tracking;
    }
    context.textAlign = align;
  }
  function wrap() {
    const result: string[] = [];
    for (const paragraph of copy.split(/\r?\n/)) {
      let current = '';
      for (const word of paragraph.trim().split(/\s+/)) {
        const joined = current ? current + ' ' + word : word;
        if (measure(joined) <= width) {
          current = joined;
          continue;
        }
        if (current) result.push(current);
        current = '';
        for (const letter of graphemes(word)) {
          if (current && measure(current + letter) > width) {
            result.push(current);
            current = letter;
          } else {
            current += letter;
          }
        }
      }
      if (current) result.push(current);
    }
    return result;
  }

  let pixels = style?.fontSize ?? size;
  let font = '';
  let lines: string[] = [];
  const leading = style?.lineHeight ?? lineHeight;
  context.save();
  do {
    font = weight + ' ' + pixels + 'px ' + fontFamily;
    context.font = font;
    lines = wrap();
    if (
      (lines.length <= maxLines &&
        lines.length * pixels * leading <= maxHeight) ||
      pixels <= 12
    )
      break;
    pixels -= 2;
  } while (pixels > 0);
  context.restore();

  const runs = lines.map(graphemes);
  const step = pixels * leading;
  const count = runs.reduce((total, line) => total + line.length, 0);

  function setup(color: string | CanvasGradient, align: CanvasTextAlign) {
    context.font = font;
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'middle';
  }

  return {
    height: runs.length * step,
    count,
    draw(
      x: number,
      y: number,
      color: string | CanvasGradient,
      {
        align,
        time,
        start = 0,
        stagger = 0.2,
      }: {
        align?: CanvasTextAlign;
        time?: number;
        start?: number;
        stagger?: number;
      } = {}
    ) {
      const alignment = align ?? style?.align ?? 'center';
      const anchor = align
        ? x
        : alignment === 'left'
          ? x - width / 2
          : alignment === 'right'
            ? x + width / 2
            : x;
      setup(style?.color ?? color, alignment);
      lines.forEach((line, index) => {
        const baseline = y + (index - (lines.length - 1) / 2) * step;
        if (time === undefined) {
          write(line, anchor, baseline, alignment);
          return;
        }
        const begin = start + index * stagger;
        const lift = smooth(time, begin, begin + 0.88);
        if (lift <= 0) return;
        context.save();
        context.beginPath();
        if (style?.entrance === 'reveal') {
          context.rect(x - width / 2, baseline - step / 2, width * lift, step);
        } else {
          context.rect(0, baseline - step / 2, WIDTH, step);
        }
        context.clip();
        context.globalAlpha *= smooth(time, begin, begin + 0.47);
        const offset =
          style?.entrance === 'fade' || style?.entrance === 'reveal'
            ? 0
            : step * (1 - lift);
        write(line, anchor, baseline + offset, alignment);
        context.restore();
      });
    },
    type(
      x: number,
      y: number,
      color: string,
      progress: number,
      cursor: boolean
    ) {
      setup(style?.color ?? color, 'left');
      let remaining = clamp(progress) * count;
      let cursorDrawn = false;
      runs.forEach((line, index) => {
        if (remaining <= 0 && (cursorDrawn || !cursor)) return;
        const lineY = y + index * step;
        const typed = line.slice(0, Math.round(remaining)).join('');
        const typedWidth = measure(typed);
        const start =
          style?.align === 'center'
            ? x + (width - typedWidth) / 2
            : style?.align === 'right'
              ? x + width - typedWidth
              : x;
        if (typed) write(typed, start, lineY, 'left');
        if (cursor && remaining <= line.length && !cursorDrawn) {
          const end = start + typedWidth;
          context.fillRect(end + 4, lineY - pixels * 0.42, 2, pixels * 0.83);
          cursorDrawn = true;
        }
        remaining -= line.length;
      });
    },
  };
}

export function openingCopy(options: SceneOptions, fallback = '초대합니다') {
  const title =
    options.message?.trim() || options.posterOccasion?.trim() || fallback;
  const names =
    options.posterNames?.filter(Boolean).join(' · ') ||
    options.posterTitle?.trim();
  return {
    title,
    subtitle:
      options.subtitle?.trim() === title ? undefined : options.subtitle?.trim(),
    names: names === title ? undefined : names,
    date: options.posterDate?.trim(),
  };
}

export function openingInk(options: SceneOptions, fallback: string) {
  return options.color && parseHex(options.color) ? options.color : fallback;
}

export function createOpeningArt(
  context: CanvasRenderingContext2D,
  options: SceneOptions
) {
  const paint = createCanvasPainter(context, createRandom());
  const customBackdrop =
    options.backgroundColor && parseHex(options.backgroundColor)
      ? options.backgroundColor
      : undefined;
  const thread = options.texture === 'linen' ? makeCanvas(12, 12) : undefined;
  const weave = thread?.getContext('2d');
  if (weave) {
    weave.fillStyle = '#83786b22';
    weave.fillRect(2, 0, 1, 12);
    weave.fillRect(8, 0, 1, 12);
    weave.fillStyle = '#ffffff35';
    weave.fillRect(0, 4, 12, 1);
    weave.fillRect(0, 10, 12, 1);
  }
  const linen = thread && context.createPattern(thread, 'repeat');

  function background(
    frame: SceneFrame,
    colors: readonly [string, string],
    grain = 0.65
  ) {
    paint.setRasterScale(frame.rasterScale);
    const { x, y, width, height } = frame.bounds;
    paint.rect(
      customBackdrop ?? paint.grad(0, y, WIDTH, y + height, ...colors),
      x,
      y,
      width,
      height
    );
    if (linen) paint.fade(grain, () => paint.rect(linen, x, y, width, height));
    else if (options.texture !== 'none')
      paint.fade(grain, () => paint.texture(x, y, width, height));
  }

  function photo(frame: SceneFrame) {
    return getPublicPhoto(
      frame.poster,
      frame.photo,
      options.posterPhotoCrop,
      options.photoCrop
    );
  }

  function image(artwork: Artwork | null, bounds: SceneBounds) {
    if (artwork) {
      drawPublicPhoto(
        context,
        artwork,
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height
      );
    }
  }

  function reveal(frame: SceneFrame, start: number, end: number) {
    if (!frame.poster) return;
    paint.fade(smooth(frame.time, start, end), () => {
      const { x, y, width, height } = frame.bounds;
      paint.rect('#f8f5ef', x, y, width, height);
      drawPoster(context, frame.poster, COVER);
    });
  }

  function line(
    color: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    weight = 1
  ) {
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke();
  }

  function clip(bounds: SceneBounds, draw: () => void) {
    paint.keep(() => {
      context.beginPath();
      context.rect(bounds.x, bounds.y, bounds.width, bounds.height);
      context.clip();
      draw();
    });
  }

  function halo(x: number, y: number, radius: number, tint: string) {
    const light = context.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, tint);
    light.addColorStop(1, tint.slice(0, 7) + '00');
    paint.rect(light, x - radius, y - radius, radius * 2, radius * 2);
  }

  return { ...paint, background, photo, image, reveal, line, clip, halo };
}

export function openingLabels(
  context: CanvasRenderingContext2D,
  options: SceneOptions,
  width = 550
) {
  const { names, date } = openingCopy(options);
  return {
    names: typography(context, names, {
      width,
      size: 31,
      maxLines: 2,
      maxHeight: 63,
      family: SANS,
      weight: 500,
    }),
    date: typography(context, date, {
      width,
      size: 25,
      maxLines: 2,
      maxHeight: 57,
      family: SANS,
      weight: 400,
    }),
  };
}

export function diamond(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) {
  context.beginPath();
  context.moveTo(x, y - size);
  context.quadraticCurveTo(x + size * 0.18, y - size * 0.18, x + size, y);
  context.quadraticCurveTo(x + size * 0.18, y + size * 0.18, x, y + size);
  context.quadraticCurveTo(x - size * 0.18, y + size * 0.18, x - size, y);
  context.quadraticCurveTo(x - size * 0.18, y - size * 0.18, x, y - size);
  context.fillStyle = color;
  context.fill();
}

export function centered(
  width: number,
  y: number,
  height: number
): SceneBounds {
  return { x: CENTER_X - width / 2, y, width, height };
}
