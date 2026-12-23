import {
  CENTER_X,
  CENTER_Y,
  HEIGHT,
  WIDTH,
  createCanvasPainter,
  createInscription,
  createRandom,
  drawPoster,
  mix,
  smooth,
  type OpeningScene,
  type SceneOptions,
} from './scene';
import { createSilkFabric, type DrawFabric } from './silkFabric';

const { PI, abs, cos, exp, max, min, sin } = Math;
export const RIBBON_DURATION = 4.7;
export const RIBBON_DRAG_DURATION = 1.69;

export function ribbonDisplacement(time: number) {
  return 40 * smooth(time, 0, 0.61) + 425 * smooth(time, 0.32, 1.69);
}

function drawBow(fabric: DrawFabric, t: number) {
  const tug = smooth(t, 0, 0.61);
  const through = smooth(t, 0.32, 1.69);
  const free = smooth(t, 1.48, 2.38);
  const open = smooth(t, 2.09, 3.53);
  const tension = tug * (1 - free);
  const knotX = 16 * tension - 7 * free;
  const knotY = 14 * tension;

  function anchor(side: number) {
    const distance = side > 0 ? open : smooth(t, 2.23, 3.54);
    return [
      knotX + side * 440 * distance,
      knotY + sin(distance * PI) * (side < 0 ? -37 : 43),
    ];
  }

  // The right tail takes up the length lost by the left loop as it passes through the knot.
  for (const side of [-1, 1]) {
    const right = side > 0;
    const [x, y] = anchor(side);
    const fed = right ? through : free;
    const slide = smooth(t, 2.08, 2.72);
    const bend = slide * (right ? 71 : 64);
    const rootWidth = 18 + 13 * slide;
    const length =
      (right ? 323 : 277) + fed * (right ? 419 : 380) - 1.32 * bend;
    const pull = right ? tug : free * 0.5;
    const wave = side * sin(open * PI);
    fabric(
      (s, v) => {
        if (s <= 0.25) {
          const u = 1 - 4 * s;
          const spread = 1 - exp(-u * 6);
          const width = mix(rootWidth, 32, spread);
          const start = x + side * bend;
          const end = side * max(306, side * start + 0.1);
          const lengthFactor = smooth(abs(end - start), 0, 108);
          const z =
            7 * sin(v * 5 + 0.6) * (1 - slide) * (1 - spread) -
            3 * v * v +
            lengthFactor * (sin(u * 10) * 1.5 - 6 * exp((u - 1) * 90));
          return [
            mix(start, end, u),
            mix(y, side * 6, smooth(u, 0, 1) * lengthFactor) +
              width * v +
              sin(PI * u) * side * 2 * lengthFactor,
            z,
            0.96,
          ];
        }
        if (s < 0.425) {
          const angle = (((s - 0.25) / 0.175) * PI) / 2;
          const turn = sin(2 * angle);
          const twist = turn * 1.06 * slide;
          const radius = bend - rootWidth * v * cos(twist);
          const z =
            7 * sin(v * 5 + 0.6) * (1 - slide) -
            3 * v * v +
            turn * 29 * slide +
            rootWidth * v * sin(twist);
          return [
            x + side * (bend - radius * sin(angle)),
            y + bend - radius * cos(angle),
            z,
          ];
        }
        const u = (s - 0.425) / 0.575;
        const spread = 1 - exp(-u * 12);
        const width = mix(rootWidth, 33, spread);
        const diagonal = mix(right ? 163 : 194, right ? 220 : 162, pull);
        const arc = sin(u * PI) * (right ? 19 : -32) * (1 - pull);
        const sway =
          wave * 79 * sin(4 * u - 2 * open) * u -
          176 * sin(open * PI) * sin(2.9 * u) * spread;
        const axial = length * u + v * 22 * u * u;
        const roll =
          side *
          (0.34 * sin(7 * u + 0.2 + fed * 2) * (1 - 0.7 * pull) +
            0.98 * wave * sin(7 * u - 4 * open)) *
          spread;
        const xx =
          x +
          side *
            (u * diagonal * mix(1, spread, slide) +
              arc +
              50 * fed * u * u +
              sway +
              v * width * cos(roll));
        const yy =
          y + bend + axial - v * width * 0.42 * (1 - 0.54 * fed) * spread;
        const ripple =
          sin(u * (right ? 9 : 10) - fed * 3) * 14 * (1 - 0.72 * pull);
        const z =
          ripple * spread +
          v * width * sin(roll) +
          7 * sin(5 * v + 0.6 + u * 4) * exp(-u * 7) * (1 - slide) -
          3 * v * v;
        return [xx, yy, z, 0.9 + 0.1 * spread];
      },
      120,
      10 + 11 * slide
    );
  }

  for (const side of [-1, 1]) {
    const right = side > 0;
    const remaining = 1 - (right ? free : through);
    if (remaining < 0.016) continue;
    const [x, y] = anchor(side);
    const reach = (right ? 195 : 213) * remaining;
    const tilt = right
      ? -0.44 - 0.12 * tension + 0.19 * through + 0.39 * free
      : -0.24 + 0.12 * through;
    fabric(
      (u, v) => {
        const arc = sin(PI * u);
        const curl = sin(2 * PI * u);
        const radius = arc * reach;
        const spread = (1 - exp(-arc * 5.2)) * min(1, 0.13 + remaining * 1.3);
        const width = 12 + 24 * spread;
        const offset = v * width;
        const roll = (right ? 0.23 : -0.18) * sin(5.3 * u) + 0.3 * cos(3.6 * u);
        const xx = x + side * (radius - tilt * offset + 4 * spread * v * v);
        const yy =
          y +
          tilt * radius +
          curl * (right ? 27 : 34) * remaining +
          offset * cos(roll) +
          7 * arc * arc;
        const crease = 7 * sin(5 * v + 2 * arc + side) * exp(-arc * 2.7);
        const z =
          24 +
          (24 * arc - 29 * curl) * remaining +
          roll * offset +
          crease -
          2.6 * v * v;
        const occlusion =
          mix(0.51, 1, smooth(u, 0.33, 0.53)) * (0.79 + 0.21 * spread);
        return [xx, yy, z, occlusion];
      },
      76,
      19
    );
  }

  const unwrap = smooth(t, 1.93, 2.43);
  if (unwrap >= 0.999) return;
  const [x, y] = anchor(1);
  fabric(
    (u, v) => {
      const fold = mix(-1, 1, u);
      const angle = fold * 1.46;
      const halfWidth =
        29 + 4 * cos(angle) - 4 * tension - 3 * v * smooth(u, 0.2, 0.9);
      const tilt = 0.18 + 0.17 * tension - 0.21 * free;
      const across = v * halfWidth;
      const around = (35 + 6 * (1 - v * v) - 5 * tension) * sin(angle);
      const wrinkle = 3.3 * sin(6 * v + 2 * fold + 0.4) * (0.28 + 0.72 * u);
      const xx = x + mix(across + tilt * around, 18 * v, unwrap);
      const yy = y + mix(around - tilt * across, 38 + fold * 0.25, unwrap);
      const z = (25 * cos(angle) - 7 * v * v + wrinkle) * (1 - unwrap);
      return [xx, yy, z, 0.99];
    },
    46,
    6 * (1 - unwrap)
  );
}

