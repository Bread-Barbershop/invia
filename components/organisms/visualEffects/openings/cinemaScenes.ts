import {
  SANS,
  centered,
  createOpeningArt,
  diamond,
  graphemes,
  openingCopy,
  openingInk,
  openingLabels,
  typography,
  type Artwork,
  type ArtScene,
} from './openingArt';
import { CENTER_X, clamp, getPublicPhoto, mix, smooth } from './scene';

const filmProjector: ArtScene = {
  duration: 4.55,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const cream = openingInk(options, '#eee0c8');
    const copy = openingCopy(options, '소중한 순간을\n당신과 함께');
    const title = typography(context, copy.title, {
      width: 490,
      size: 63,
      maxLines: 3,
      maxHeight: 150,
      style: options.textStyle,
    });
    const subtitle = typography(context, copy.subtitle, {
      width: 450,
      size: 26,
    });
    const { names, date } = openingLabels(context, options, 470);
    const window = centered(534, 346, 755);
    const countdown = options.filmCountdown !== false;

    function leader(time: number) {
      const cue = clamp((time - 0.22) / 1.45);
      const number = Math.max(1, 3 - Math.floor(cue * 3));
      art.rect('#b09f87', window.x, window.y, window.width, window.height);
      context.fillStyle = '#e1d2b879';
      context.beginPath();
      context.moveTo(CENTER_X, 706);
      context.arc(
        CENTER_X,
        706,
        342,
        -Math.PI / 2,
        -Math.PI / 2 + 2 * Math.PI * ((cue * 3) % 1)
      );
      context.closePath();
      context.fill();
      for (const radius of [149, 172]) {
        context.beginPath();
        context.arc(CENTER_X, 706, radius, 0, 2 * Math.PI);
        context.strokeStyle = '#5b463b';
        context.stroke();
      }
      context.fillStyle = '#332a28';
      context.font = '500 180px Georgia, serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(String(number), CENTER_X, 710);
    }

    return frame => {
      const { time } = frame;
      const advance = smooth(
        time,
        countdown ? 1.28 : 0.14,
        countdown ? 2.18 : 0.96
      );
      art.background(frame, ['#242124', '#111115'], 0.48);
      art.halo(529, 593, 570, '#b45b2f2b');
      art.keep(() => {
        context.translate(0, mix(78, 0, smooth(time, 0.04, 0.77)));
        art.rect('#221c1d', 56, 318, 638, 811);
        art.border('#7a614d', 1.5, 62, 324, 626, 799);
        for (let y = 353; y < 1109; y += 68) {
          art.rect('#b09b7c', 68, y, 29, 15);
          art.rect('#b09b7c', 653, y, 29, 15);
        }
        art.clip(window, () => {
          if (countdown) art.fade(1 - advance, () => leader(time));
          art.fade(advance, () => {
            const photo = art.photo(frame);
            if (photo) {
              art.image(photo, window);
              art.rect(
                art.grad(
                  0,
                  703,
                  0,
                  1078,
                  '#1b121300',
                  '#211825b5',
                  '#1b1213ed'
                ),
                window.x,
                740,
                window.width,
                363
              );
            } else {
              art.rect(
                art.grad(0, 369, 750, 996, '#33282a', '#71604f'),
                window.x,
                window.y,
                window.width,
                window.height
              );
            }
            title.draw(CENTER_X, photo ? 931 : 725, cream, {
              time,
              start: countdown ? 2.02 : 1.02,
              stagger: 0.17,
            });
            art.fade(smooth(time, 2.49, 3.24), () =>
              subtitle.draw(CENTER_X, photo ? 1041 : 884, '#f6e7d0')
            );
          });
          art.fade(0.37 - 0.29 * advance, () =>
            art.texture(window.x, window.y, window.width, window.height)
          );
          art.fade(
            smooth(time, 1.47, 2.1) * (1 - smooth(time, 2.11, 2.75)) * 0.3,
            () => {
              art.halo(
                mix(691, 543, smooth(time, 1.48, 2.55)),
                784,
                365,
                '#fab56cc9'
              );
            }
          );
        });
        art.border(
          '#d4ab754c',
          1.1,
          window.x,
          window.y,
          window.width,
          window.height
        );
      });
      art.fade(smooth(time, 2.4, 3.14), () =>
        names.draw(CENTER_X, 1189, cream)
      );
      art.fade(smooth(time, 2.78, 3.46), () =>
        date.draw(CENTER_X, 1244, '#d8c5a9')
      );
      art.reveal(frame, 3.74, 4.47);
    };
  },
};

