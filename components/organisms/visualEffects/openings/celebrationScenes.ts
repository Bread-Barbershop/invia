import {
  createOpeningArt,
  diamond,
  openingCopy,
  openingInk,
  openingLabels,
  typography,
  type ArtPaint,
  type ArtScene,
} from './openingArt';
import {
  CENTER_X,
  createRandom,
  mix,
  smooth,
  type SceneBounds,
  type SceneFrame,
  type SceneOptions,
} from './scene';

/** Light spreads from a point in the scene and the cover appears inside it. */
function spreadLight(
  context: CanvasRenderingContext2D,
  art: ArtPaint,
  frame: SceneFrame,
  {
    x,
    y,
    from,
    progress,
    tint,
  }: { x: number; y: number; from: number; progress: number; tint: string }
) {
  if (progress <= 0) return;
  const { bounds } = frame;
  const reach = Math.hypot(
    Math.max(x - bounds.x, bounds.x + bounds.width - x),
    Math.max(y - bounds.y, bounds.y + bounds.height - y)
  );
  const radius = mix(from, reach + 40, progress);
  art.keep(() => {
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    context.clip();
    art.page(frame);
  });
  const width = mix(34, 150, progress);
  const inner = Math.max(0, radius - width);
  const light = context.createRadialGradient(x, y, inner, x, y, radius + width);
  light.addColorStop(0, tint + '00');
  light.addColorStop(0.46, tint + 'd9');
  light.addColorStop(0.54, tint + 'd9');
  light.addColorStop(1, tint + '00');
  art.rect(light, bounds.x, bounds.y, bounds.width, bounds.height);
}

function celebrationCopy(
  context: CanvasRenderingContext2D,
  options: SceneOptions,
  fallback: string,
  width = 556
) {
  const copy = openingCopy(options, fallback);
  return {
    title: typography(context, copy.title, {
      width,
      size: 74,
      maxLines: 3,
      maxHeight: 208,
      style: options.textStyle,
    }),
    subtitle: typography(context, copy.subtitle, {
      width: Math.min(531, width),
      size: 27,
      maxLines: 2,
    }),
    ...openingLabels(context, options, 551),
  };
}

