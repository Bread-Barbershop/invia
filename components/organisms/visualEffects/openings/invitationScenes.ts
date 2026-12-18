import {
  centered,
  createOpeningArt,
  diamond,
  openingCopy,
  openingInk,
  openingLabels,
  typography,
  type ArtPaint,
  type ArtScene,
  type Artwork,
} from './openingArt';
import {
  CENTER_X,
  WIDTH,
  drawPublicPhoto,
  getPublicPhoto,
  makeCanvas,
  mix,
  smooth,
  type SceneOptions,
} from './scene';

function letterCopy(
  context: CanvasRenderingContext2D,
  options: SceneOptions,
  width: number,
  fallback: string
) {
  const copy = openingCopy(options, fallback);
  return {
    title: typography(context, copy.title, {
      width,
      size: 54,
      maxLines: 3,
      maxHeight: 150,
      style: options.textStyle,
    }),
    subtitle: typography(context, copy.subtitle, {
      width,
      size: 25,
      maxLines: 2,
    }),
    ...openingLabels(context, options, width),
  };
}

function pathFill(
  context: CanvasRenderingContext2D,
  path: Path2D,
  color: string | CanvasGradient
) {
  context.fillStyle = color;
  context.fill(path);
}

const waxSeal: ArtScene = {
  duration: 4.5,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = '#563c40';
    const wax = openingInk(options, '#9a4d50');
    const copy = letterCopy(context, options, 440, '당신에게 보내는 초대');
    const engraving = typography(context, options.sealText, {
      width: 95,
      size: 39,
      maxLines: 1,
    });
    const flap = new Path2D(
      'M-320 0 H320 Q302 24 286 44 L29 239 Q0 262 -29 239 L-286 44 Q-302 24 -320 0Z'
    );
    const pocket = new Path2D(
      'M-320 12 L-15 218 Q0 229 15 218 L320 12 V429 H-320Z'
    );
    const folded = new Path2D('M-320 429 L-32 209 Q0 185 32 209 L320 429Z');
    const seal = new Path2D(
      'M-65 -12 C-61 -32 -57 -50 -43 -60 C-27 -72 -7 -68 6 -69 C27 -71 44 -62 57 -52 C69 -41 72 -23 71 -6 C74 15 61 26 56 42 C49 61 35 65 18 69 C1 76 -17 66 -29 64 C-48 63 -58 48 -64 34 C-74 21 -72 4 -65 -12Z'
    );

    function card(image: Artwork | null, progress: number) {
      const width = mix(530, 620, progress);
      art.shadow(27, 4, 14, 0.24, () =>
        art.rect('#fdf8eb', -width / 2, 0, width, 868)
      );
      art.border('#c09a805f', 1.2, -width / 2 + 19, 18, width - 38, 831);
      const artFrame = {
        x: -width / 2 + 46,
        y: 244,
        width: width - 92,
        height: 377,
      };
      if (image) art.image(image, artFrame);
      art.line('#a980725f', -width / 2 + 49, 215, width / 2 - 49, 215);
      copy.title.draw(0, 136, ink, { align: 'center' });
      copy.subtitle.draw(0, image ? 680 : 335, ink, { align: 'center' });
      copy.names.draw(0, image ? 748 : 483, '#694b4f', { align: 'center' });
      copy.date.draw(0, image ? 806 : 555, '#74595b', { align: 'center' });
    }

    return frame => {
      const { time } = frame;
      const opened = smooth(time, 0.44, 1.53);
      const rise = smooth(time, 1.08, 2.86);
      const unfold = smooth(time, 2.9, 4.05);
      const sealRelease = smooth(time, 0.14, 0.9);
      const envelopeTop = mix(600, 1040, smooth(time, 2.36, 3.71));
      art.background(frame, ['#f4e8dc', '#cdb9af'], 0.69);
      art.keep(() => {
        context.translate(CENTER_X, envelopeTop);
        context.rotate(mix(-0.027, 0, rise));
        art.fade(1 - unfold, () => {
          art.shadow(42, 7, 29, 0.23, () =>
            art.rect('#f4ddca', -320, 0, 640, 429)
          );
          art.rect(
            art.grad(0, 0, 0, 400, '#c6a691', '#dbc3ad', '#efdccb'),
            -320,
            0,
            640,
            429
          );
          if (opened >= 0.5) {
            art.keep(() => {
              context.scale(1, Math.cos(Math.PI * opened));
              pathFill(
                context,
                flap,
                art.grad(0, 0, 0, 239, '#d2b5a0', '#f8e9d8')
              );
            });
          }
        });
      });
      if (rise > 0) {
        art.clip(
          { x: 0, y: 0, width: WIDTH, height: envelopeTop + 414 },
          () => {
            context.translate(CENTER_X, mix(645, 316, rise));
            const zoom = mix(0.9, 1.13, unfold);
            context.scale(zoom, zoom);
            art.fade(smooth(time, 1.06, 1.59), () =>
              card(art.photo(frame), unfold)
            );
          }
        );
      }
      art.fade(1 - unfold, () => {
        context.translate(CENTER_X, envelopeTop);
        context.rotate(mix(-0.027, 0, rise));
        art.shadow(12, 0, -2, 0.17, () => pathFill(context, pocket, '#f0d9c5'));
        pathFill(
          context,
          folded,
          art.grad(0, 170, 0, 429, '#fcf0e0', '#e6cbba')
        );
        if (opened < 0.5) {
          art.keep(() => {
            context.scale(1, Math.cos(Math.PI * opened));
            art.shadow(12, 0, 7, 0.24, () => {
              pathFill(
                context,
                flap,
                art.grad(0, 0, 0, 239, '#f8ebdc', '#f0dccb')
              );
            });
          });
        }
        art.fade(1 - sealRelease, () => {
          context.translate(26 * sealRelease, 236 + 33 * sealRelease);
          context.rotate(0.22 * sealRelease);
          art.shadow(16, 2, 7, 0.24, () => pathFill(context, seal, wax));
          art.halo(-17, -24, 52, '#ffe3bc4b');
          context.strokeStyle = '#f5d1ab87';
          context.lineWidth = 1.7;
          context.beginPath();
          context.arc(0, 0, 48, 0, 2 * Math.PI);
          context.stroke();
          if (engraving.count)
            engraving.draw(0, 0, '#fff0da', { align: 'center' });
          else diamond(context, 0, 0, 23, '#efc4a5');
        });
      });
      art.reveal(frame, 3.66, 4.42);
    };
  },
};