const cinematic: ArtScene = {
  duration: 4.48,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const copy = openingCopy(options, '우리의 가장 아름다운 시작');
    const authored = options.message?.trim();
    const namesAsTitle = !authored && !!copy.names;
    const pairs = options.posterNames?.map(name => name.trim()).filter(Boolean);
    const compactPair =
      namesAsTitle &&
      pairs?.length === 2 &&
      graphemes(pairs.join('')).length <= 18;
    const stacked = namesAsTitle && pairs?.length === 2 && !compactPair;
    const first =
      authored || (stacked ? pairs.join('\n&\n') : copy.names) || copy.title;
    const ink = openingInk(options, '#fff1db');
    const title = typography(context, first, {
      width: 602,
      size: 106,
      maxLines: compactPair ? 1 : 5,
      maxHeight: 324,
      weight: 400,
      style: options.textStyle,
    });
    const label = typography(
      context,
      first !== copy.title ? copy.title : undefined,
      { width: 560, size: 31, family: SANS, weight: 400 }
    );
    const subtitle = typography(context, copy.subtitle, {
      width: 555,
      size: 28,
      maxLines: 2,
    });
    const { names, date } = openingLabels(context, options, 553);

    return frame => {
      const { time } = frame;
      const image = art.photo(frame);
      art.background(frame, ['#302830', '#191c22'], 0.19);
      art.halo(361, 721, 640, '#8d685d51');
      if (image) {
        art.fade(smooth(time, 2.35, 3.68) * 0.59, () => {
          art.image(
            image,
            centered(750, mix(317, 260, smooth(time, 2.35, 4.1)), 1090)
          );
          art.rect(
            art.grad(0, 228, 0, 1394, '#25232a55', '#1816217d', '#191c22'),
            0,
            200,
            750,
            1210
          );
        });
      }
      const rule = smooth(time, 0.13, 1.22);
      art.line(
        '#d8b998a1',
        CENTER_X - 112 * rule,
        526,
        CENTER_X + 112 * rule,
        526
      );
      art.fade(smooth(time, 0.34, 1.01), () =>
        diamond(context, CENTER_X, 526, 8, '#ebcaa0')
      );
      art.fade(smooth(time, 0.46, 1.28), () =>
        label.draw(CENTER_X, 602, '#d8c4b1')
      );
      title.draw(CENTER_X, 803, ink, { time, start: 0.73, stagger: 0.27 });
      const footer = Math.max(1072, 832 + title.height / 2);
      art.fade(smooth(time, 1.88, 2.72), () =>
        subtitle.draw(CENTER_X, footer, '#ead5c0')
      );
      if (!namesAsTitle)
        art.fade(smooth(time, 2.07, 2.76), () =>
          names.draw(CENTER_X, footer + 55, ink)
        );
      art.fade(smooth(time, 2.19, 3.01), () =>
        date.draw(CENTER_X, footer + 110, '#dec8b3')
      );
      art.reveal(frame, 3.62, 4.4);
    };
  },
};

