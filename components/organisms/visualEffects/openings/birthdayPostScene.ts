import {
  INVITATION_STAMP_PHOTO_HEIGHT,
  INVITATION_STAMP_PHOTO_WIDTH,
} from '@/shared/utils/invitationOpenings';

import {
  PAPER_BOUNDS,
  PAPER_CENTER,
  PAPER_HEIGHT,
  PAPER_WIDTH,
  createPaperScene,
  drawPosterSlice,
  matchesGalleryPoster,
  paperDate,
} from './paperScene';
import {
  HEIGHT,
  WIDTH,
  clamp,
  createInscription,
  drawPoster,
  drawPublicPhoto,
  getPublicPhoto,
  mix,
  parseHex,
  smooth,
  type OpeningSceneFactory,
  type SceneBounds,
} from './scene';

export const BIRTHDAY_POST_DURATION = 4.45;

const ENVELOPE_WIDTH = 462;
const ENVELOPE_HEIGHT = 332;
const GALLERY_POSTER = '/templates/thumbnails/firstBirthday_09.webp';
const POSTER_DESIGN = { x: 0, y: 0, width: WIDTH, height: HEIGHT };
const STAMP_PHOTO = {
  x: 5,
  y: 5,
  width: INVITATION_STAMP_PHOTO_WIDTH,
  height: INVITATION_STAMP_PHOTO_HEIGHT,
};
const serif = '"Noto Serif KR", "Batang", Georgia, serif';
const MAIL_HEADINGS = new Map([
  ['firstBirthday', 'FIRST BIRTHDAY'],
  ['wedding', 'WEDDING POST'],
  ['birthday', 'BIRTHDAY POST'],
  ['bridalShower', 'BRIDAL SHOWER'],
  ['yearEnd', 'SEASON’S GREETINGS'],
]);

