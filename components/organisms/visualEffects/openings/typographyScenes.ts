import {
  MONO,
  SERIF,
  centered,
  createOpeningArt,
  diamond,
  graphemes,
  openingCopy,
  openingInk,
  openingLabels,
  typography,
  type ArtScene,
} from './openingArt';
import { CENTER_X, clamp, mix, smooth } from './scene';

const typewriter: ArtScene = {
  duration: 4.45,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = openingInk(options, '#473f3a');
    const copy = openingCopy(options, '당신을 초대하는 편지');
    const title = typography(context, copy.title, {
      width: 470,
      size: 47,
      maxLines: 4,
      maxHeight: 242,
      family: MONO,
      lineHeight: 1.42,
      style: options.textStyle,
    });
    const subtitle = typography(context, copy.subtitle, {
      width: 470,
      size: 25,
      family: MONO,
    });
    const { names, date } = openingLabels(context, options, 450);
    const typeTime = clamp(
      ((options.textStyle?.characterInterval ?? 57) * title.count) / 1000,
      1.05,
      2.57
    );
    const page = centered(590, 441, 708);

    return frame => {
      const { time } = frame;
      art.background(frame, ['#e6dfd4', '#c7bbab']);
      art.keep(() => {
        context.translate(0, mix(14, 0, smooth(time, 0.06, 0.7)));
        art.shadow(46, 10, 27, 0.21, () => {
          art.rect(
            art.grad(0, page.y, 0, page.y + page.height, '#fbf9f0', '#f2eadd'),
            page.x,
            page.y,
            page.width,
            page.height
          );
        });
        art.texture(page.x, page.y, page.width, page.height);
        art.border(
          '#a6978133',
          1.2,
          page.x + 14,
          page.y + 14,
          page.width - 28,
          page.height - 28
        );
        art.line('#aba09355', 138, 538, 612, 538);
        art.line('#b8999466', 131, 539, 131, 1005);
        const type = (time - 0.56) / typeTime;
        const cursor = type >= 0 && type < 1 && time % 0.78 < 0.46;
        title.type(145, 620, ink, type, cursor);
        const subtitleY = 634 + title.height + subtitle.height / 2;
        art.fade(smooth(time, 0.59 + typeTime, 1.08 + typeTime), () => {
          subtitle.draw(145, subtitleY, '#655449', { align: 'left' });
        });
        art.fade(smooth(time, 2.48, 3.16), () =>
          names.draw(145, 1025, ink, { align: 'left' })
        );
        art.fade(smooth(time, 2.78, 3.42), () =>
          date.draw(145, 1074, '#655449', { align: 'left' })
        );
      });
      art.reveal(frame, 3.56, 4.38);
    };
  },
};

const editorial: ArtScene = {
  duration: 4.25,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = openingInk(options, '#211e21');
    const copy = openingCopy(options, '우리의 가장\n아름다운 시작');
    const title = typography(context, copy.title, {
      width: 586,
      size: 111,
      maxLines: 3,
      maxHeight: 334,
      weight: 400,
      lineHeight: 1.02,
      style: options.textStyle,
    });
    const subtitle = typography(context, copy.subtitle, {
      width: 540,
      size: 30,
      maxLines: 2,
    });
    const { names, date } = openingLabels(context, options);
    return frame => {
      const { time } = frame;
      art.background(frame, ['#fbf6ee', '#e7ddd5'], 0.48);
      art.border('#73626452', 1.4, 49, 273, 652, 1059);
      art.line(
        '#73626470',
        80,
        515,
        mix(81, 670, smooth(time, 0.06, 1.27)),
        515
      );
      art.line(
        '#73626470',
        80,
        1075,
        mix(81, 670, smooth(time, 0.22, 1.36)),
        1075
      );
      art.fade(smooth(time, 0.27, 0.94), () =>
        names.draw(CENTER_X, 453, '#51464a')
      );
      title.draw(CENTER_X, 773, ink, { time, start: 0.52, stagger: 0.38 });
      art.fade(smooth(time, 1.69, 2.38), () =>
        subtitle.draw(CENTER_X, 1001, '#51464a')
      );
      art.fade(smooth(time, 1.94, 2.68), () =>
        date.draw(CENTER_X, 1141, '#51464a')
      );
      art.reveal(frame, 3.37, 4.17);
    };
  },
};

