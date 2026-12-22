import {
  POSTER_CANVAS_HEIGHT,
  POSTER_CANVAS_WIDTH,
} from '@/shared/constants/posterCanvas';
import {
  INVITATION_STAMP_PHOTO_ASPECT,
  normalizeOpeningPosterCrop,
} from '@/shared/utils/invitationOpenings';

type PhotoFrame = readonly [
  centerX: number,
  centerY: number,
  width: number,
  height: number,
];

// The first valid filled slot in each official poster JSON, in canvas pixels.
// A template regression test compares these frames to the actual source files.
export const SHOWCASE_FILLED_PHOTO_FRAMES: Partial<Record<string, PhotoFrame>> =
  {
    'showcase-0': [188.1117, 479.3014, 334.8242, 562.4384],
    'showcase-1': [187.25, 340.75, 316.5, 311.5],
    'showcase-2': [187.5, 401.1479, 334.625, 594.7043],
    'showcase-3': [197.3418, 343.1353, 353.0106, 471.729],
    'showcase-4': [187.5, 392.25, 240, 240.5],
    'showcase-5': [187.5, 391.75, 374.9778, 211.5],
    'showcase-6': [187.7406, 363.8342, 283.1417, 185.6058],
    'showcase-7': [188.25, 159, 373.5, 91],
    'showcase-8': [187.5, 406, 375, 812],
    'showcase-9': [187.4741, 411.4584, 322.9483, 321.0023],
    'showcase-10': [188.0316, 351.6964, 256.8095, 339.2061],
    'showcase-11': [187.0849, 406, 372.5001, 809.4451],
    'showcase-12': [187.5, 92.6918, 42.75, 42.3836],
    'showcase-13': [41.75, 92.0994, 43.5, 40.8012],
    'showcase-14': [313.6875, 158.75, 43.625, 41.5],
    'showcase-15': [42, 103.25, 43, 42.5],
    'showcase-16': [41.5469, 91.25, 41.9063, 42.5],
    'showcase-18': [165.0055, 472.0436, 289.01146673, 438.11383264],
    'showcase-21': [187.5, 441.25, 162, 198.5],
    'showcase-22': [186.3125, 390.375, 239.625, 318.75],
    'showcase-23': [187.5, 406, 372.932, 810.2657],
    'showcase-24': [187.9991, 446.3244, 335.5617, 590.4189],
    'showcase-25': [187.5, 391, 277, 304],
    'showcase-26': [187.5, 339.5, 375, 349],
    'showcase-27': [187.5, 339.5, 311, 291],
    'showcase-28': [187.5, 377.5, 285, 307],
    'showcase-29': [187.5, 276.5, 325, 405],
    'showcase-30': [187.5, 369, 375, 318],
    'showcase-31': [187.5, 358, 257, 250],
    'showcase-32': [187.5, 339.5, 325, 325],
    'showcase-33': [187.5, 375, 303, 290],
    'showcase-34': [187.5, 383, 375, 292],
    'showcase-35': [187.5, 210.5, 375, 421],
    'showcase-36': [187.5, 398.5, 375, 345],
    'showcase-37': [207, 410, 336, 282],
    'showcase-38': [187.5, 354.5, 375, 339],
    'showcase-39': [187.5, 363.5, 341, 287],
    'showcase-40': [187.5, 326.5, 319, 239],
    'showcase-41': [187.5, 231.5, 311, 281],
    'showcase-45': [187.5, 372, 319, 372],
    'showcase-46': [187.5, 420, 323, 296],
    'showcase-47': [187.5, 258.5, 221, 221],
    'showcase-48': [187.5, 391, 277, 304],
    'showcase-50': [187.5, 195, 375, 390],
    'showcase-51': [187.5, 187.5, 375, 375],
    'showcase-52': [187.5, 320, 327, 360],
    'showcase-53': [187.5, 374, 331, 300],
    'showcase-54': [191.5, 330, 327, 360],
    'showcase-55': [187.5, 427, 307, 330],
    'showcase-56': [187.5, 282, 287, 372],
    'showcase-57': [187.5, 261, 311, 330],
    'showcase-58': [187.5, 195, 375, 390],
    'showcase-59': [187.5, 182.5, 375, 365],
    'showcase-60': [187.5, 382, 327, 372],
    'showcase-61': [187.5, 380, 331, 300],
    'showcase-62': [187.5, 370, 327, 340],
    'showcase-64': [187.5, 180, 375, 360],
    'showcase-66': [187.5, 260, 375, 520],
    'showcase-67': [187.5, 359, 319, 442],
    'showcase-69': [187.5, 257, 287, 366],
    'showcase-70': [187.5, 235, 375, 470],
    'showcase-77': [187.5, 235, 375, 470],
    'showcase-78': [187.5, 391.5, 316, 395],
    'showcase-81': [187.5, 406, 375, 812],
    'showcase-82': [187.5, 410, 336, 336],
    'showcase-83': [187.5, 387, 333, 333],
    'showcase-84': [187.5, 372, 375, 500],
    'showcase-85': [187.5, 406, 375, 812],
    'showcase-86': [187.5, 295, 375, 590],
    'showcase-87': [187.5, 385, 321, 400],
    'showcase-88': [187.5, 406, 375, 812],
    'showcase-89': [187.5, 405, 300, 375],
    'showcase-90': [187.5, 406, 375, 812],
    'showcase-91': [187.5, 419.5, 316, 395],
    'showcase-92': [187.5, 387, 335, 335],
    'showcase-93': [187.5, 419.5, 375, 375],
    'showcase-94': [187.5, 397, 315, 394],
  };

