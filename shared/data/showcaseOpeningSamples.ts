import type {
  AdvancedOpening,
  OpeningPosterCrop,
} from '@/shared/utils/invitationOpenings';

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

const artwork = (filename: string) => `/templates/artwork/${filename}.webp`;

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
  },
  'showcase-5': {
    opening: 'memoryCollage',
    posterNames: ['MINSUNG', 'AHHYUN'],
    posterDate: 'August 11, 2026 · 15:00',
  },
  'showcase-7': {
    opening: 'cinematic',
    posterNames: ['MINSUNG PARK', 'AHHYUN KIM'],
    posterOccasion: 'Wedding Day',
    posterDate: 'August 11, 2026 · 15:00',
    photoUrl: artwork('wedding_07-photo-3'),
    photoUrls: [
      artwork('wedding_07-photo-1'),
      artwork('wedding_07-photo-2'),
      artwork('wedding_07-photo-4'),
    ],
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
    photoUrl: '/images/showcase/winter-garden-cover.webp',
  },
  'showcase-66': {
    opening: 'typewriter',
    posterNames: ['도현', '예린'],
    posterOccasion: '책방 마당의 작은 결혼식',
    posterDate: '2027.05.15 · 오후 4시',
    photoUrl: '/images/showcase/bookshop-cover.webp',
  },
  'showcase-68': {
    opening: 'birthdayCandle',
    posterOccasion: '콩이의 첫 생일',
    posterDate: '2026.12.20 · 17:00',
    photoUrl: SHOWCASE_PHOTOS.petCover,
  },
};

const cleanPhotoTemplates = new Set([
  'wedding_03',
  'wedding_04',
  'wedding_05',
  'wedding_06',
  'wedding_08',
  'wedding_09',
  'wedding_10',
  'wedding_12',
  'wedding_14',
  'seminar_01',
  'seminar_02',
  'seminar_03',
  'seminar_04',
  'seminar_05',
]);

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
    sample?.photoUrl ??
    (filename && cleanPhotoTemplates.has(filename)
      ? artwork(`${filename}-photo`)
      : undefined);
  const posterDate = sample?.posterDate
    ? (formatExampleDateForIso(sample.posterDate, eventDate) ??
      sample.posterDate)
    : undefined;
  return { ...sample, ...(posterDate && { posterDate }), posterUrl, photoUrl };
}