const floatingBalloons: ArtScene = {
  duration: 4.8,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = openingInk(options, '#554851');
    const copy = celebrationCopy(context, options, '오늘을 마음껏 축하해요');
    const balloon = new Path2D(
      'M0 33 C-18 25 -47 5 -48 -32 C-49 -64 -27 -80 0 -80 C28 -80 52 -61 48 -31 C44 2 17 26 0 33Z'
    );
    const tie = new Path2D('M0 31 L8 44 Q0 49 -8 44 Z');
    const colors = [
      ['#f6d4cf', '#c88d90'],
      ['#eee2c4', '#c6a477'],
      ['#d9e2d0', '#96aa91'],
      ['#e0d9e8', '#a697bb'],
    ];
    const random = createRandom();
    const stream = Array.from({ length: 11 }, (_, index) => ({
      x: index % 2 ? 514 + random() * 186 : 54 + random() * 178,
      y: 1145 + random() * 510,
      size: 0.74 + random() * 0.69,
      drift: 10 + random() * 34,
      phase: random() * 6,
      speed: 0.72 + random() * 0.27,
      colors: colors[index % colors.length],
      start: -0.42 + random() * 1.35,
    }));

    function inflate(
      x: number,
      y: number,
      size: number,
      sway: number,
      [light, shade]: readonly string[]
    ) {
      context.translate(x, y);
      context.rotate(sway / 231);
      context.scale(size, size);
      const pigment = context.createRadialGradient(-16, -56, 1, 5, -31, 62);
      pigment.addColorStop(0, '#fff7e9');
      pigment.addColorStop(0.32, light);
      pigment.addColorStop(1, shade);
      context.fillStyle = pigment;
      context.fill(balloon);
      art.fade(0.57, () => {
        context.clip(balloon);
        art.texture(-50, -80, 100, 115);
      });
      context.fillStyle = shade;
      context.fill(tie);
      context.strokeStyle = '#9b77837d';
      context.lineWidth = 1.2;
      context.beginPath();
      context.moveTo(0, 45);
      context.bezierCurveTo(
        7 + sway * 0.23,
        71,
        -26 + sway * 0.24,
        119,
        7 - sway * 0.6,
        158
      );
      context.stroke();
    }

    // A bunch of balloons lifts the cover into view like a curtain.
    function lift(frame: SceneFrame, progress: number) {
      if (progress <= 0) return;
      const { time, bounds } = frame;
      const right = bounds.x + bounds.width;
      const bottom = bounds.y + bounds.height;
      const edge = mix(bottom + 190, bounds.y - 330, progress);
      const wave = (x: number) => 30 * Math.sin(x / 118 + time * 1.7);
      art.keep(() => {
        context.beginPath();
        context.moveTo(bounds.x, bottom);
        for (let x = bounds.x; x <= right + 30; x += 30)
          context.lineTo(x, edge + wave(x));
        context.lineTo(right + 30, bottom);
        context.closePath();
        context.clip();
        art.page(frame);
      });
      const gap = 96;
      const count = Math.ceil(bounds.width / gap) + 1;
      for (const row of [0, 1]) {
        for (let index = 0; index < count; index += 1) {
          const x = bounds.x + (index + row * 0.5) * gap - 10;
          const sway = 9 * Math.sin(time * 1.3 + index * 1.9 + row);
          const y =
            edge +
            wave(x) +
            (row ? 42 : -48) +
            26 * Math.sin(index * 2.4 + row);
          art.keep(() =>
            inflate(
              x + sway,
              y,
              1.42 + 0.22 * Math.sin(index * 1.7 + row * 2),
              sway,
              colors[(index * 3 + row) % colors.length]
            )
          );
        }
      }
    }

    return frame => {
      const { time } = frame;
      art.background(frame, ['#f8efe8', '#e5d5d7'], 0.54);
      art.halo(342, 627, 546, '#fff5e2b3');
      stream.forEach((item, index) => {
        const climb = smooth(time, item.start, item.start + 4.8 * item.speed);
        const sway = Math.sin(item.phase + time * 0.8) * item.drift;
        const y = item.y - 1460 * climb;
        const textBand =
          smooth(time, 0.83, 1.49) *
          smooth(y, 576, 709) *
          (1 - smooth(y, 1018, 1138));
        const away = (item.x < CENTER_X ? -1 : 1) * textBand * 119;
        art.fade((index % 3 ? 0.88 : 0.64) * (1 - 0.57 * textBand), () => {
          inflate(item.x + sway + away, y, item.size, sway, item.colors);
        });
      });
      copy.title.draw(CENTER_X, 726, ink, { time, start: 0.73, stagger: 0.23 });
      art.fade(smooth(time, 1.47, 2.18), () =>
        copy.subtitle.draw(CENTER_X, 881, ink)
      );
      art.fade(smooth(time, 1.74, 2.51), () =>
        copy.names.draw(CENTER_X, 971, ink)
      );
      art.fade(smooth(time, 2.02, 2.78), () =>
        copy.date.draw(CENTER_X, 1034, '#735c69')
      );
      lift(frame, art.handoff(frame, 3.05, 4.74));
    };
  },
};

