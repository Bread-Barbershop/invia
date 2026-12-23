import type {
  OpeningTextStyle,
  OpeningCustomization,
} from '@/shared/utils/openingCustomization';

export const WIDTH = 750;
export const HEIGHT = 1624;
export const CENTER_X = WIDTH / 2;
export const CENTER_Y = HEIGHT / 2;

type RGB = readonly [number, number, number];
export type SceneBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export type SceneFrame = {
  time: number;
  sidePull: number;
  rasterScale: number;
  /** Everything visible on the stage, including beyond the cover's edges. */
  bounds: SceneBounds;
  /** Where a scene that fills the stage prints the cover. */
  cover?: SceneBounds;
  poster: HTMLImageElement | null;
  photo: HTMLImageElement | null;
  photos?: readonly HTMLImageElement[];
};
export type SceneOptions = {
  color?: string;
  message?: string;
  subtitle?: string;
  textStyle?: OpeningTextStyle;
  backgroundColor?: string;
  texture?: OpeningCustomization['texture'];
  sealText?: string;
  filmCountdown?: boolean;
  photoCrop?: SceneBounds;
  posterNames?: readonly string[];
  posterTitle?: string;
  posterDate?: string;
  posterOccasion?: string;
  posterEventType?: string;
  posterPhotoCrop?: SceneBounds;
  stampCrop?: SceneBounds;
  galleryPreview?: boolean;
};
export type OpeningScene = (frame: SceneFrame) => void;
export type OpeningSceneFactory = (
  context: CanvasRenderingContext2D,
  options: SceneOptions
) => OpeningScene;

type PublicPhoto = SceneBounds & { image: HTMLImageElement };

export function mix(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

export function mixBounds(
  start: SceneBounds,
  end: SceneBounds,
  progress: number
): SceneBounds {
  return {
    x: mix(start.x, end.x, progress),
    y: mix(start.y, end.y, progress),
    width: mix(start.width, end.width, progress),
    height: mix(start.height, end.height, progress),
  };
}

/** Where the whole cover lies when the photo printed on it fills `photo`. */
export function coverAround(
  photo: SceneBounds,
  crop: SceneBounds,
  cover: SceneBounds
): SceneBounds {
  const width = photo.width / crop.width;
  const height = (width * cover.height) / cover.width;
  return {
    x: photo.x - crop.x * width,
    y: photo.y + photo.height / 2 - (crop.y + crop.height / 2) * height,
    width,
    height,
  };
}

export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function smooth(time: number, start: number, end: number) {
  const progress = clamp((time - start) / (end - start));
  return progress ** 3 * (10 - 15 * progress + 6 * progress ** 2);
}

export function inverseEase(
  distance: number,
  duration: number,
  displacement: (time: number) => number
) {
  let low = 0;
  let high = duration;
  for (let step = 0; step < 14; step += 1) {
    const time = (low + high) / 2;
    if (displacement(time) < distance) low = time;
    else high = time;
  }
  return low;
}

export function createRandom() {
  let seed = 337;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function makeGrain(random: () => number) {
  const size = 249;
  const grain = makeCanvas(size, size);
  const context = grain.getContext('2d');
  if (!context) return null;

  const pixels = context.createImageData(size, size);
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i] =
      pixels.data[i + 1] =
      pixels.data[i + 2] =
        random() < 0.5 ? 0 : 255;
    pixels.data[i + 3] = random() * 22;
  }
  context.putImageData(pixels, 0, 0);
  for (let i = 0; i < 240; i += 1) {
    const x = random() * size;
    const y = random() * size;
    context.strokeStyle = i % 2 ? '#ffffff29' : '#88543912';
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + random() * 12 - 6, y + random() * 9 - 4);
    context.stroke();
  }
  return grain;
}

export function parseHex(color?: string): RGB | null {
  const match = color?.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (!match) return null;
  const hex =
    match.length === 3
      ? [...match].map(digit => digit + digit).join('')
      : match;
  const number = Number.parseInt(hex, 16);
  return [number >> 16, (number >> 8) & 255, number & 255];
}

// Remap the reference shade around the dyed midtone, keeping the direction of the highlights.
export function dyeShade(
  shade: RGB,
  originalDye: RGB,
  customDye: RGB | null
): RGB {
  if (!customDye) return shade;
  const channel = (index: number) => {
    const pivot = originalDye[index];
    const value = shade[index];
    const target = customDye[index];
    return Math.round(
      value <= pivot
        ? (value / pivot) * target
        : mix(target, 255, (value - pivot) / (255 - pivot))
    );
  };
  return [channel(0), channel(1), channel(2)];
}

