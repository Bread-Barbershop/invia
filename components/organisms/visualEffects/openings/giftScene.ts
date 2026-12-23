import {
  CENTER_X,
  clamp,
  createCanvasPainter,
  createInscription,
  createRandom,
  drawPoster,
  drawPublicPhoto,
  dyeShade,
  fitImage,
  getPublicPhoto,
  mix,
  mixBounds,
  parseHex,
  smooth,
  type OpeningScene,
  type SceneOptions,
} from './scene';

const { PI, abs, cos, sin, max, floor } = Math;
const silkDye = [142, 37, 36] as const;
const bands = ['#647c68', '#e2b45f', '#a35548', '#e8d8bc', '#41616d'];
const fibers = ['#772522', '#ac4036', '#bd5145', '#922921', '#db7c64'];
export const GIFT_DURATION = 5;
export const GIFT_DRAG_DURATION = 2.07;
export const GIFT_BOX_SCALE = 0.945;

function unwind(t: number) {
  const se = smooth(t, 0.12, 0.88);
  const nw = smooth(t, 0.6, 1.41);
  const sw = smooth(t, 1.1, 1.81);
  const ne = smooth(t, 1.47, 2.12);
  return {
    se,
    nw,
    sw,
    ne,
    draw: 14 * smooth(t, 0, 0.3) + 146 * (se + nw) + 45 * (sw + ne),
  };
}

export function giftDisplacement(t: number) {
  return unwind(t).draw;
}