function chiffon(panel: number) {
  const surface = makeCanvas(288, 774);
  const context = surface.getContext('2d');
  if (!context) return surface;
  const base = context.createLinearGradient(0, 0, 0, surface.height);
  base.addColorStop(0, '#edddd6d8');
  base.addColorStop(0.49, '#fff4e8ad');
  base.addColorStop(1, '#f8e8dda6');
  context.fillStyle = base;
  context.fillRect(0, 0, surface.width, surface.height);

  const folds = [14, 35, 62, 91, 109, 141, 172, 199, 222, 251, 275];
  for (const [index, ridge] of folds.entries()) {
    const width = 14 + (index % 4) * 4;
    const drift = 13 * Math.sin(index * 0.84 + panel * 1.8);
    const thread = makeCanvas(width * 2, 1);
    const threadContext = thread.getContext('2d');
    if (!threadContext) continue;
    const shade = threadContext.createLinearGradient(0, 0, width * 2, 0);
    shade.addColorStop(0, '#debba500');
    shade.addColorStop(0.28, '#9d776b35');
    shade.addColorStop(0.59, '#fffaf164');
    shade.addColorStop(1, '#ffefdc00');
    threadContext.fillStyle = shade;
    threadContext.fillRect(0, 0, width * 2, 1);
    for (let y = 0; y < surface.height; y += 6) {
      const t = y / surface.height;
      const curve = drift * (Math.sin(t * 2.2) + t * 0.55);
      context.drawImage(
        thread,
        ridge + curve - width,
        y,
        width * 2,
        Math.min(6, surface.height - y)
      );
    }
  }
  context.fillStyle = '#b5938310';
  for (let y = 1; y < surface.height; y += 4) {
    context.fillRect(0, y, surface.width, 0.7);
  }
  return surface;
}

let curtainPanels:
  | { left: HTMLCanvasElement; right: HTMLCanvasElement }
  | undefined;
