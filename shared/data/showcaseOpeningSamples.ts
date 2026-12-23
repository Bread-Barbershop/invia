import type {
  AdvancedOpening,
  OpeningPosterCrop,
} from '@/shared/utils/invitationOpenings';

import { templateImageUrl } from '../utils/media/templateMedia';

import { formatExampleDateForIso } from './invitationTemplates/posterDate';
import { SHOWCASE_PHOTOS } from './showcaseImages';
import { getShowcaseOriginalTemplate } from './showcaseOriginalTemplates';
import { showcaseEventDate } from './showcaseSchedule';

type OpeningSample = {
  opening: AdvancedOpening;
  color?: string;
  posterNames?: readonly string[];
  posterTitle?: string;
  posterOccasion?: string;
  posterDate?: string;
  posterPhotoCrop?: OpeningPosterCrop;
  photoUrl?: string;
  photoUrls?: readonly string[];
};

function coverCrop(
  x: number,
  y: number,
  width: number,
  height: number
): OpeningPosterCrop {
  return { x: x / 375, y: y / 812, width: width / 375, height: height / 812 };
}

const samples: Partial<Record<string, OpeningSample>> = {
  'showcase-0': {
    opening: 'editorial',
    posterNames: ['민성', '아현'],
    posterOccasion: 'The Beginning of Forever',
    posterDate: '8th August 2026 · 3:00 PM',
  },
  'showcase-1': {
    opening: 'polaroid',
    posterNames: ['MIN SUNG', 'AH HYUN'],
    posterDate: '17.03.2026',
    posterPhotoCrop: coverCrop(32, 185, 311, 311),
  },
  'showcase-2': {
    opening: 'handwriting',
    color: '#ffffff',
    posterNames: ['박민성', '김아현'],
    posterOccasion: 'Wedding Day',
    posterDate: '2026.03.03',
    posterPhotoCrop: coverCrop(20, 104, 335, 595),
  },
  'showcase-3': {
    opening: 'dreamBlur',
    posterNames: ['MINSUNG PARK', 'AHHYUN KIM'],
    posterOccasion: 'Wedding Day',
    posterDate: 'August 11, 2026',
  },
  'showcase-4': {
    opening: 'waxSeal',
    posterNames: ['MinSung Park', 'AhHyun Kim'],
    posterOccasion: 'Wedding Day',
    posterDate: 'August 11, 2026 · 15:00',
    posterPhotoCrop: coverCrop(67.5, 272, 240, 240.5),
  },
  'showcase-5': {
    opening: 'memoryCollage',
    posterNames: ['MINSUNG', 'AHHYUN'],
    posterDate: 'August 11, 2026 · 15:00',
    posterPhotoCrop: coverCrop(0, 286, 375, 211.5),
  },
  'showcase-7': {
    opening: 'cinematic',
    posterNames: ['MINSUNG PARK', 'AHHYUN KIM'],
    posterOccasion: 'Wedding Day',
    posterDate: 'August 11, 2026 · 15:00',
    photoUrl: templateImageUrl('ceaeade3e1c461b34d171440.webp'),
    photoUrls: [
      templateImageUrl('0a98b3f10832025f3a96591a.webp'),
      templateImageUrl('5557a3ee28d45b06e40c3d15.webp'),
      templateImageUrl('b4838196c5468c517465a951.webp'),
    ],
    posterPhotoCrop: coverCrop(1.5, 199.5, 373.5, 463),
  },
  'showcase-8': {
    opening: 'goldenLettering',
    posterNames: ['MINSUNG PARK', 'AHHYUN KIM'],
    posterOccasion: 'Wedding Day',
    posterDate: 'August 11, 2026 · 15:00',
  },
  'showcase-11': {
    opening: 'weddingDoor',
    posterNames: ['MINSUNG PARK', 'AHHYUN KIM'],
    posterOccasion: 'Wedding Day',
    posterDate: 'August 11, 2026 · 15:00',
  },
  'showcase-19': {
    opening: 'birthdayCandle',
    posterNames: ['민혁'],
    posterOccasion: 'Birthday Party',
    posterDate: '8/11 · 15:00',
  },
  'showcase-21': {
    opening: 'crayonDiary',
    posterOccasion: 'Happy Birthday',
    posterDate: '8/11 · 15:00',
  },
  'showcase-22': {
    opening: 'floatingBalloons',
    posterNames: ['민준'],
    posterOccasion: '첫 생일파티',
    posterDate: '8/11 · 15:00',
    posterPhotoCrop: coverCrop(72, 267, 219, 268),
  },
  'showcase-25': {
    opening: 'gift',
    posterNames: ['민준'],
    posterDate: '2027.02.20 · 12:00',
    posterPhotoCrop: coverCrop(49.5, 240, 276, 302.5),
  },
  'showcase-26': {
    opening: 'storybook',
    posterNames: ['민준'],
    posterOccasion: '민준이의 첫 소풍',
    posterDate: '2027.09.11 · 11:00',
    posterPhotoCrop: coverCrop(0, 165, 375, 335),
  },
  'showcase-28': {
    opening: 'starryStory',
    posterNames: ['민준'],
    posterOccasion: 'Lunar Lullaby',
    posterDate: '2027.01.16 · 17:00',
    posterPhotoCrop: coverCrop(46, 224, 282, 305),
  },
  'showcase-29': {
    opening: 'filmProjector',
    posterNames: ['민준'],
    posterOccasion: '한 살 사진관',
    posterDate: '2027.03.20 · 13:00',
    posterPhotoCrop: coverCrop(45, 75, 285, 403),
  },
  'showcase-31': {
    opening: 'birthdayPost',
    posterNames: ['민준'],
    posterOccasion: '첫돌 우체국',
    posterDate: '2027.05.15',
    posterPhotoCrop: coverCrop(59, 233, 257, 250),
  },
  'showcase-48': {
    opening: 'verticalLetter',
    posterNames: ['민준'],
    posterOccasion: '첫돌 잔치',
    posterDate: '2027.02.20 · 12:00',
    posterPhotoCrop: coverCrop(49, 240, 277, 278),
  },
  'showcase-58': {
    opening: 'curtain',
    posterNames: ['한서준', '윤지우'],
    posterOccasion: '겨울 정원에서',
    posterDate: '2027.02.06 · 오후 3시',
    photoUrl: templateImageUrl('d67eece51c9d801e57593885.webp'),
  },
  'showcase-66': {
    opening: 'typewriter',
    posterNames: ['도현', '예린'],
    posterOccasion: '책방 마당의 작은 결혼식',
    posterDate: '2027.05.15 · 오후 4시',
    photoUrl: templateImageUrl('5e53f332146cf51364c81fc0.webp'),
  },
  'showcase-68': {
    opening: 'birthdayCandle',
    posterOccasion: '콩이의 첫 생일',
    posterDate: '2026.12.20 · 17:00',
    photoUrl: SHOWCASE_PHOTOS.petCover,
  },
};