const crayonDiary: ArtScene = {
  duration: 4.9,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = openingInk(options, '#57534e');
    const copy = celebrationCopy(context, options, '작고 소중한 하루', 478);
    const star = new Path2D(
      'M0 -40 L9 -12 L42 -15 L19 7 L29 35 L1 18 L-25 35 L-20 6 L-42 -14 L-10 -12 Z'
    );
    const heart = new Path2D(
      'M0 32 C-5 28 -42 7 -43 -10 C-45 -29 -26 -37 -13 -26 Q-6 -21 0 -10 Q17 -37 32 -27 C63 -9 26 21 0 32Z'
    );
    const petals = new Path2D(
      'M0 -8 C-35 -40 -4 -62 9 -29 C16 -55 51 -43 34 -17 C64 -12 54 19 26 17 C49 41 24 63 6 35 C-13 64 -44 49 -28 17 C-60 22 -63 -9 -35 -17 Q-17 -22 0 -8Z M-9 5 Q2 -6 12 5 Q11 19 -4 20 Q-17 16 -9 5Z'
    );
    const doodles = [
      {
        x: 169,
        y: 592,
        path: star,
        color: '#bc925f',
        angle: -0.19,
        start: 0.18,
        size: 0.81,
      },
      {
        x: 553,
        y: 501,
        path: heart,
        color: '#b67c7a',
        angle: 0.25,
        start: 0.68,
        size: 0.97,
      },
      {
        x: 354,
        y: 450,
        path: petals,
        color: '#80937d',
        angle: -0.2,
        start: 1.05,
        size: 0.77,
      },
      {
        x: 221,
        y: 1114,
        path: heart,
        color: '#bf8986',
        angle: -0.42,
        start: 1.8,
        size: 0.58,
      },
      {
        x: 542,
        y: 1119,
        path: star,
        color: '#ba936a',
        angle: 0.18,
        start: 2.02,
        size: 0.71,
      },
    ];

    // The cover is coloured in with one long back-and-forth crayon stroke.
    const passes = 9;
    function scribble(
      { poster }: SceneFrame,
      cover: SceneBounds,
      progress: number
    ) {
      const wax = poster && context.createPattern(poster, 'no-repeat');
      if (!wax || progress <= 0) return;
      const { x, y, width, height } = cover;
      const pitch = height / (passes - 1);
      const points = Array.from({ length: passes * 2 }, (_, index) => ({
        x: index % 4 === 0 || index % 4 === 3 ? x - 60 : x + width + 60,
        y: y + (Math.floor(index / 2) + (index % 2 ? 0.16 : -0.3)) * pitch,
      }));
      const length = points
        .slice(1)
        .reduce(
          (total, point, index) =>
            total +
            Math.hypot(point.x - points[index].x, point.y - points[index].y),
          0
        );
      wax.setTransform({
        a: width / poster.naturalWidth,
        d: height / poster.naturalHeight,
        e: x,
        f: y,
      });
      context.strokeStyle = wax;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      // Loose strands beside the main stroke give it a waxy, uneven edge.
      for (const [offset, weight, lag] of [
        [0, pitch * 0.94, 0],
        [-pitch * 0.55, 11, 0.012],
        [pitch * 0.54, 15, 0.006],
        [pitch * 0.64, 6, 0.02],
      ]) {
        context.lineWidth = weight;
        context.setLineDash([
          length * Math.max(0.0001, progress - lag * (1 - progress)),
          length * 2,
        ]);
        context.beginPath();
        points.forEach((point, index) =>
          index
            ? context.lineTo(point.x, point.y + offset)
            : context.moveTo(point.x, point.y + offset)
        );
        context.stroke();
      }
      context.setLineDash([]);
    }

    return frame => {
      const { time } = frame;
      art.background(frame, ['#f4ead9', '#e1c9b3'], 0.84);
      art.shadow(42, 6, 23, 0.16, () => art.rect('#fff7e7', 79, 329, 592, 946));
      const drawn = 1 - art.handoff(frame, 3.36, 3.78);
      context.save();
      context.globalAlpha *= drawn;
      for (let y = 629; y < 1076; y += 45)
        art.line('#989b9252', 129, y, 623, y);
      art.line('#c98c8652', 123, 439, 123, 1156);
      art.texture(79, 329, 592, 946);
      doodles.forEach(({ x, y, path, color, angle, start, size }) => {
        const reveal = smooth(time, start, start + 0.89);
        if (!reveal) return;
        art.keep(() => {
          context.translate(x, y);
          context.rotate(angle);
          context.scale(size, size);
          art.clip({ x: -61, y: -63, width: 127, height: 126 * reveal }, () => {
            context.lineCap = 'round';
            context.lineJoin = 'round';
            context.strokeStyle = color;
            art.fade(0.33, () => {
              context.lineWidth = 7;
              context.stroke(path);
            });
            context.setLineDash([2.3, 1.9, 11.7, 2.8]);
            context.lineWidth = 3.3;
            context.stroke(path);
          });
        });
      });
      copy.title.draw(CENTER_X, 765, ink, { time, start: 0.92 });
      art.fade(smooth(time, 1.57, 2.32), () =>
        copy.subtitle.draw(CENTER_X, 912, ink)
      );
      art.fade(smooth(time, 1.85, 2.56), () =>
        copy.names.draw(CENTER_X, 1003, ink)
      );
      art.fade(smooth(time, 2.14, 2.89), () =>
        copy.date.draw(CENTER_X, 1194, '#806a60')
      );
      context.restore();
      art.settle(frame, {
        sheet: { x: 79, y: 329, width: 592, height: 946 },
        paper: '#fff7e7',
        grow: art.handoff(frame, 3.3, 4.3),
        ink: art.handoff(frame, 4.58, 4.84),
        print: cover => scribble(frame, cover, art.handoff(frame, 3.42, 4.76)),
      });
    };
  },
};