// These gallery thumbnails include composed artwork that can differ from the
// editable slots. Keep both people visible and exclude cover typography.
const SHOWCASE_STAMP_OVERRIDES: Partial<
  Record<string, readonly [number, number, number]>
> = {
  'showcase-1': [187.5, 340.5, 288],
  'showcase-2': [185, 625, 132],
  'showcase-6': [240, 368, 156],
  'showcase-8': [190, 470, 243],
  'showcase-10': [189, 358, 214],
  'showcase-21': [190, 420, 180],
  'showcase-22': [187, 355, 222],
  'showcase-68': [187.5, 312, 318],
  'showcase-77': [187.5, 202, 320],
  'showcase-78': [187.5, 365, 298],
  'showcase-81': [187.5, 469, 304],
  'showcase-84': [187.5, 354, 330],
  'showcase-85': [187.5, 490, 336],
  'showcase-86': [195, 335, 340],
  'showcase-87': [195, 334, 250],
  'showcase-88': [187.5, 411, 345],
  'showcase-89': [187.5, 371, 268],
  'showcase-90': [187.5, 423, 375],
  'showcase-91': [187.5, 419, 316],
  'showcase-94': [187.5, 379, 315],
};

const SHOWCASE_LOGO_STAMP_IDS = new Set([
  'showcase-12',
  'showcase-13',
  'showcase-14',
  'showcase-15',
  'showcase-16',
]);

export function showcasePhotoFrameCrop([
  centerX,
  centerY,
  width,
  height,
]: PhotoFrame) {
  return normalizeOpeningPosterCrop({
    x: (centerX - width / 2) / POSTER_CANVAS_WIDTH,
    y: (centerY - height / 2) / POSTER_CANVAS_HEIGHT,
    width: width / POSTER_CANVAS_WIDTH,
    height: height / POSTER_CANVAS_HEIGHT,
  });
}

export function showcaseStampCrop(id: string) {
  const override = SHOWCASE_STAMP_OVERRIDES[id];
  if (override) {
    const [centerX, centerY, width] = override;
    return showcasePhotoFrameCrop([
      centerX,
      centerY,
      width,
      width / INVITATION_STAMP_PHOTO_ASPECT,
    ]);
  }
  const slot = SHOWCASE_FILLED_PHOTO_FRAMES[id];
  return slot && !SHOWCASE_LOGO_STAMP_IDS.has(id)
    ? showcasePhotoFrameCrop(slot)
    : undefined;
}