const goldenLettering: ArtScene = {
  duration: 4.18,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const metal = options.textStyle?.color || openingInk(options, '#c69b64');
    const copy = openingCopy(options, '그날의 온기를\n당신과 나누고 싶어요');
    const title = typography(context, copy.title, {
      width: 574,
      size: 87,
      maxLines: 4,
      maxHeight: 278,
      weight: 500,
      style: { ...options.textStyle, color: undefined },
    });
    const subtitle = typography(context, copy.subtitle, {
      width: 535,
      size: 29,
      maxLines: 2,
    });
    const { names, date } = openingLabels(context, options);
    return frame => {
      const { time } = frame;
      art.background(frame, ['#4a3838', '#211d23'], 0.9);
      art.halo(231, 548, 465, '#b67b6230');
      art.border('#d0a76e59', 1.2, 59, 275, 632, 1065);
      art.border('#d0a76e31', 1, 71, 287, 608, 1041);
      const sweep = mix(-440, 900, smooth(time, 0.9, 3.3));
      const foil = art.grad(
        sweep - 220,
        440,
        sweep + 220,
        850,
        metal,
        '#f2dca6',
        metal
      );
      art.fade(smooth(time, 0.22, 1.28), () => {
        diamond(context, CENTER_X, 493, 13, metal);
        art.line('#d2b48776', 233, 493, 343, 493);
        art.line('#d2b48776', 407, 493, 517, 493);
        if (
          !options.textStyle?.entrance ||
          options.textStyle.entrance === 'scene'
        )
          title.draw(CENTER_X, 776, foil);
        else title.draw(CENTER_X, 776, foil, { time, start: 0.34 });
      });
      const lower = Math.max(1014, 808 + title.height / 2);
      art.fade(smooth(time, 1.24, 1.98), () =>
        subtitle.draw(CENTER_X, lower, '#eedcc8')
      );
      art.fade(smooth(time, 1.58, 2.33), () =>
        names.draw(CENTER_X, lower + 82, '#eedcc8')
      );
      art.fade(smooth(time, 1.9, 2.72), () =>
        date.draw(CENTER_X, lower + 138, '#dbc9b6')
      );
      art.reveal(frame, 3.35, 4.1);
    };
  },
};

const verticalLetter: ArtScene = {
  duration: 4.58,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = options.textStyle?.color || openingInk(options, '#533c33');
    const copy = openingCopy(options, '좋은 날 소중한 분을 모시고 싶습니다');
    const letters = graphemes(copy.title.replace(/\s+/g, ' ').trim());
    const rows = letters.length <= 18 ? 9 : 11;
    const columns = Array.from(
      { length: Math.ceil(letters.length / rows) },
      (_, index) => letters.slice(index * rows, (index + 1) * rows)
    );
    const preferredSize = clamp(options.textStyle?.fontSize ?? 47, 27, 59);
    const pitch = Math.min(
      53,
      preferredSize * (options.textStyle?.lineHeight ?? 1.24)
    );
    const columnPitch = Math.min(82, 479 / Math.max(1, columns.length - 1));
    const size = Math.min(preferredSize, pitch * 0.88, columnPitch * 0.9);
    const firstX = CENTER_X + ((columns.length - 1) * columnPitch) / 2;
    const top = 764 - ((Math.min(rows, letters.length) - 1) * pitch) / 2;
    const { names, date } = openingLabels(context, options, 490);
    const subtitle = typography(context, copy.subtitle, {
      width: 510,
      size: 25,
    });
    const family = options.textStyle?.fontFamily
      ? '"' + options.textStyle.fontFamily.replace(/["\\]/g, '') + '", ' + SERIF
      : SERIF;
    return frame => {
      const { time } = frame;
      art.background(frame, ['#eadfce', '#d8c3aa'], 0.87);
      art.shadow(34, 10, 20, 0.17, () =>
        art.rect('#f7f0df', 85, 286, 580, 1052)
      );
      art.texture(85, 286, 580, 1052);
      art.border('#967a5a59', 1.3, 102, 304, 546, 1016);
      art.line('#a87c6451', 126, 355, 126, 1265);
      art.line('#a87c6451', 624, 355, 624, 1265);
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = '500 ' + size + 'px ' + family;
      columns.forEach((column, index) => {
        const begin =
          0.33 + index * Math.min(0.46, 1.67 / Math.max(1, columns.length));
        const show = smooth(time, begin, begin + 1.23);
        if (!show) return;
        const x = firstX - columnPitch * index;
        art.keep(() => {
          if (options.textStyle?.entrance !== 'fade') {
            context.beginPath();
            context.rect(
              x - size * 0.6,
              top - pitch / 2,
              size * 1.2,
              pitch * column.length * show
            );
            context.clip();
          }
          context.globalAlpha *= smooth(time, begin, begin + 0.65);
          context.fillStyle = ink;
          column.forEach((letter, row) =>
            context.fillText(letter, x, top + row * pitch)
          );
        });
      });
      art.fade(smooth(time, 1.93, 2.62), () => {
        art.rect('#9b543d', 143, 1057, 49, 51);
        art.border('#f3c2a6', 1.2, 149, 1063, 37, 39);
        diamond(context, 167.5, 1082.5, 10, '#f4dbc5');
      });
      art.fade(smooth(time, 2.09, 2.8), () =>
        subtitle.draw(CENTER_X, 1138, ink)
      );
      art.fade(smooth(time, 2.38, 3.03), () => names.draw(CENTER_X, 1199, ink));
      art.fade(smooth(time, 2.63, 3.29), () =>
        date.draw(CENTER_X, 1251, '#745e4e')
      );
      art.reveal(frame, 3.73, 4.5);
    };
  },
};

export const typographyScenes = {
  typewriter,
  editorial,
  goldenLettering,
  verticalLetter,
};