const birthdayCandle: ArtScene = {
  duration: 4.7,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = openingInk(options, '#5d464a');
    const copy = celebrationCopy(context, options, '소원을 빌어봐요');
    const frosting = new Path2D(
      'M-160 3 C-126 26 -40 31 0 28 C53 27 126 20 160 3 V36 C143 47 128 17 111 35 C87 58 62 28 43 43 C26 58 5 36 -16 47 C-42 58 -64 32 -81 43 C-100 53 -109 25 -128 36 Q-146 46 -160 29Z'
    );
    const flame = new Path2D(
      'M0 -53 C14 -30 24 -10 11 0 C5 5 -9 6 -14 -4 C-23 -20 -13 -31 0 -53Z'
    );
    const cakeSide = new Path2D('M-160 0 V138 C-160 179 160 179 160 138 V0 Z');

    return frame => {
      const { time } = frame;
      const arrival = smooth(time, 0.1, 1.12);
      const lit = smooth(time, 1.03, 1.85);
      const flare = art.handoff(frame, 2.95, 3.5);
      art.background(frame, ['#f5e5db', '#ddbec2'], 0.64);
      art.halo(400, 623, 539, '#fff0ddaa');
      art.fade(arrival, () => {
        context.translate(CENTER_X, mix(1033, 923, arrival));
        art.halo(0, 142, 250, '#86586035');
        context.fillStyle = '#f9eddc';
        context.beginPath();
        context.ellipse(0, 162, 218, 26, 0, 0, 2 * Math.PI);
        context.fill();
        context.fillStyle = art.grad(
          -165,
          0,
          165,
          161,
          '#cd9a90',
          '#e5b6a8',
          '#c38780'
        );
        context.fill(cakeSide);
        context.save();
        context.clip(cakeSide);
        art.rect('#f7ddbf9e', -160, 72, 320, 9);
        art.rect('#fff2d67e', -160, 118, 320, 5);
        art.texture(-160, 0, 320, 165);
        context.restore();
        context.fillStyle = '#fff2de';
        context.beginPath();
        context.ellipse(0, 0, 160, 25, 0, 0, 2 * Math.PI);
        context.fill();
        context.fill(frosting);
        for (const x of [-132, -99, -66, -33, 0, 33, 66, 99, 132]) {
          context.beginPath();
          context.arc(x, 112 - Math.abs(x) / 80, 4.2, 0, 2 * Math.PI);
          context.fillStyle = '#f5d6b5';
          context.fill();
        }
        art.rect(
          art.grad(-8, 0, 8, 0, '#9d6d77', '#e5aaa5', '#966472'),
          -9,
          -84,
          18,
          84
        );
        for (let y = -71; y < -10; y += 18)
          art.line('#f7e3d699', -8, y + 6, 8, y, 3);
        art.line('#4a3735', 0, -91, -1, -80);
        art.fade(lit, () => {
          art.halo(0, -120, 130 + 190 * flare, '#f4a4536e');
          context.translate(0, -91);
          const swish = Math.sin(time * 3.3) * 0.057;
          context.rotate(swish);
          context.scale(0.94 + swish + 0.35 * flare, 1 + swish + 0.7 * flare);
          context.fillStyle = art.grad(
            0,
            -54,
            0,
            5,
            '#e78940',
            '#f8c278',
            '#fff4bf'
          );
          context.fill(flame);
        });
      });
      copy.title.draw(CENTER_X, 515, ink, { time, start: 1.0, stagger: 0.26 });
      art.fade(smooth(time, 1.57, 2.23), () =>
        copy.subtitle.draw(CENTER_X, 666, ink)
      );
      art.fade(smooth(time, 1.72, 2.45), () =>
        copy.names.draw(CENTER_X, 1181, ink)
      );
      art.fade(smooth(time, 2.07, 2.77), () =>
        copy.date.draw(CENTER_X, 1245, '#785f69')
      );
      spreadLight(context, art, frame, {
        x: CENTER_X,
        y: 806,
        from: 0,
        progress: art.handoff(frame, 3.16, 4.64),
        tint: '#ffd89c',
      });
    };
  },
};

