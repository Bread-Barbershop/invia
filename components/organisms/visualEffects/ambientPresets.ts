import type {
  ActiveAmbientEffect,
  AmbientMotion,
} from '@/shared/utils/invitationAmbient';

type AmbientGlyph =
  | 'petal'
  | 'cherry'
  | 'rose'
  | 'daisy'
  | 'leaf'
  | 'seed'
  | 'light'
  | 'firefly'
  | 'dust'
  | 'sparkle'
  | 'star'
  | 'aurora'
  | 'snowflake'
  | 'snow'
  | 'ginkgo'
  | 'maple'
  | 'rain'
  | 'cloud'
  | 'paper'
  | 'foil'
  | 'ribbon'
  | 'balloon'
  | 'bubble'
  | 'firework'
  | 'heart'
  | 'wingHeart'
  | 'butterfly'
  | 'pearl'
  | 'cotton'
  | 'crayon';

type Preset = {
  glyph: AmbientGlyph;
  track:
    | 'fall'
    | 'tumble'
    | 'glide'
    | 'meander'
    | 'breathe'
    | 'flicker'
    | 'spark'
    | 'wash'
    | 'rain'
    | 'rise'
    | 'ribbon'
    | 'burst'
    | 'flutter'
    | 'hover';
  count: number;
  size: number;
  seconds: number;
  palette: readonly string[];
  flow: readonly [number, number];
  sway?: number;
  turn?: number;
  alpha?: number;
  origin?: AmbientMotion['origin'];
};

