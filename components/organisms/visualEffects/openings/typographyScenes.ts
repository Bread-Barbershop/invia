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
  duration: 4.85,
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
      2.45
    );
    const page = centered(590, 372, 678);
    // Everything is typed at this height; the paper moves, not the type bar.
    const platen = 1018;
    const firstLine = 148;

    function roller(y: number) {
      art.shadow(26, 4, 16, 0.3, () =>
        art.rect(
          art.grad(0, y, 0, y + 92, '#6d655d', '#38332f', '#1f1c1b', '#4b4540'),
          42,
          y,
          666,
          92
        )
      );
      art.rect('#ffffff1f', 42, y + 13, 666, 3);
      for (const x of [6, 708]) {
        art.rect(
          art.grad(0, y + 12, 0, y + 80, '#8a8077', '#2b2725', '#5a524b'),
          x,
          y + 12,
          36,
          68
        );
      }
      art.rect(
        art.grad(0, y - 13, 0, y + 7, '#cfc6b9', '#8d8379'),
        96,
        y - 11,
        558,
        16
      );
      for (const x of [212, 518]) art.rect('#4a443f', x, y - 19, 20, 32);
    }

    return frame => {
      const { time } = frame;
      art.background(frame, ['#e6dfd4', '#c7bbab']);
      const typed = (time - 0.42) / typeTime;
      const finished = smooth(time, 0.42 + typeTime, 0.98 + typeTime);
      const pull = art.handoff(frame, 3.5, 4.68);
      const text = 1 - art.handoff(frame, 3.42, 3.8);
      const typing = platen - 62 - firstLine - title.feed(typed) * title.step;
      const top = mix(
        mix(typing + 74, typing, smooth(time, 0, 0.42)),
        page.y,
        finished
      );
      const sheet = { ...page, y: top };
      const release = art.handoff(frame, 3.42, 4.12);
      const below = frame.bounds.y + frame.bounds.height - platen + 120;
      const rollerY = platen + 26 + Math.max(760, below) * release;
      const paperEnd = Math.min(sheet.height, rollerY + 20 - top);
      art.shadow(46, 10, 27, 0.21, () => {
        art.rect(
          art.grad(0, top, 0, top + page.height, '#fbf9f0', '#f2eadd'),
          page.x,
          top,
          page.width,
          paperEnd
        );
      });
      art.texture(page.x, top, page.width, paperEnd);
      art.fade(text, () => {
        context.translate(0, top);
        art.line('#aba09355', 138, 84, 612, 84);
        title.type(
          145,
          firstLine,
          ink,
          typed,
          typed >= 0 && typed < 1 && time % 0.78 < 0.46
        );
        art.fade(finished, () =>
          subtitle.draw(
            145,
            firstLine + 14 + title.height + subtitle.height / 2,
            '#655449',
            { align: 'left' }
          )
        );
        art.fade(smooth(time, 2.42, 2.98), () =>
          names.draw(145, 556, ink, { align: 'left' })
        );
        art.fade(smooth(time, 2.66, 3.2), () =>
          date.draw(145, 604, '#655449', { align: 'left' })
        );
      });
      art.settle(frame, {
        sheet,
        paper: '#f7f2e7',
        grow: pull,
        ink: art.handoff(frame, 4.5, 4.78),
        // Lines of the cover arrive from the top, as if typed onto the page.
        print: (cover, area) => {
          const edge =
            area.y + (cover.height + 130) * art.handoff(frame, 3.4, 4.6);
          art.clip({ ...area, height: Math.max(0, edge - area.y) }, () =>
            art.printCover(frame, cover)
          );
          art.rect(
            art.grad(0, edge - 130, 0, edge, '#f7f2e700', '#f7f2e7'),
            area.x,
            edge - 130,
            area.width,
            130
          );
        },
      });
      if (release < 1) roller(rollerY);
    };
  },
};