export function fitImage(
  imageWidth: number,
  imageHeight: number,
  bounds: SceneBounds
) {
  const scale = Math.min(
    bounds.width / imageWidth,
    bounds.height / imageHeight
  );
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return {
    x: bounds.x + (bounds.width - width) / 2,
    y: bounds.y + (bounds.height - height) / 2,
    width,
    height,
  };
}

export function getPublicPhoto(
  poster: HTMLImageElement | null,
  photo: HTMLImageElement | null,
  crop?: SceneBounds,
  galleryCrop?: SceneBounds
): PublicPhoto | null {
  const hasPhoto = photo?.naturalWidth && photo.naturalHeight;
  const image = hasPhoto ? photo : poster;
  const region = hasPhoto
    ? (galleryCrop ?? { x: 0, y: 0, width: 1, height: 1 })
    : crop;
  if (!image?.naturalWidth || !image.naturalHeight || !region) return null;
  const { x, y, width, height } = region;
  if (
    ![x, y, width, height].every(Number.isFinite) ||
    x < 0 ||
    y < 0 ||
    width <= 0 ||
    height <= 0 ||
    x + width > 1 ||
    y + height > 1
  ) {
    return null;
  }
  return {
    image,
    x: x * image.naturalWidth,
    y: y * image.naturalHeight,
    width: width * image.naturalWidth,
    height: height * image.naturalHeight,
  };
}

export function drawPublicPhoto(
  context: CanvasRenderingContext2D,
  artwork: PublicPhoto,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const scale = Math.max(width / artwork.width, height / artwork.height);
  const sourceWidth = Math.min(artwork.width, width / scale);
  const sourceHeight = Math.min(artwork.height, height / scale);
  context.drawImage(
    artwork.image,
    artwork.x + (artwork.width - sourceWidth) / 2,
    artwork.y + (artwork.height - sourceHeight) / 2,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height
  );
}

/**
 * An out-of-focus copy of a photo. It shrinks the photo and then doubles it
 * back up step by step, because one big enlargement shows a blocky grid.
 */
export function softFocus(artwork: PublicPhoto, detail: number, size = 320) {
  const ratio = artwork.width / artwork.height;
  let lens: HTMLCanvasElement | null = null;
  for (let edge = detail; ; edge *= 2) {
    const width = Math.max(1, Math.round(edge * Math.min(ratio, 1)));
    const height = Math.max(1, Math.round(edge * Math.min(1 / ratio, 1)));
    const next = makeCanvas(width, height);
    const paint = next.getContext('2d');
    if (!paint) return lens;
    paint.imageSmoothingQuality = 'high';
    if (lens) paint.drawImage(lens, 0, 0, width, height);
    else drawPublicPhoto(paint, artwork, 0, 0, width, height);
    lens = next;
    if (edge >= size) return lens;
  }
}

export function drawPoster(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement | null,
  bounds: SceneBounds,
  photoCrop?: SceneBounds
) {
  if (!image?.naturalWidth || !image.naturalHeight) return;
  const sourceWidth = image.naturalWidth;
  const sourceHeight = image.naturalHeight;
  if (photoCrop) {
    const left = clamp(photoCrop.x) * sourceWidth;
    const top = clamp(photoCrop.y) * sourceHeight;
    const right = clamp(photoCrop.x + photoCrop.width) * sourceWidth;
    const bottom = clamp(photoCrop.y + photoCrop.height) * sourceHeight;
    const cropWidth = right - left;
    const cropHeight = bottom - top;
    if (cropWidth > 0 && cropHeight > 0) {
      const { x, y, width, height } = fitImage(cropWidth, cropHeight, bounds);
      context.drawImage(
        image,
        left,
        top,
        cropWidth,
        cropHeight,
        x,
        y,
        width,
        height
      );
      return;
    }
  }
  const { x, y, width, height } = fitImage(sourceWidth, sourceHeight, bounds);
  context.drawImage(image, x, y, width, height);
}