// Each track uses its own easing and spatial rhythm; sizes are CSS pixels.
export const AMBIENT_PRESETS = {
  petals: {
    glyph: 'petal',
    track: 'fall',
    count: 18,
    size: 12,
    seconds: 14,
    palette: ['#e6a4b4', '#efbac1', '#f1ccd3'],
    flow: [0.13, 1.14],
    sway: 35,
    turn: 115,
  },
  cherryBlossoms: {
    glyph: 'cherry',
    track: 'fall',
    count: 13,
    size: 17,
    seconds: 14.5,
    palette: ['#e299b0', '#e4b2ba', '#efc4cb'],
    flow: [0.13, 1.15],
    sway: 22,
    turn: 265,
  },
  rosePetals: {
    glyph: 'rose',
    track: 'fall',
    count: 11,
    size: 22,
    seconds: 17,
    palette: ['#b45f74', '#d1919e', '#9b495b'],
    flow: [-0.18, 1.17],
    sway: 46,
    turn: -148,
    alpha: 0.7,
  },
  daisies: {
    glyph: 'daisy',
    track: 'glide',
    count: 11,
    size: 19,
    seconds: 16,
    palette: ['#f3dfac', '#cba362', '#e8ac9b'],
    flow: [1.18, 0.23],
    sway: 29,
    turn: 120,
    alpha: 0.9,
  },
  greenLeaves: {
    glyph: 'leaf',
    track: 'glide',
    count: 13,
    size: 19,
    seconds: 12.5,
    palette: ['#648375', '#8ca486', '#b1aa7a'],
    flow: [1.14, 0.48],
    sway: 32,
    turn: -158,
  },
  dandelion: {
    glyph: 'seed',
    track: 'meander',
    count: 12,
    size: 25,
    seconds: 24,
    palette: ['#c5a67a', '#a49786', '#d4c4a7'],
    flow: [1.07, -0.42],
    sway: 52,
    turn: 62,
    alpha: 0.67,
  },
  bokeh: {
    glyph: 'light',
    track: 'breathe',
    count: 10,
    size: 45,
    seconds: 8,
    palette: ['#cbb584', '#e4cfcb', '#bac8b6', '#f4e8d4'],
    flow: [0.11, -0.09],
    alpha: 0.46,
  },
  fireflies: {
    glyph: 'firefly',
    track: 'meander',
    count: 15,
    size: 14,
    seconds: 11.5,
    palette: ['#b3a04e', '#d7aa53', '#92a66a'],
    flow: [0.12, -0.16],
    sway: 32,
    turn: 0,
    alpha: 0.85,
  },
  goldDust: {
    glyph: 'dust',
    track: 'glide',
    count: 24,
    size: 6,
    seconds: 20,
    palette: ['#ac7a37', '#d6a758', '#c19b55', '#dab998'],
    flow: [1.15, 0.29],
    sway: 13,
    turn: 90,
    alpha: 0.77,
  },
  silverSparkles: {
    glyph: 'sparkle',
    track: 'spark',
    count: 14,
    size: 19,
    seconds: 7.8,
    palette: ['#8e9eab', '#b1bac7', '#a2a5b4'],
    flow: [0.03, 0.05],
    alpha: 0.68,
  },
  littleStars: {
    glyph: 'star',
    track: 'flicker',
    count: 14,
    size: 13,
    seconds: 11,
    palette: ['#ebbf78', '#a688b3', '#a4aebf'],
    flow: [0.06, -0.1],
    sway: 12,
    turn: 28,
  },
  aurora: {
    glyph: 'aurora',
    track: 'wash',
    count: 3,
    size: 415,
    seconds: 23,
    palette: ['#75bea9', '#ae9dd1', '#aab8e0'],
    flow: [0.31, 0.22],
    sway: 12,
    turn: 36,
    alpha: 0.43,
    origin: 'edges',
  },
  snow: {
    glyph: 'snowflake',
    track: 'fall',
    count: 24,
    size: 9,
    seconds: 18,
    palette: ['#d2e0ed', '#a7c0d3', '#e6ecf4'],
    flow: [0.07, 1.12],
    sway: 21,
    turn: 87,
    alpha: 0.75,
  },
  firstSnow: {
    glyph: 'snow',
    track: 'glide',
    count: 24,
    size: 7,
    seconds: 25,
    palette: ['#a7bfce', '#cbd7e4', '#e2e7f1'],
    flow: [0.15, 1.11],
    sway: 15,
    turn: 0,
    alpha: 0.8,
  },
  ginkgoLeaves: {
    glyph: 'ginkgo',
    track: 'tumble',
    count: 13,
    size: 21,
    seconds: 17,
    palette: ['#d4a246', '#be9038', '#eac970'],
    flow: [0.21, 1.19],
    sway: 36,
    turn: 270,
    alpha: 0.77,
  },
  mapleLeaves: {
    glyph: 'maple',
    track: 'glide',
    count: 13,
    size: 21,
    seconds: 14,
    palette: ['#b36a43', '#bb544a', '#ce8851', '#a35d49'],
    flow: [0.72, 1.17],
    sway: 43,
    turn: -130,
    alpha: 0.7,
  },
  rainfall: {
    glyph: 'rain',
    track: 'rain',
    count: 24,
    size: 24,
    seconds: 2.4,
    palette: ['#829aaa', '#a7bac4', '#b6c9d2'],
    flow: [-0.15, 1.3],
    sway: 0,
    turn: 0,
    alpha: 0.52,
  },
  clouds: {
    glyph: 'cloud',
    track: 'wash',
    count: 7,
    size: 225,
    seconds: 39,
    palette: ['#d2d9e5', '#b8ced8', '#e8e2da'],
    flow: [0.68, 0.03],
    sway: 13,
    turn: 9,
    alpha: 0.57,
    origin: 'edges',
  },
  confetti: {
    glyph: 'paper',
    track: 'tumble',
    count: 24,
    size: 9,
    seconds: 11,
    palette: ['#cbb584', '#e4cfcb', '#bac8b6', '#f4e8d4'],
    flow: [0.25, 1.17],
    sway: 45,
    turn: 280,
    alpha: 0.81,
  },
  goldConfetti: {
    glyph: 'foil',
    track: 'tumble',
    count: 20,
    size: 13,
    seconds: 12,
    palette: ['#b18541', '#cfa35c', '#dfbd80', '#c7ac7f'],
    flow: [0.15, 1.18],
    sway: 29,
    turn: 320,
    alpha: 0.77,
  },
  ribbons: {
    glyph: 'ribbon',
    track: 'ribbon',
    count: 12,
    size: 28,
    seconds: 15,
    palette: ['#b989a0', '#cb9e63', '#8d9f90', '#a2a8be'],
    flow: [-0.15, 1.16],
    sway: 35,
    turn: -250,
  },
  balloons: {
    glyph: 'balloon',
    track: 'rise',
    count: 9,
    size: 47,
    seconds: 17,
    palette: ['#ce929a', '#d7ae78', '#93a99e', '#a2a9c4'],
    flow: [0.09, -1.3],
    sway: 18,
    turn: 24,
    alpha: 0.72,
  },
  soapBubbles: {
    glyph: 'bubble',
    track: 'rise',
    count: 14,
    size: 32,
    seconds: 14,
    palette: ['#a0bec4', '#c8aecb', '#9cb7c7', '#c5ad91'],
    flow: [0.22, -1.14],
    sway: 26,
    turn: 0,
    alpha: 0.72,
  },
  fireworks: {
    glyph: 'firework',
    track: 'burst',
    count: 6,
    size: 122,
    seconds: 11,
    palette: ['#c28e66', '#c597a7', '#c49f58', '#a9a7c9'],
    flow: [0.01, 0.06],
    sway: 0,
    turn: 45,
    alpha: 0.54,
    origin: 'edges',
  },
  smallHearts: {
    glyph: 'heart',
    track: 'hover',
    count: 13,
    size: 14,
    seconds: 13,
    palette: ['#c68798', '#dcaab5', '#d8999c'],
    flow: [0.12, -0.13],
    sway: 14,
    turn: 30,
    alpha: 0.71,
  },
  flyingHearts: {
    glyph: 'wingHeart',
    track: 'rise',
    count: 12,
    size: 21,
    seconds: 13,
    palette: ['#b7798c', '#ca8f9d', '#d4a1af'],
    flow: [-0.21, -1.18],
    sway: 54,
    turn: -86,
    alpha: 0.75,
  },
  butterflies: {
    glyph: 'butterfly',
    track: 'flutter',
    count: 12,
    size: 28,
    seconds: 19,
    palette: ['#b388b2', '#c68b7d', '#90aaa0', '#ca9d6b'],
    flow: [0.84, -0.37],
    sway: 42,
    turn: 48,
    alpha: 0.77,
  },
  pearls: {
    glyph: 'pearl',
    track: 'hover',
    count: 15,
    size: 22,
    seconds: 19,
    palette: ['#baa8a0', '#b6abb8', '#adbaa9'],
    flow: [0.18, 0.24],
    sway: 14,
    turn: 165,
    alpha: 0.64,
  },
  cottonCandy: {
    glyph: 'cotton',
    track: 'wash',
    count: 7,
    size: 182,
    seconds: 32,
    palette: ['#d7a6c8', '#a9bfde', '#e6b7b6', '#c2adcf'],
    flow: [0.71, -0.17],
    sway: 28,
    turn: -18,
    alpha: 0.46,
    origin: 'edges',
  },
  crayonStars: {
    glyph: 'crayon',
    track: 'flicker',
    count: 13,
    size: 22,
    seconds: 12,
    palette: ['#c48c68', '#c09bb1', '#a49a69', '#829da6'],
    flow: [0.07, -0.12],
    sway: 10,
    turn: 87,
    alpha: 0.75,
  },
} as const satisfies Record<ActiveAmbientEffect, Preset>;

export function ambientPreset(effect: ActiveAmbientEffect): Preset {
  return AMBIENT_PRESETS[effect];
}