const starryStory: ArtScene = {
  duration: 4.85,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = openingInk(options, '#f5e7cd');
    const copy = celebrationCopy(context, options, '별처럼 빛나는 너에게');
    const moon = new Path2D(
      'M56 -108 C-10 -138 -96 -96 -111 -20 C-129 58 -71 121 2 123 C44 123 81 99 96 66 C47 99 -13 69 -24 14 C-34 -38 11 -95 56 -108Z'
    );
    const hill = new Path2D(
      'M-500 1544 C-60 1530 247 1366 474 1474 Q650 1564 1250 1499 V2200 H-500 Z'
    );
    const random = createRandom();
    const stars = Array.from({ length: 37 }, (_, index) => ({
      x: 62 + random() * 626,
      y: index % 3 ? 234 + random() * 1030 : 1030 + random() * 364,
      r: index % 7 ? 1.4 + random() * 2.7 : 6 + random() * 6,
      start: random() * 2.67,
      phase: random() * 7,
    })).filter(({ x, y }) => x < 169 || x > 580 || y < 615 || y > 1138);

    return frame => {
      const { time } = frame;
      art.background(frame, ['#2d324b', '#595470'], 0.61);
      art.halo(472, 509, 672, '#aa9bb04f');
      context.fillStyle = '#62587387';
      context.fill(hill);
      art.fade(smooth(time, 0.38, 1.63), () => {
        context.translate(501, mix(529, 497, smooth(time, 0.28, 2.47)));
        art.halo(0, 0, 265, '#dcbc986b');
        context.fillStyle = art.grad(-111, -148, 97, 122, '#fff0c9', '#d8b996');
        context.fill(moon);
        // The crescent waxes to a full moon before its light opens the cover.
        art.fade(art.handoff(frame, 3.08, 3.6), () => {
          context.fillStyle = '#fbeac6';
          context.beginPath();
          context.arc(4, 2, 120, 0, 2 * Math.PI);
          context.fill();
        });
      });
      const rush = art.handoff(frame, 3.2, 4.6);
      stars.forEach(star => {
        const breathe = 0.63 + 0.21 * Math.sin(star.phase + time * 1.44);
        art.fade(smooth(time, star.start, star.start + 0.9) * breathe, () => {
          diamond(
            context,
            star.x + (star.x - 501) * rush * 1.4,
            star.y + (star.y - 497) * rush * 1.4,
            star.r * (1 + rush),
            '#fae9ca'
          );
        });
      });
      const orbit = smooth(time, 0.82, 2.47);
      art.line(
        '#f0d2a981',
        CENTER_X - 53 * orbit,
        690,
        CENTER_X + 53 * orbit,
        690
      );
      copy.title.draw(CENTER_X, 825, ink, { time, start: 1.12, stagger: 0.21 });
      art.fade(smooth(time, 1.74, 2.42), () =>
        copy.subtitle.draw(CENTER_X, 984, ink)
      );
      art.fade(smooth(time, 1.97, 2.72), () =>
        copy.names.draw(CENTER_X, 1071, ink)
      );
      art.fade(smooth(time, 2.25, 3.03), () =>
        copy.date.draw(CENTER_X, 1139, '#ebccb6')
      );
      const open = art.handoff(frame, 3.36, 4.78);
      spreadLight(context, art, frame, {
        x: 505,
        y: 499,
        from: open ? 118 : 0,
        progress: open,
        tint: '#fbeac6',
      });
      // Moonlight stays on the opened disc for a moment, then clears.
      art.fade(open ? 1 - art.handoff(frame, 3.4, 4.0) : 0, () => {
        context.fillStyle = '#fbeac6';
        context.beginPath();
        context.arc(505, 499, mix(118, 1600, open), 0, 2 * Math.PI);
        context.fill();
      });
    };
  },
};

export const celebrationScenes = {
  floatingBalloons,
  crayonDiary,
  birthdayCandle,
  starryStory,
};