const curtain: ArtScene = {
  duration: 4.4,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = openingInk(options, '#4e3f48');
    const copy = letterCopy(
      context,
      options,
      560,
      '당신과 함께할\n아름다운 날'
    );
    const { left, right } = (curtainPanels ??= {
      left: chiffon(-1),
      right: chiffon(1),
    });

    function sheer(
      surface: HTMLCanvasElement,
      side: number,
      time: number,
      { x, y, width, height }: Parameters<typeof art.image>[1]
    ) {
      const edge = side < 0 ? x : x + width;
      const half = Math.abs(CENTER_X - edge) + 16;
      const bands = 40;
      for (let index = 0; index < bands; index += 1) {
        const fraction = index / bands;
        const lag = fraction * (0.51 + (side === -1 ? 0.09 : 0));
        const move = smooth(time, 0.13 + lag, 3.04 + lag);
        const flutter =
          19 *
          Math.sin(fraction * 3.6 - time * 2.1 + side * 0.66) *
          Math.sin(move * Math.PI) *
          fraction;
        const inner = CENTER_X + side * (move * (half + 22) + flutter - 7);
        const panelWidth = mix(half, half * 0.69, move);
        const dx = side < 0 ? inner - panelWidth : inner;
        context.drawImage(
          surface,
          0,
          fraction * surface.height,
          surface.width,
          surface.height / bands,
          dx,
          y + fraction * height,
          panelWidth,
          height / bands + 0.8
        );
      }
    }

    return frame => {
      const { time } = frame;
      art.background(frame, ['#f4eee9', '#d4b6a9'], 0.45);
      const photo =
        (options.photoCrop
          ? art.photo(frame)
          : getPublicPhoto(null, frame.poster)) ?? art.photo(frame);
      if (photo) {
        const photoWidth = Math.min(
          frame.bounds.width,
          frame.bounds.height * 0.83
        );
        drawPublicPhoto(
          context,
          photo,
          CENTER_X - photoWidth / 2,
          frame.bounds.y,
          photoWidth,
          frame.bounds.height
        );
        art.halo(461, 374, 544, '#fff2d646');
      } else {
        art.halo(491, 460, 588, '#fff4dbd5');
        art.fade(smooth(time, 1.39, 2.61), () => {
          copy.title.draw(CENTER_X, 746, ink);
          copy.subtitle.draw(CENTER_X, 865, ink);
          copy.names.draw(CENTER_X, 950, ink);
          copy.date.draw(CENTER_X, 1030, '#745963');
        });
      }
      sheer(left, -1, time, frame.bounds);
      sheer(right, 1, time, frame.bounds);
      art.reveal(frame, 3.44, 4.32);
    };
  },
};

const weddingDoor: ArtScene = {
  duration: 4.31,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const copy = letterCopy(context, options, 441, '기쁜 날, 초대합니다');
    const ink = openingInk(options, '#5c5346');
    const arch = new Path2D(
      'M80 1312 V578 C80 410 206 270 375 270 C544 270 670 410 670 578 V1312Z'
    );
    const border = new Path2D(
      'M68 1326 V579 C68 403 205 257 375 257 C545 257 682 403 682 579 V1326'
    );

    function panel(side: number, turn: number) {
      art.keep(() => {
        const width = Math.max(0.012, Math.cos(turn * Math.PI * 0.5));
        const hinge = CENTER_X + side * 296;
        context.translate(hinge, 267);
        context.transform(
          -side * width,
          side * 0.17 * Math.sin((turn * Math.PI) / 2),
          0,
          1,
          0,
          0
        );
        art.rect(
          art.grad(0, 0, 296, 929, '#d7c9b3', '#f5e9d4', '#cfb694'),
          0,
          0,
          297,
          1060
        );
        art.border('#b49a79', 2, 30, 161, 230, 350);
        art.border('#f7ebd4', 3, 36, 167, 218, 338);
        art.border('#b49a79', 2, 30, 579, 230, 384);
        art.border('#f7ebd4', 3, 36, 585, 218, 372);
        art.rect('#ab8953', 266, 508, 8, 119);
        art.rect('#f6dea7', 269, 510, 3, 116);
        art.rect('#8a725344', 291, 0, 7, 1060);
      });
    }

    return frame => {
      const { time } = frame;
      const left = smooth(time, 0.26, 2.88);
      const right = smooth(time, 0.39, 3.06);
      art.background(frame, ['#f4eee1', '#d5c6b2'], 0.56);
      art.shadow(57, 0, 20, 0.2, () => pathFill(context, arch, '#e7dccd'));
      art.keep(() => {
        context.clip(arch);
        const photo = art.photo(frame);
        art.image(photo, centered(592, 267, 1045));
        if (!photo) {
          art.halo(482, 759, 463, '#fff6e5');
          art.fade(smooth(time, 1.05, 2.06), () => {
            copy.title.draw(CENTER_X, 765, ink);
            copy.names.draw(CENTER_X, 955, ink);
            copy.subtitle.draw(CENTER_X, 1042, ink);
            copy.date.draw(CENTER_X, 1123, ink);
          });
        }
        panel(-1, left);
        panel(1, right);
      });
      context.strokeStyle = '#f9f1df';
      context.lineWidth = 19;
      context.stroke(border);
      context.strokeStyle = '#9d89686f';
      context.lineWidth = 1.2;
      context.stroke(border);
      art.reveal(frame, 3.36, 4.24);
    };
  },
};