export function createGiftScene(
  context: CanvasRenderingContext2D,
  options: SceneOptions
): OpeningScene {
  const random = createRandom();
  const { keep, fade, rect, grad, border, shadow, texture, table } =
    createCanvasPainter(context, random);
  const customDye = parseHex(options.color);
  const dye = (hex: string, opacity = 1) => {
    const original = parseHex(hex);
    if (!customDye || !original)
      return opacity === 1
        ? hex
        : hex +
            Math.round(opacity * 255)
              .toString(16)
              .padStart(2, '0');
    const [red, green, blue] = dyeShade(original, silkDye, customDye);
    return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
  };
  const dyedFibers = fibers.map(color => dye(color));
  const dyedCord = {
    shadow: dye('#551618'),
    base: dye('#8e2524'),
    side: dye('#b43c31'),
    highlight: dye('#d3654c'),
    twist: dye('#561513', 0.22),
    glint: dye('#fac29e', 0.32),
    tassel: dye('#83261e'),
  };
  const flecks = Array.from({ length: 17 }, (_, i) => ({
    side: i % 2 ? 1 : -1,
    a: random(),
    b: random(),
    d: random(),
    color: bands[i % bands.length],
  }));
  const threads = Array.from({ length: 49 }, (_, i) => ({
    x: i - 24,
    variance: random(),
    color: dyedFibers[floor(random() * dyedFibers.length)],
  }));
  const occasion = options.posterOccasion?.trim() || '첫돌 잔치';
  const name = options.posterTitle?.trim();
  const headline = options.message?.trim() || occasion;
  const hasName = Boolean(name && name !== occasion && name !== headline);
  const childName = createInscription(context, {
    text: hasName ? name : undefined,
    color: '#6b493f',
    size: 42,
    width: 456,
    weight: 400,
    preferredLines: 2,
    maxHeight: 105,
  });
  const celebration = createInscription(context, {
    text: headline,
    color: '#6b493f',
    size: 82,
    width: 500,
    preferredLines: 4,
    maxHeight: 156,
  });
  const inscriptionGap = (childName.height + celebration.height) / 2 + 42;
  const tasselSkirt = new Path2D(
    'M-9 90 Q-24 145 -21 219 Q1 225 21 218 L10 90 Z'
  );

  function tassel(angle: number) {
    context.rotate(angle);
    context.scale(1.12, 1);
    context.translate(0, -66);
    shadow(7, 4, 6, 0.3, () => {
      context.fillStyle = dyedCord.tassel;
      context.beginPath();
      context.ellipse(0, 78, 16, 18, 0, 0, 2 * PI);
      context.fill();
      context.fill(tasselSkirt);
    });
    const swing = 6 * sin(angle);
    for (const { x, variance, color } of threads) {
      context.strokeStyle = color;
      context.lineWidth = 1.7;
      context.beginPath();
      context.moveTo(0, 62);
      context.bezierCurveTo(x * 0.85, 66, x * 0.79, 82, x * 0.36, 97);
      context.bezierCurveTo(
        x * 0.94,
        140,
        x * 0.89 + swing,
        181,
        x * 1.04 + swing,
        219 + 7 * variance
      );
      context.stroke();
    }
    rect(
      grad(-14, 0, 14, 0, '#815435', '#f6d594', '#b18755', '#7d5030'),
      -13,
      88,
      26,
      16
    );
    for (let y = 88; y < 104; y += 3) rect('#82582765', -13, y, 26, 1);
  }

  function silk(path: Path2D, travel = 0) {
    keep(() => {
      context.lineJoin = context.lineCap = 'round';
      function stroke(width: number, color: string) {
        context.lineWidth = width;
        context.strokeStyle = color;
        context.stroke(path);
      }
      shadow(4, 2.4, 3, 0.54, () => stroke(14, dyedCord.shadow));
      stroke(12, dyedCord.base);
      context.translate(-1, -1.2);
      stroke(8.4, dyedCord.side);
      stroke(4, dyedCord.highlight);
      context.setLineDash([1.5, 2.7]);
      context.lineDashOffset = travel;
      context.lineCap = 'butt';
      stroke(9, dyedCord.twist);
      context.translate(-0.84, -0.87);
      stroke(3.6, dyedCord.glint);
    });
  }

  function binding(t: number, sidePull: number) {
    const { se, nw, sw, ne, draw } = unwind(t);
    const relax = smooth(t, 1.51, 2.14);
    const tension = smooth(t, 0.06, 0.64) * (1 - relax);
    const twist = -0.08 + 0.2 * tension - 0.14 * sw;
    const slack = 1 + 0.12 * sin(PI * nw);
    const kx = 128 - 9 * tension;
    const ky = 12 * tension;
    const crossing = 11 * (1 - relax);
    const theta = PI / 4 + twist;

    function strand(side: number) {
      const right = side === 1;
      const exit = smooth(t, right ? 1.94 : 2.04, right ? 2.83 : 2.95);
      const x = mix(kx, side * 585, exit);
      const y = ky + 49 * sin(exit * PI);
      const roll = theta + (right ? 0 : PI / 2);
      const cosine = cos(roll);
      const sine = sin(roll);
      const at = (u: number, v: number): [number, number] => [
        x + cosine * u - sine * v,
        y + sine * u + cosine * v,
      ];
      const path = new Path2D();
      const edge = side * max(334, side * x + 51 * exit);
      path.moveTo(edge, 0);
      path.bezierCurveTo(
        mix(edge, x, 0.45),
        -4 * side,
        x + side * mix(68, 29, relax),
        y - 28 * relax,
        ...at(0, -crossing)
      );

      function loop(
        sign: number,
        remaining: number,
        length: number,
        bulge: number
      ) {
        const reach = length * remaining;
        const width = 0.89 * (bulge * remaining ** 0.89 + crossing);
        const point = (u: number, v: number) => at(sign * reach * u, sign * v);
        path.bezierCurveTo(
          ...point(0.36, crossing),
          ...point(0.44, width),
          ...point(0.68, width)
        );
        path.bezierCurveTo(
          ...point(0.86, width),
          ...point(1, width * 0.56),
          ...point(1, 0)
        );
        path.bezierCurveTo(
          ...point(1, -width * 0.61),
          ...point(0.88, -width),
          ...point(0.72, -width)
        );
        path.bezierCurveTo(
          ...point(0.44, -width),
          ...point(0.31, -crossing),
          ...point(0, -crossing)
        );
      }
      loop(-1, right ? 1 - nw : (1 - ne) * slack, 83, right ? 19 : 20);
      loop(1, right ? 1 - se : (1 - sw) * slack, right ? 79 : 81, 18);

      const swing = sin(exit * PI);
      let endX: number;
      let endY: number;
      let angle = 0;
      if (right) {
        endX = x + 6 - 0.071 * draw + sidePull * (1 - exit) - 130 * swing;
        endY = 84 + draw - 55 * exit;
        angle = -0.043 + 0.098 * tension + 0.47 * swing - sidePull * 0.0014;
        path.bezierCurveTo(
          x - 29 * relax,
          y + 36,
          endX + sin(angle) * 64,
          endY - 69,
          endX,
          endY
        );
      } else {
        const paid = (sw + ne) * 0.5;
        endX = x - 4 - 116 * paid + 203 * swing;
        endY = y + 9 + 288 * paid + 21 * swing;
        path.bezierCurveTo(
          x + 32 * relax,
          y + 48 * paid,
          x - 74 * paid - 54 * swing,
          endY - 118 * paid,
          endX,
          endY
        );
      }
      silk(path, exit * 117);
      if (right)
        keep(() => {
          context.translate(endX, endY);
          tassel(angle);
        });
      return path;
    }

    const left = strand(-1);
    strand(1);
    // Expose the left strand at alternating crossings until the first loops clear.
    fade(1 - smooth(t, 0.86, 1.41), () => {
      const mask = new Path2D();
      for (const sign of [-1, 1]) {
        const coordinate = sign * crossing;
        const x = kx + (cos(theta) - sin(theta)) * coordinate;
        const y = ky + (sin(theta) + cos(theta)) * coordinate;
        mask.moveTo(x + 10, y);
        mask.arc(x, y, 10, 0, 2 * PI);
      }
      context.clip(mask);
      silk(left);
    });
  }

  return ({
    time: t,
    sidePull,
    rasterScale,
    bounds,
    cover = bounds,
    poster,
    photo,
  }) => {
    const tug = smooth(t, 2.34, 3.24);
    const lift = smooth(t, 2.87, 4.04);
    const sheen = smooth(t, 2.82, 3.57);
    const resolve = smooth(t, 3.85, 5);
    const edges = 1 - smooth(t, 3.95, 4.6);
    const crop = options.posterPhotoCrop ?? { x: 0, y: 0, width: 1, height: 1 };
    const artwork = getPublicPhoto(poster, photo, crop, options.photoCrop);
    table(bounds, rasterScale);
    fade(resolve, () =>
      rect('#faf2e9', bounds.x, bounds.y, bounds.width, bounds.height)
    );

    keep(() => {
      context.translate(CENTER_X, mix(797, 782, resolve));
      context.rotate(-0.076 * (1 - resolve));
      const size = mix(GIFT_BOX_SCALE, 1, resolve);
      context.scale(size, size);
      fade(edges, () => {
        shadow(58, 21, 43, 0.29, () => rect('#cfb898', -320, -340, 640, 706));
        rect(grad(0, 332, 0, 371, '#b59c80', '#decbaf'), -320, 332, 640, 37);
        rect('#fff6e7', -320, -341, 640, 683);
        rect('#b69a7b', -313, -334, 626, 669);
        rect(
          grad(0, -332, 0, 331, '#ab9074', '#e8cfab', '#f9e9cd'),
          -308,
          -330,
          619,
          664
        );
        texture(-320, -341, 640, 707);
        shadow(11, 3, 5, 0.3, () => rect('#fcf1e0', -294, -321, 588, 643));
        if (!artwork) {
          border('#e0caad', 2, -261, -288, 522, 576);
          childName.draw(0, -104);
          celebration.draw(0, hasName ? -104 + inscriptionGap : -16);
        }
      });
      if (artwork) {
        const boxed = fitImage(artwork.width, artwork.height, {
          x: -292,
          y: -320,
          width: 584,
          height: 642,
        });
        // The photo leaves the box and lands on its place in the cover.
        const printed =
          poster && fitImage(poster.naturalWidth, poster.naturalHeight, cover);
        const slot = printed &&
          crop && {
            x: printed.x + crop.x * printed.width - CENTER_X,
            y: printed.y + crop.y * printed.height - 782,
            width: crop.width * printed.width,
            height: crop.height * printed.height,
          };
        const { x, y, width, height } = slot
          ? mixBounds(boxed, slot, smooth(t, 3.62, 4.5))
          : boxed;
        fade(slot ? 1 : edges, () =>
          drawPublicPhoto(context, artwork, x, y, width, height)
        );
      }
      if (lift < 0.999)
        keep(() => {
          context.translate(-396 * lift, -1490 * lift);
          context.rotate(-0.34 * lift - 0.019 * sheen);
          context.scale(1 + 0.108 * sheen, 1 + 0.07 * sheen);
          const side = 25 + 45 * sheen;
          shadow(18 + 89 * sheen, 14 + 52 * sheen, 27 + 116 * sheen, 0.36, () =>
            rect('#cfb597', -331, -376, 662, 700 + side)
          );
          rect(
            grad(0, 321, 0, 324 + side, '#e0ccb1', '#ccb698'),
            -331,
            320,
            662,
            4 + side
          );
          rect('#faf2e9', -331, -376, 662, 700);
          border('#bdab8f', 2, -310, -355, 620, 658);
          border('#c8bba4', 1.5, -303, -348, 606, 644);
          childName.draw(0, -251);
          celebration.draw(0, hasName ? -251 + inscriptionGap : -165);
          rect(
            grad(-290, -360, 331, 324, '#fffff325', '#af7e3c12'),
            -331,
            -376,
            662,
            700
          );
          texture(-331, -376, 662, 700 + side);
        });
      fade(1 - smooth(tug, 0.34, 0.72), () => {
        context.translate(0, 93 + tug * 1025);
        context.rotate(0.13 * sin(PI * tug));
        shadow(9, 1, 5, 0.31, () => rect('#c1aa83', -335, -53, 670, 106));
        bands.forEach((color, i) => rect(color, -335, -53 + i * 21, 670, 21.3));
        rect(
          grad(
            -335,
            0,
            335,
            0,
            '#381c1824',
            '#fdf4dc40',
            '#25120510',
            '#fff2c110',
            '#47241230'
          ),
          -335,
          -53,
          670,
          106
        );
        texture(-335, -53, 670, 106);
        for (let i = 0; i < 105; i += 3)
          rect('#ffffff15', -335, i - 53, 670, 1);
      });
      if (t < 2.97)
        keep(() => {
          context.translate(0, 93);
          binding(t, sidePull);
        });
    });

    if (t > 3.52 && t < 4.95) {
      for (const { side, a, b, d, color } of flecks) {
        const p = clamp((t - 3.52 - 0.12 * a) / 1.29);
        fade(0.89 * smooth(p, 0, 0.1) * (1 - smooth(p, 0.62, 1)), () => {
          context.translate(
            CENTER_X +
              side *
                (184 + 33 * b + p * (82 + 160 * a) + 18 * sin(p * 7 + b * 6)),
            702 + 92 * d - (950 + 520 * d) * p + 1710 * p * p
          );
          context.rotate(b * 6 + p * (3 + 6 * a));
          context.scale(0.16 + 0.84 * abs(sin(p * 11 + d * 7)), 1);
          rect(color, -5, -8, 10, 17);
        });
      }
    }

    if (poster)
      fade(smooth(t, 4.31, 5), () => drawPoster(context, poster, cover));
  };
}