export function createRibbonScene(
  context: CanvasRenderingContext2D,
  options: SceneOptions
): OpeningScene {
  const random = createRandom();
  const { keep, fade, rect, grad, border, shadow, texture, table } =
    createCanvasPainter(context, random);
  const prepareFabric = createSilkFabric(context, random, options.color);
  const names = options.posterTitle?.trim();
  const invitationHeading = names?.endsWith('초대합니다');
  const title = invitationHeading
    ? names
    : options.posterOccasion?.trim() || '결혼식에 초대합니다';
  const hasNames = Boolean(names && !invitationHeading && names !== title);
  const messageText = options.message?.trim();
  const color = '#663945';
  const heading = createInscription(context, {
    text: title,
    size: hasNames ? 40 : 59,
    width: 610,
    color,
    weight: 400,
    maxHeight: 92,
  });
  const couple = createInscription(context, {
    text: hasNames ? names : undefined,
    size: 77,
    width: 610,
    color,
    preferredLines: 2,
    maxHeight: 190,
  });
  const message = createInscription(context, {
    text:
      messageText !== title && messageText !== names ? messageText : undefined,
    size: 32,
    width: 584,
    color,
    weight: 400,
    preferredLines: 3,
    maxHeight: 136,
  });
  const suppliedDate = options.posterDate?.trim() ?? '';
  const dateParts = suppliedDate.match(
    /^(\d{4})\s*[-.]\s*(\d{1,2})\s*[-.]\s*(\d{1,2})\.?$/
  );
  const date = dateParts
    ? dateParts
        .slice(1)
        .map(part => Array.from(part.padStart(2, '0')).join(' '))
        .join('   .   ')
    : suppliedDate;

  return ({ time, bounds, cover = bounds, rasterScale, poster }) => {
    const reveal = smooth(time, 2.84, 4.68);
    const card = mix(0.81, 1, reveal);
    table(bounds, rasterScale);

    keep(() => {
      context.translate(CENTER_X, CENTER_Y);
      context.rotate(-0.045 * (1 - reveal));
      keep(() => {
        context.scale(card, card);
        context.translate(-CENTER_X, -CENTER_Y);
        shadow(51, 19, 37, 0.23, () => rect('#ddd0bb', 0, 5, WIDTH, HEIGHT));
        shadow(8, 2, 6, 0.24, () => rect('#fff9f2'));
        fade(1 - smooth(time, 2.15, 3.58), () => {
          border('#d8c9ba', 1.9, 35, 35, WIDTH - 70, HEIGHT - 70);
          border('#fff', 2.7, 37, 37, WIDTH - 74, HEIGHT - 74);
        });
        const inscriptionOpacity = poster
          ? 1 - smooth(time, 2.4, 2.94)
          : 1 - smooth(time, 3.8, 4.18);
        fade(inscriptionOpacity, () => {
          const y = mix(365, 310, reveal);
          const headingY = hasNames
            ? y - (couple.height + heading.height) / 2 - 18
            : y - 20;
          const messageY = hasNames
            ? y + (couple.height + message.height) / 2 + 35
            : headingY + (heading.height + message.height) / 2 + 30;
          heading.draw(CENTER_X, headingY);
          couple.draw(CENTER_X, y);
          message.draw(CENTER_X, messageY);
        });
        if (date)
          fade(1 - smooth(time, 0.36, 0.86), () => {
            context.fillStyle = color;
            context.textAlign = 'center';
            context.font = '40px Georgia, serif';
            context.fillText(date, CENTER_X, 1405, 600);
          });
        fade(smooth(time, 2.94, 4.16), () =>
          drawPoster(context, poster, {
            x: mix(38, cover.x, reveal),
            y: mix(54, cover.y, reveal),
            width: mix(WIDTH - 76, cover.width, reveal),
            height: mix(HEIGHT - 108, cover.height, reveal),
          })
        );
        fade(1 - reveal, () => {
          rect(grad(0, 0, 720, 1200, '#b59a7912', '#fff8e106', '#9e735810'));
          texture();
        });
      });
      if (time < 3.54) {
        context.translate(0, -10);
        drawBow(prepareFabric(rasterScale), time);
      }
    });
  };
}