function bookRules(art: ArtPaint, width: number, y: number, height: number) {
  art.border('#b79d7b88', 1.2, 17, y + 21, width - 34, height - 42);
  art.border('#dcceb6a8', 1.1, 23, y + 27, width - 46, height - 54);
}

const storybook: ArtScene = {
  duration: 4.54,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const copy = letterCopy(context, options, 255, '우리의 작은 이야기');
    const ink = '#55483f';
    const cover = openingInk(options, '#917579');
    const coverTitle = typography(
      context,
      openingCopy(options, '우리의 작은 이야기').title,
      {
        width: 299,
        size: 57,
        maxLines: 4,
        maxHeight: 180,
        style: options.textStyle,
      }
    );

    return frame => {
      const { time } = frame;
      const turn = smooth(time, 0.22, 2.38);
      const page = art.photo(frame);
      const spread = smooth(time, 0.77, 2.33);
      const move = mix(177, 0, spread);
      const fold = Math.cos(Math.PI * turn);
      const left = 347;
      const y = 539;
      const height = 521;
      art.background(frame, ['#eee1d6', '#ceb6a4'], 0.89);
      art.halo(258, 532, 493, '#fff3e08c');
      art.keep(() => {
        context.translate(CENTER_X - move, 0);
        art.shadow(42, 8, 29, 0.29, () =>
          art.rect('#88675c', -5, y + 7, left + 13, height + 16)
        );
        art.rect('#d7bda4', 0, y + 12, left, height + 5);
        for (const offset of [0, 3, 6, 9]) {
          art.rect('#efe1ca', 0, y + offset, left - offset, height);
        }
        art.rect(
          art.grad(0, y, left, y, '#d7c2aa', '#fcf6e7', '#f6ecdc'),
          0,
          y,
          left,
          height
        );
        bookRules(art, left, y, height);
        art.fade(smooth(time, 0.58, 1.67), () => {
          if (page)
            art.image(page, { x: 36, y: y + 46, width: 276, height: 329 });
          else {
            art.border('#b3948180', 1.3, 70, y + 81, 205, 245);
            diamond(context, left / 2, y + 207, 41, '#b18d81');
          }
          copy.names.draw(left / 2, y + 415, ink, { align: 'center' });
          copy.date.draw(left / 2, y + 467, ink, { align: 'center' });
        });
        art.keep(() => {
          context.transform(
            Math.sign(fold) * Math.max(0.008, Math.abs(fold)),
            -Math.sin(turn * Math.PI) * 0.13,
            0,
            1,
            0,
            0
          );
          if (fold > 0) {
            art.shadow(24, 3, 6, 0.22, () =>
              art.rect(cover, -6, y - 5, left + 13, height + 9)
            );
            art.rect(
              art.grad(0, y, left, y + height, '#1a101930', '#fff2db21'),
              -6,
              y - 5,
              left + 13,
              height + 9
            );
            art.texture(-6, y, left + 13, height);
            bookRules(art, left, y, height);
            diamond(context, left / 2, y + 119, 21, '#eddbc1');
            coverTitle.draw(left / 2, y + 277, '#fff4e3', { align: 'center' });
          } else {
            art.shadow(25, -5, 13, 0.24, () =>
              art.rect('#f5e7d1', 0, y, left, height)
            );
            art.rect(
              art.grad(0, y, left, y, '#cebcaa', '#f7efdf', '#fcf3e7'),
              0,
              y,
              left,
              height
            );
            bookRules(art, left, y, height);
            context.translate(left, 0);
            context.scale(-1, 1);
            copy.title.draw(left / 2, y + 203, ink, { align: 'center' });
            copy.subtitle.draw(left / 2, y + 369, ink, { align: 'center' });
          }
        });
        art.rect('#6b4d3d30', -3, y + 9, 6, height);
      });
      art.reveal(frame, 3.67, 4.46);
    };
  },
};

export const invitationScenes = { waxSeal, curtain, weddingDoor, storybook };
