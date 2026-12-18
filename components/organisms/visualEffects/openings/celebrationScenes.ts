import {
  createOpeningArt,
  diamond,
  openingCopy,
  openingInk,
  openingLabels,
  typography,
  type ArtScene,
} from './openingArt';
import {
  CENTER_X,
  createRandom,
  mix,
  smooth,
  type SceneOptions,
} from './scene';

function celebrationCopy(
  context: CanvasRenderingContext2D,
  options: SceneOptions,
  fallback: string
) {
  const copy = openingCopy(options, fallback);
  return {
    title: typography(context, copy.title, {
      width: 556,
      size: 74,
      maxLines: 3,
      maxHeight: 208,
      style: options.textStyle,
    }),
    subtitle: typography(context, copy.subtitle, {
      width: 531,
      size: 27,
      maxLines: 2,
    }),
    ...openingLabels(context, options, 551),
  };
}

const floatingBalloons: ArtScene = {
  duration: 4.51,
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
        art.fade(
          (index % 3 ? 0.88 : 0.64) *
            (1 - smooth(time, 3.29, 4.21)) *
            (1 - 0.57 * textBand),
          () => {
            context.translate(item.x + sway + away, y);
            context.rotate(sway / 231);
            context.scale(item.size, item.size);
            const pigment = context.createRadialGradient(
              -16,
              -56,
              1,
              5,
              -31,
              62
            );
            pigment.addColorStop(0, '#fff7e9');
            pigment.addColorStop(0.32, item.colors[0]);
            pigment.addColorStop(1, item.colors[1]);
            context.fillStyle = pigment;
            context.fill(balloon);
            art.fade(0.57, () => {
              context.clip(balloon);
              art.texture(-50, -80, 100, 115);
            });
            context.fillStyle = item.colors[1];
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
        );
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
      art.reveal(frame, 3.59, 4.43);
    };
  },
};

const crayonDiary: ArtScene = {
  duration: 4.57,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = openingInk(options, '#57534e');
    const copy = celebrationCopy(context, options, '작고 소중한 하루');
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

    return frame => {
      const { time } = frame;
      art.background(frame, ['#f4ead9', '#e1c9b3'], 0.84);
      art.shadow(42, 6, 23, 0.16, () => art.rect('#fff7e7', 79, 329, 592, 946));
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
      art.reveal(frame, 3.72, 4.49);
    };
  },
};

const birthdayCandle: ArtScene = {
  duration: 4.44,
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
          art.halo(0, -120, 130, '#f4a4536e');
          context.translate(0, -91);
          const swish = Math.sin(time * 3.3) * 0.057;
          context.rotate(swish);
          context.scale(0.94 + swish, 1 + swish);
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
      art.reveal(frame, 3.57, 4.36);
    };
  },
};

const starryStory: ArtScene = {
  duration: 4.61,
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
      });
      stars.forEach(star => {
        const breathe = 0.63 + 0.21 * Math.sin(star.phase + time * 1.44);
        art.fade(smooth(time, star.start, star.start + 0.9) * breathe, () => {
          diamond(context, star.x, star.y, star.r, '#fae9ca');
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
      art.reveal(frame, 3.72, 4.52);
    };
  },
};

export const celebrationScenes = {
  floatingBalloons,
  crayonDiary,
  birthdayCandle,
  starryStory,
};