const memoryCollage: ArtScene = {
  duration: 4.64,
  createScene(context, options) {
    const art = createOpeningArt(context, options);
    const copy = openingCopy(options, '함께 쌓아온 순간들');
    const ink = openingInk(options, '#56443c');
    const title = typography(context, copy.title, {
      width: 567,
      size: 52,
      maxLines: 3,
      maxHeight: 126,
      style: options.textStyle,
    });
    const subtitle = typography(context, copy.subtitle, {
      width: 515,
      size: 28,
    });
    const { names, date } = openingLabels(context, options, 530);
    const tiles = [
      { x: 236, y: 719, angle: -0.102, width: 276, height: 340, start: 0.12 },
      { x: 519, y: 839, angle: 0.116, width: 270, height: 302, start: 0.57 },
      { x: 376, y: 770, angle: -0.029, width: 325, height: 383, start: 1.18 },
    ];

    function card(
      artwork: Artwork | null,
      width: number,
      height: number,
      index: number
    ) {
      art.shadow(28, 7, 18, 0.25, () =>
        art.rect('#fff8ec', -width / 2, -height / 2, width, height)
      );
      const imageBounds = {
        x: -width / 2 + 12,
        y: -height / 2 + 12,
        width: width - 24,
        height: height - 53,
      };
      if (artwork) art.image(artwork, imageBounds);
      else {
        art.rect(
          art.grad(0, 0, width, height, '#bd9e8f', '#e5cbb9'),
          imageBounds.x,
          imageBounds.y,
          imageBounds.width,
          imageBounds.height
        );
        context.beginPath();
        context.ellipse(
          0,
          -24,
          width * 0.27,
          height * 0.26,
          Math.PI / 5,
          0,
          2 * Math.PI
        );
        context.strokeStyle = '#fff3dc91';
        context.lineWidth = 1.2;
        context.stroke();
        diamond(context, 0, -24, index === 1 ? 24 : 43, '#fff3dbba');
      }
      art.texture(-width / 2, -height / 2, width, height);
      if (index !== 2) art.rect('#d4af7f7a', -34, -height / 2 - 13, 68, 26);
    }

    return frame => {
      const { time } = frame;
      art.background(frame, ['#f3e9dc', '#d4bbab'], 0.76);
      const lead = art.photo(frame);
      const alternatives: Artwork[] = [];
      const seen = new Set(lead ? [lead.image.src] : []);
      for (const image of frame.photos ?? []) {
        if (seen.has(image.src)) continue;
        const candidate = getPublicPhoto(null, image);
        if (candidate) alternatives.push(candidate);
        seen.add(image.src);
        if (alternatives.length >= 3) break;
      }
      const images = lead
        ? [alternatives[0], alternatives[1], lead]
        : [alternatives[1], alternatives[2], alternatives[0]];
      const cover = smooth(time, 2.98, 4.15);
      tiles.forEach((tile, index) => {
        if (!images[index] && index !== 2) return;
        const progress = smooth(
          time,
          tile.start,
          tile.start + (index === 2 ? 1.18 : 1.0)
        );
        const width = index === 2 ? mix(tile.width, 454, cover) : tile.width;
        const height = index === 2 ? mix(tile.height, 570, cover) : tile.height;
        const opacity =
          progress * (index === 2 ? 1 : 1 - smooth(time, 3.1, 3.98));
        art.fade(opacity, () => {
          context.translate(
            tile.x + (index - 1) * (1 - progress) * 62,
            tile.y + (1 - progress) * 97
          );
          context.rotate(
            tile.angle * (index === 2 ? 1 - cover : 1) + (1 - progress) * 0.08
          );
          const scale = mix(0.93, 1, progress);
          context.scale(scale, scale);
          card(images[index] ?? null, width, height, index);
        });
      });
      art.fade(smooth(time, 1.79, 2.49) * (1 - smooth(time, 3.7, 4.3)), () => {
        title.draw(CENTER_X, 363, ink);
        subtitle.draw(CENTER_X, 469, ink);
        names.draw(CENTER_X, 1112, ink);
        date.draw(CENTER_X, 1167, '#745c4e');
      });
      art.reveal(frame, 3.8, 4.56);
    };
  },
};

export const cinemaScenes = { filmProjector, cinematic, memoryCollage };