const editorial: ArtScene = {
  duration: 4.5,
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
      const { time, bounds } = frame;
      art.background(frame, ['#fbf6ee', '#e7ddd5'], 0.48);
      // The two rules close over the headline, then part to show the cover.
      const close = art.handoff(frame, 2.98, 3.5);
      const part = art.handoff(frame, 3.42, 4.4);
      const upper = mix(mix(515, 795, close), bounds.y - 4, part);
      const lower = mix(
        mix(1075, 795, close),
        bounds.y + bounds.height + 4,
        part
      );
      const wide = mix(0, bounds.width / 2, part);
      art.fade(1 - close, () => {
        art.border('#73626452', 1.4, 49, 273, 652, 1059);
        art.fade(smooth(time, 0.27, 0.94), () =>
          names.draw(CENTER_X, 453, '#51464a')
        );
        art.fade(smooth(time, 1.94, 2.68), () =>
          date.draw(CENTER_X, 1141, '#51464a')
        );
      });
      const gap = { x: 0, y: upper, width: 750, height: lower - upper };
      if (!part)
        art.clip(gap, () => {
          title.draw(CENTER_X, 773, ink, { time, start: 0.52, stagger: 0.38 });
          art.fade(smooth(time, 1.69, 2.38), () =>
            subtitle.draw(CENTER_X, 1001, '#51464a')
          );
        });
      else
        art.clip({ ...gap, x: bounds.x, width: bounds.width }, () =>
          art.page(frame)
        );
      const ruleInk = close ? '#5b4b4e' : '#73626470';
      for (const [y, start] of [
        [upper, 0.06],
        [lower, 0.22],
      ])
        art.line(
          ruleInk,
          80 - wide,
          y,
          mix(81, 670, smooth(time, start, start + 1.18)) + wide,
          y,
          mix(1, 2, close)
        );
    };
  },
};

const goldenLettering: ArtScene = {
  duration: 4.6,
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
      const { time, bounds } = frame;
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

      // The same foil light crosses once more and leaves the cover behind it.
      const pass = art.handoff(frame, 3.1, 4.52);
      if (!pass) return;
      const { x, y, width, height } = bounds;
      const lean = 0.3 * height;
      const glow = 210;
      const head = mix(x - glow, x + width + lean + glow, pass);
      art.keep(() => {
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(head, y);
        context.lineTo(head - lean, y + height);
        context.lineTo(x, y + height);
        context.closePath();
        context.clip();
        art.page(frame);
      });
      art.keep(() => {
        context.transform(1, 0, -lean / height, 1, (y * lean) / height, 0);
        art.rect(
          art.grad(
            head - glow,
            0,
            head + glow,
            0,
            '#f2dca600',
            '#e9c98a8c',
            '#fff4d6',
            '#d9ae6b8c',
            '#c69b6400'
          ),
          head - glow,
          y,
          glow * 2,
          height
        );
      });
    };
  },
};

/** Break a vertical letter between words; only a word longer than a line splits. */
export function verticalColumns(text: string) {
  const limit =
    graphemes(text.replace(/\s+/g, ' ').trim()).length <= 18 ? 9 : 11;
  const columns: string[][] = [];
  let column: string[] = [];
  for (const word of text.trim().split(/\s+/)) {
    let letters = graphemes(word);
    if (column.length && column.length + 1 + letters.length <= limit) {
      column.push(' ', ...letters);
      continue;
    }
    if (column.length) columns.push(column);
    for (; letters.length > limit; letters = letters.slice(limit))
      columns.push(letters.slice(0, limit));
    column = letters;
  }
  if (column.length) columns.push(column);
  return columns;
}

const verticalLetter: ArtScene = {
  duration: 4.85,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const ink = options.textStyle?.color || openingInk(options, '#533c33');
    const copy = openingCopy(options, '좋은 날 소중한 분을 모시고 싶습니다');
    const columns = verticalColumns(copy.title);
    const rows = Math.max(...columns.map(column => column.length));
    const preferredSize = clamp(options.textStyle?.fontSize ?? 47, 27, 59);
    const pitch = Math.min(
      53,
      preferredSize * (options.textStyle?.lineHeight ?? 1.24)
    );
    const columnPitch = Math.min(82, 479 / Math.max(1, columns.length - 1));
    const size = Math.min(preferredSize, pitch * 0.88, columnPitch * 0.9);
    const firstX = CENTER_X + ((columns.length - 1) * columnPitch) / 2;
    const top = 764 - ((rows - 1) * pitch) / 2;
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
      const text = 1 - art.handoff(frame, 3.48, 3.86);
      context.save();
      context.globalAlpha *= text;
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
      context.restore();
      art.settle(frame, {
        sheet: { x: 85, y: 286, width: 580, height: 1052 },
        paper: '#f7f0df',
        grow: art.handoff(frame, 3.56, 4.7),
        ink: art.handoff(frame, 4.5, 4.78),
        // Printed the way the letter reads: from the right edge to the left.
        print: (cover, area) => {
          const soft = 150;
          const edge =
            area.x +
            area.width -
            (area.width + soft) * art.handoff(frame, 3.46, 4.6);
          const right = area.x + area.width;
          art.clip({ ...area, x: edge, width: right - edge }, () =>
            art.printCover(frame, cover)
          );
          art.rect(
            art.grad(edge, 0, edge + soft, 0, '#f7f0df', '#f7f0df00'),
            edge,
            area.y,
            soft,
            area.height
          );
        },
      });
    };
  },
};

export const typographyScenes = {
  typewriter,
  editorial,
  goldenLettering,
  verticalLetter,
};