const openingPhotos: Record<string, string> = {
  seminar_01: templateImageUrl('ebfa9051e09508affe9f4f8f.webp'),
  seminar_02: templateImageUrl('96d2f2e4d5559e96bd6ce30f.webp'),
  seminar_03: templateImageUrl('a86c2119a20125e947aa8dae.webp'),
  seminar_04: templateImageUrl('8ffad0a74da8fe2fc66897be.webp'),
  seminar_05: templateImageUrl('159b18a5fec01af8923cbaa6.webp'),
  wedding_03: templateImageUrl('cc953959bc1b318ef2a6513c.webp'),
  wedding_04: templateImageUrl('647f15207495855d7463ea2c.webp'),
  wedding_05: templateImageUrl('5b171dacd9409e1cd785408c.webp'),
  wedding_06: templateImageUrl('51a57d7f86209c8824e73259.webp'),
  wedding_08: templateImageUrl('fd774e54947df98b1fe669ae.webp'),
  wedding_09: templateImageUrl('04455636e74c846c072496a0.webp'),
  wedding_10: templateImageUrl('27b5e460198c5fc2a5e2bd2c.webp'),
  wedding_12: templateImageUrl('69b4ebc8020b57db798b6cd5.webp'),
  wedding_14: templateImageUrl('ce499b2ce3d9a5e5b69fff62.webp'),
};

export function showcaseOpeningSample(
  id: string,
  eventDate = showcaseEventDate()
) {
  const sample = samples[id];
  const original = getShowcaseOriginalTemplate(id);
  const posterUrl = original?.thumbnailUrl;
  const filename = original?.jsonUrl
    ?.split('/')
    .at(-1)
    ?.replace(/\.v1\.json$/, '');
  const photoUrl =
    sample?.photoUrl ?? (filename ? openingPhotos[filename] : undefined);
  const posterDate = sample?.posterDate
    ? (formatExampleDateForIso(sample.posterDate, eventDate) ??
      sample.posterDate)
    : undefined;
  return { ...sample, ...(posterDate && { posterDate }), posterUrl, photoUrl };
}