export const createBirthdayPostScene: OpeningSceneFactory = (
  context,
  options
) => {
  const { keep, fade, rect, grad, shadow, texture, frame, fill } =
    createPaperScene(context);
  const flapPath = new Path2D(
    'M0 0 H462 Q462 10 450 20 L252 183 Q230 202 208 183 L12 20 Q0 10 0 0 Z'
  );
  const pocketSides = new Path2D('M0 0 L250 187 L462 0 V332 H0 Z');
  const pocketBottom = new Path2D(
    'M0 332 L211 159 Q231 141 251 159 L462 332 Z'
  );
  const stampCut = new Path2D();
  stampCut.rect(0, 0, 108, 112);
  for (let offset = 4; offset < 108; offset += 7) {
    for (const y of [0, 112]) {
      stampCut.moveTo(offset + 1.65, y);
      stampCut.arc(offset, y, 1.65, 0, 2 * Math.PI);
    }
  }
  for (let offset = 4; offset < 112; offset += 7) {
    for (const x of [0, 108]) {
      stampCut.moveTo(x + 1.65, offset);
      stampCut.arc(x, offset, 1.65, 0, 2 * Math.PI);
    }
  }
  const postmark =
    parseHex(options.color) && options.color ? options.color : '#a84736';
  const firstBirthday = options.posterEventType === 'firstBirthday';
  const heading =
    MAIL_HEADINGS.get(options.posterEventType ?? '') ?? 'AIR MAIL';
  const stampOrnament = new Path2D(
    'M54 31 C57 46 64 53 79 57 C64 61 57 68 54 83 C51 68 44 61 29 57 C44 53 51 46 54 31 Z'
  );
  const date = paperDate(options.posterDate);
  const names = options.posterNames?.map(name => name.trim()).filter(Boolean);
  const posterTitle = options.posterTitle?.trim();
  const hasAddressee = Boolean(names?.length || posterTitle);
  const occasion =
    options.posterOccasion?.trim().replace(/\s+/g, ' ') ||
    (firstBirthday ? '첫돌에 초대합니다' : '초대합니다');
  const message = options.message?.trim().replace(/\s+/g, ' ');
  const address = createInscription(context, {
    text: hasAddressee
      ? message || occasion
      : message === occasion
        ? undefined
        : message,
    width: 332,
    size: 24,
    weight: 500,
    color: '#53372e',
    preferredLines: 4,
    maxHeight: 76,
    wrapWords: true,
  });
  const combineNames =
    names?.length === 2 && names.every(name => /^[가-힣]{1,4}$/.test(name));
  const nameCopy = combineNames
    ? [names.join(' · ')]
    : names?.length
      ? names
      : [posterTitle || occasion];
  const addressees = nameCopy.map(text =>
    createInscription(context, {
      text,
      width: 260,
      size: hasAddressee ? 32 : 42,
      color: '#563830',
      preferredLines: combineNames ? 1 : 2,
      maxHeight: hasAddressee ? 62 : 78,
      wrapWords: true,
    })
  );
  const nameGap = 8;
  const namesHeight =
    addressees.reduce((height, name) => height + name.height, 0) +
    (addressees.length - 1) * nameGap;
  const footerDate = date
    ? options.posterDate?.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1. $2. $3.')
    : options.posterDate;
  const dateLabel = createInscription(context, {
    text: footerDate,
    width: 172,
    size: 17,
    weight: 500,
    color: '#563830',
    maxHeight: 48,
    wrapWords: true,
  });

  function drawAddressees(x: number, y: number) {
    let top = y - namesHeight / 2;
    for (const name of addressees) {
      name.draw(x, top + name.height / 2);
      top += name.height + nameGap;
    }
  }

  function texturedFill(path: Path2D, color: string | CanvasGradient) {
    fill(path, color);
    keep(() => {
      context.clip(path);
      texture(0, 0, ENVELOPE_WIDTH, ENVELOPE_HEIGHT);
    });
  }

  function drawFlap(flap: number) {
    keep(() => {
      context.scale(1, Math.cos(Math.PI * flap));
      const color =
        flap >= 0.5
          ? grad(0, 0, 0, 189, '#d4bea1', '#eadabe', '#f9eedb')
          : grad(0, 0, 0, 190, '#fff7e9', '#f9ecd5');
      shadow(9 + 10 * Math.sin(Math.PI * flap), 1, 3, 0.24, () =>
        fill(flapPath, color)
      );
      texturedFill(flapPath, color);
    });
  }

  function drawPostmark(sample: boolean) {
    keep(() => {
      context.translate(sample ? 281 : 345, sample ? 129 : 148);
      context.rotate(-0.27);
      context.strokeStyle = postmark;
      context.fillStyle = postmark;
      context.globalAlpha *= 0.84;
      context.lineWidth = 1.55;
      for (const radius of [41, 37.5]) {
        context.beginPath();
        context.arc(0, 0, radius, 0, 2 * Math.PI);
        context.stroke();
      }
      context.textAlign = 'center';
      context.font = '13px Georgia, serif';
      context.fillText(sample ? 'SEOUL' : 'INVIA', 0, -13);
      if (date) {
        context.font = '17px Georgia, serif';
        context.fillText(date.month + '.' + date.day, 0, 5);
        context.font = '13px Georgia, serif';
        context.fillText(date.year, 0, 23);
      } else {
        context.fillText(firstBirthday ? '1ST' : 'POST', 0, 11);
      }
      for (let y = -18; y < 22; y += 10) {
        context.beginPath();
        context.moveTo(44, y);
        context.bezierCurveTo(63, y - 12, 77, y + 11, 94, y);
        context.stroke();
      }
    });
  }

  function drawAirmailStrip(top: number) {
    keep(() => {
      context.beginPath();
      context.rect(0, top, ENVELOPE_WIDTH, 10);
      context.clip();
      for (let x = -16; x < ENVELOPE_WIDTH; x += 35) {
        const stripe = new Path2D();
        stripe.moveTo(x, top + 10);
        stripe.lineTo(x + 19, top + 10);
        stripe.lineTo(x + 29, top);
        stripe.lineTo(x + 10, top);
        stripe.closePath();
        fill(stripe, x % 2 ? '#ad5b49' : '#c6965c');
      }
    });
  }

  function samplePart(
    poster: HTMLImageElement,
    source: SceneBounds,
    x: number,
    y: number,
    width: number
  ) {
    drawPosterSlice(
      context,
      poster,
      source,
      { x, y, width, height: (source.height * width) / source.width },
      POSTER_DESIGN
    );
  }

  function drawFront(
    poster: HTMLImageElement | null,
    stamp: ReturnType<typeof getPublicPhoto>
  ) {
    const sample =
      options.galleryPreview &&
      !options.message &&
      poster &&
      matchesGalleryPoster(poster, GALLERY_POSTER)
        ? poster
        : null;
    if (sample) {
      samplePart(sample, { x: 0, y: 0, width: 750, height: 18 }, 0, 0, 462);
      samplePart(
        sample,
        { x: 0, y: 1606, width: 750, height: 18 },
        0,
        321,
        462
      );
      samplePart(sample, { x: 42, y: 70, width: 327, height: 35 }, 26, 34, 191);
      samplePart(
        sample,
        { x: 42, y: 144, width: 470, height: 111 },
        26,
        62,
        191
      );
      samplePart(
        sample,
        { x: 183, y: 305, width: 370, height: 48 },
        92,
        201,
        302
      );
      samplePart(
        sample,
        { x: 45, y: 1367, width: 244, height: 49 },
        319,
        268,
        116
      );
    } else {
      drawAirmailStrip(0);
      drawAirmailStrip(322);
      context.fillStyle = postmark;
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      context.font = '500 14px ' + serif;
      context.fillText(heading, 26, 41);
      drawAddressees(156, 119);
      address.draw(231, 224);
      dateLabel.draw(345, 294);
    }
    keep(() => {
      context.translate(331, 25);
      context.rotate(0.08);
      context.strokeStyle = '#a97c5766';
      context.fillStyle = '#fffaf0';
      shadow(3, 1, 2, 0.33, () => context.fill(stampCut, 'evenodd'));
      context.clip(stampCut, 'evenodd');
      const { x, y, width, height } = STAMP_PHOTO;
      if (stamp) {
        drawPublicPhoto(context, stamp, x, y, width, height);
      } else {
        rect('#dfc6a8', x, y, width, height);
        context.strokeRect(9, 9, 90, 94);
        if (firstBirthday) {
          context.textAlign = 'center';
          context.textBaseline = 'middle';
          context.font = '29px Georgia, serif';
          context.fillStyle = postmark;
          context.fillText('1', 54, 57);
        } else {
          context.strokeStyle = postmark;
          context.lineWidth = 1.1;
          context.beginPath();
          context.arc(54, 57, 33, 0, 2 * Math.PI);
          context.stroke();
          context.stroke(stampOrnament);
        }
      }
    });
    drawPostmark(Boolean(sample));
    texture(0, 0, ENVELOPE_WIDTH, ENVELOPE_HEIGHT);
  }

  return current => {
    const { time, poster, photo } = current;
    const artwork = getPublicPhoto(poster, photo, options.posterPhotoCrop);
    const stamp = getPublicPhoto(poster, null, options.stampCrop) ?? artwork;
    const turn = smooth(time, 0.1, 1.08);
    const flap = smooth(time, 0.96, 1.86);
    const slide = smooth(time, 1.51, 2.73);
    const unfold = smooth(time, 2.38, 3.72);
    const zoom = smooth(time, 3.43, BIRTHDAY_POST_DURATION);
    const turnArc = Math.sin(Math.PI * turn);
    const angle = mix(-0.056, 0, turn) + 0.044 * slide;
    const top = 428 + 1030 * smooth(time, 1.99, 3.18) - 31 * turnArc;
    const envelopeCenter = top + ENVELOPE_HEIGHT / 2;
    const envelopeVisible = time < 3.2;

    function envelope(draw: () => void) {
      keep(() => {
        context.translate(PAPER_CENTER, envelopeCenter);
        context.rotate(angle);
        context.transform(
          Math.max(0.006, Math.abs(Math.cos(Math.PI * turn))),
          -0.07 * Math.sin(2 * Math.PI * turn),
          0,
          1 + 0.06 * turnArc,
          0,
          0
        );
        context.translate(-ENVELOPE_WIDTH / 2, -ENVELOPE_HEIGHT / 2);
        draw();
      });
    }

    function letter() {
      const width = mix(427, PAPER_WIDTH, zoom);
      const height = (width * PAPER_HEIGHT) / PAPER_WIDTH;
      const openHeight = height * (0.25 + 0.75 * unfold);
      const y = mix(mix(449, 300, slide) - 153 * unfold, 0, zoom);
      context.translate(-width / 2, y);
      const stock = () => rect('#fff4df', 0, 0, width, openHeight);
      shadow(20, 6, 14, 0.19 * (1 - zoom), stock);
      keep(() => {
        context.beginPath();
        context.rect(0, 0, width, openHeight);
        context.clip();
        // Reveal additional paper with a moving fold. The printed image keeps
        // the same aspect ratio throughout the exposure and cover hand-off.
        if (poster) {
          drawPoster(context, poster, { ...PAPER_BOUNDS, width, height });
        } else {
          context.scale(width / PAPER_WIDTH, width / PAPER_WIDTH);
          address.draw(PAPER_CENTER, hasAddressee ? 160 : 283);
          drawAddressees(PAPER_CENTER, hasAddressee ? 283 : 160);
          if (artwork) drawPublicPhoto(context, artwork, 85, 355, 393, 410);
          dateLabel.draw(PAPER_CENTER, 900);
        }
      });
      const band = 13 + 28 * Math.sin(Math.PI * unfold);
      const edge = openHeight - band;
      fade(1 - smooth(unfold, 0.84, 1), () => {
        rect(
          grad(0, edge, 0, openHeight, '#fff9f100', '#fff9f12e', '#54381e47'),
          0,
          edge,
          width,
          band
        );
      });
    }

    frame(current, ({ x, y, width, height }) => {
      rect(
        grad(0, 0, PAPER_WIDTH, PAPER_HEIGHT, '#f2eadc', '#e8dbca'),
        x,
        y,
        width,
        height
      );
      texture(x, y, width, height);
      const envelopeScale = clamp((0.8 * width) / ENVELOPE_WIDTH, 1, 1.55);
      const scale = mix(envelopeScale, 1, smooth(time, 1.5, 3));
      if (scale > 1) {
        context.translate(PAPER_CENTER, envelopeCenter);
        context.scale(scale, scale);
        context.translate(-PAPER_CENTER, -envelopeCenter);
      }
      if (envelopeVisible) {
        envelope(() => {
          shadow(31 + 22 * turnArc, 9, 20, 0.2, () =>
            rect('#f9edda', 0, 0, ENVELOPE_WIDTH, ENVELOPE_HEIGHT)
          );
          shadow(4, 1, 3, 0.2, () =>
            rect('#fff2e2', 0, 0, ENVELOPE_WIDTH, ENVELOPE_HEIGHT)
          );
          if (turn < 0.5) {
            drawFront(poster, stamp);
          } else {
            rect(
              grad(0, 0, 0, 292, '#d6c0a3', '#ad9170'),
              0,
              0,
              ENVELOPE_WIDTH,
              ENVELOPE_HEIGHT
            );
            if (flap >= 0.5) drawFlap(flap);
          }
        });
      }
      if (turn < 0.5) return;
      if (turn < 1) {
        envelope(() => {
          context.translate(ENVELOPE_WIDTH / 2, -428);
          letter();
        });
      } else {
        keep(() => {
          context.translate(PAPER_CENTER, 0);
          letter();
        });
      }
      if (envelopeVisible) {
        envelope(() => {
          shadow(5, 0, -2, 0.18, () => fill(pocketSides, '#f7e7ce'));
          texturedFill(pocketSides, '#f7e7ce');
          const bottom = grad(0, 146, 0, 332, '#fff3df', '#f9ecd6');
          shadow(4, 0, -1, 0.16, () => fill(pocketBottom, bottom));
          texturedFill(pocketBottom, bottom);
          if (flap < 0.5) drawFlap(flap);
        });
      }
    });
  };
};