export function createCanvasPainter(
  context: CanvasRenderingContext2D,
  random: () => number
) {
  const grain = makeGrain(random);
  const pattern = grain && context.createPattern(grain, 'repeat');

  function keep(draw: () => void) {
    context.save();
    draw();
    context.restore();
  }

  function fade(opacity: number, draw: () => void) {
    if (opacity <= 0.00001) return;
    keep(() => {
      context.globalAlpha *= opacity;
      draw();
    });
  }

  function rect(
    color: string | CanvasGradient | CanvasPattern,
    x = 0,
    y = 0,
    w = WIDTH,
    h = HEIGHT
  ) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }

  function grad(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    ...colors: string[]
  ) {
    const gradient = context.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((color, index) =>
      gradient.addColorStop(index / (colors.length - 1), color)
    );
    return gradient;
  }

  function border(
    color: string,
    width: number,
    x: number,
    y: number,
    w: number,
    h: number
  ) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.strokeRect(x, y, w, h);
  }

  // Canvas shadows are measured in device pixels, independently of the current transform.
  let shadowScale = 1;
  function shadow(
    blur: number,
    dx: number,
    dy: number,
    opacity: number,
    draw: () => void
  ) {
    keep(() => {
      context.shadowBlur = blur * shadowScale;
      context.shadowOffsetX = dx * shadowScale;
      context.shadowOffsetY = dy * shadowScale;
      context.shadowColor = `rgba(59, 36, 21, ${opacity})`;
      draw();
    });
  }

  function texture(x = 0, y = 0, w = WIDTH, h = HEIGHT) {
    if (pattern) rect(pattern, x, y, w, h);
  }

  function table(bounds: SceneBounds, scale: number) {
    shadowScale = scale;
    const { x, y, width, height } = bounds;
    rect(
      grad(0, 0, 760, 1400, '#f5f0e9', '#e1d6c7', '#d2c4b6'),
      x,
      y,
      width,
      height
    );
    texture(x, y, width, height);
  }

  function setRasterScale(scale: number) {
    shadowScale = scale;
  }

  return {
    keep,
    fade,
    rect,
    grad,
    border,
    shadow,
    texture,
    table,
    setRasterScale,
  };
}

export function createInscription(
  context: CanvasRenderingContext2D,
  {
    text,
    width,
    size,
    color,
    weight = 600,
    preferredLines = 1,
    maxHeight = Infinity,
    wrapWords = false,
  }: {
    text?: string;
    width: number;
    size: number;
    color: string;
    weight?: number;
    preferredLines?: number;
    maxHeight?: number;
    wrapWords?: boolean;
  }
) {
  const copy = text?.trim().replace(/\s+/g, ' ') ?? '';
  const characters = Array.from(copy);
  if (!characters.length) return { height: 0, draw: () => undefined };
  const words = wrapWords ? copy.split(' ') : [];

  const font = (fontSize: number) =>
    `${weight} ${fontSize}px 'Noto Serif KR', 'Batang', Georgia, serif`;

  function wrap(fontSize: number) {
    context.font = font(fontSize);
    const lines: string[] = [];
    let line = '';
    function appendCharacters(segment: string | string[]) {
      for (const character of segment) {
        if (line && context.measureText(line + character).width > width) {
          lines.push(line.trimEnd());
          line = character.trimStart();
        } else {
          line += character;
        }
      }
    }
    if (!wrapWords) appendCharacters(characters);
    for (const word of words) {
      const joined = line ? `${line} ${word}` : word;
      if (context.measureText(joined).width <= width) {
        line = joined;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      // A long word with no spaces still needs to fit a mobile invitation.
      appendCharacters(word);
    }
    if (line) lines.push(line);
    return lines;
  }

  context.save();
  let fontSize = size;
  let lines = wrap(fontSize);
  const height = () => lines.length * fontSize * 1.25;
  while (
    (lines.length > preferredLines && fontSize > 22) ||
    (height() > maxHeight && fontSize > 1)
  ) {
    fontSize = Math.max(height() > maxHeight ? 1 : 22, fontSize - 3);
    lines = wrap(fontSize);
  }
  context.restore();

  return {
    height: height(),
    draw(x: number, y: number, progress = 1) {
      context.fillStyle = color;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = font(fontSize);
      const lineHeight = fontSize * 1.25;
      lines.forEach((line, index) => {
        const visible = clamp(progress * lines.length - index);
        if (!visible) return;
        const center = y + (index - (lines.length - 1) / 2) * lineHeight;
        if (visible < 1) {
          const lineWidth =
            Math.min(width, context.measureText(line).width) + 6;
          context.save();
          context.beginPath();
          context.rect(
            x - lineWidth / 2,
            center - lineHeight / 2,
            lineWidth * visible,
            lineHeight
          );
          context.clip();
        }
        context.fillText(line, x, center, width);
        if (visible < 1) context.restore();
      });
    },
  };
}
