export type ShowcaseOriginalTemplate = {
  jsonUrl: string;
  thumbnailUrl: string;
  fontFamilies: readonly string[];
};

const original = (
  filename: string,
  fontFamilies: readonly string[]
): ShowcaseOriginalTemplate => ({
  jsonUrl: `/templates/json/${filename}.v1.json`,
  thumbnailUrl: `/templates/thumbnails/${filename}.webp`,
  fontFamilies,
});

// The home showcase ID is the stable key used by previews, templates, and the editor.
export const SHOWCASE_ORIGINAL_TEMPLATES: Record<
  string,
  ShowcaseOriginalTemplate
> = {
  'showcase-0': original('wedding_10', [
    'Pretendard',
    'Cormorant SC',
    'Old Standard TT',
  ]),
  'showcase-1': original('wedding_01', ['Pretendard', 'SUIT']),
  'showcase-2': original('wedding_02_kor', [
    'Pretendard',
    'Allura',
    'Hahmlet',
    'Oswald',
  ]),
  'showcase-3': original('wedding_03', [
    'Pretendard',
    'Allura',
    'Oswald',
    'SUIT',
  ]),
  'showcase-4': original('wedding_04', [
    'Pretendard',
    'Italianno',
    'SUIT',
  ]),
  'showcase-5': original('wedding_05', [
    'Pretendard',
    'Jost',
    'SUIT',
    'Oswald',
    'Pathway Gothic One',
  ]),
  'showcase-6': original('wedding_06', [
    'Pretendard',
    'Rosarivo',
    'Ruwudu',
    '고운 바탕',
  ]),
  'showcase-7': original('wedding_07', [
    'Barlow Condensed',
    'Pretendard',
    'Qwigley',
    'Pathway Gothic One',
    'Noto Sans KR',
  ]),
  'showcase-8': original('wedding_08', [
    'Pretendard',
    'DM Serif Display',
    '나눔 스퀘어 네오',
  ]),
  'showcase-9': original('wedding_09', [
    'Pretendard',
    'Sora',
    'Mrs Saint Delafield',
    'Manrope',
    'LINESeedKR',
  ]),
  'showcase-10': original('wedding_11', [
    'Pretendard',
    'Permanent Marker',
    'Kalam',
    'LINESeedKR',
  ]),
  'showcase-11': original('wedding_12', [
    'Pretendard',
    'Prata',
    'TenorSans',
    'Noto Serif KR',
  ]),
  'showcase-12': original('seminar_01', [
    'Anton',
    'Bebas Neue',
    'LINESeedKR',
    'IBM Plex Sans',
    'Pretendard',
  ]),
  'showcase-13': original('seminar_02', [
    'Archivo',
    'Urbanist',
    'Paperlogy',
    'Pathway Gothic One',
  ]),
  'showcase-14': original('seminar_03', [
    'Clash Grotesk',
    'DM Sans',
    'G마켓 산스',
    'Source Sans 3',
  ]),
  'showcase-15': original('seminar_04', [
    'Figtree',
    'Epilogue',
    'GothicA1',
  ]),
  'showcase-16': original('seminar_05', [
    'Poppins',
    'Heebo',
    '나눔 고딕',
  ]),
  'showcase-17': original('birthday_01', [
    'Red Hat Display',
    'Pretendard',
    'BM Dohyeon',
    'M Plus 1',
    'ONE Mobile Title',
  ]),
  'showcase-18': original('birthday_02', [
    'Tungsten Narrow',
    'MicrogrammaDExtended',
    'Saira Condensed',
    'BM Dohyeon',
  ]),
  'showcase-19': original('birthday_03', [
    'Russo One',
    'Pretendard',
    'Clash Grotesk',
    'BM 한나는11살체',
    'Rajdhani',
  ]),
  'showcase-20': original('birthday_04', [
    'Tungsten Narrow',
    'Dela Gothic One',
    'Exo2',
    '나눔 스퀘어',
  ]),
  'showcase-21': original('firstBirthday_01', ['BM 연성']),
  'showcase-22': original('firstBirthday_02', ['ONE Mobile POP']),
  'showcase-23': original('wedding_13', [
    'Pretendard',
    'Bodoni Moda',
    'Bona Nova',
    'Manrope',
    'Noto Serif KR',
    'Noto Serif',
  ]),
  'showcase-24': original('wedding_14', [
    'Pretendard',
    'Pathway Gothic One',
  ]),
  'showcase-58': original('wedding_16', ['Pretendard', '고운 바탕']),
  'showcase-64': original('seminar_12', ['Pretendard', '고운 바탕']),
  'showcase-79': original('wedding_18', ['Cormorant Garamond', '고운 바탕']),
  'showcase-25': original('firstBirthday_03', ['고운 바탕', 'SUIT']),
  'showcase-26': original('firstBirthday_04', [
    'DM Serif Display',
    'LINESeedKR',
    'SUIT',
    '고운 바탕',
  ]),
  'showcase-27': original('firstBirthday_05', [
    'SUIT',
    'Noto Serif KR',
    'Barlow Condensed',
    '고운 바탕',
  ]),
  'showcase-28': original('firstBirthday_06', [
    'Cormorant Garamond',
    '고운 바탕',
    'SUIT',
  ]),
  'showcase-29': original('firstBirthday_07', [
    'SUIT',
    'Barlow Condensed',
    'Bodoni Moda',
    'Noto Serif KR',
  ]),
  'showcase-30': original('firstBirthday_08', [
    'SUIT',
    'Anton',
    'ONE Mobile POP',
    'Barlow Condensed',
  ]),
  'showcase-31': original('firstBirthday_09', ['SUIT', '고운 바탕']),
  'showcase-48': original('firstBirthday_10', ['고운 바탕', 'SUIT']),
  'showcase-63': original('firstBirthday_11', ['고운 바탕']),
  'showcase-78': original('firstBirthday_12', [
    '고운 바탕',
    'Cormorant Garamond',
  ]),
  'showcase-32': original('birthday_05', [
    'SUIT',
    'Anton',
    'DM Serif Display',
  ]),
  'showcase-33': original('birthday_06', [
    'Bodoni Moda',
    '고운 바탕',
    'SUIT',
  ]),
  'showcase-34': original('birthday_07', [
    'SUIT',
    'Anton',
    'Noto Serif KR',
    'Barlow Condensed',
  ]),
  'showcase-35': original('birthday_08', [
    'Cormorant Garamond',
    '고운 바탕',
    'SUIT',
  ]),
  'showcase-36': original('birthday_09', [
    'SUIT',
    'LINESeedKR',
    '고운 바탕',
  ]),
  'showcase-49': original('birthday_13', ['고운 바탕']),
  'showcase-80': original('birthday_15', [
    '나눔 스퀘어 네오',
    'Hahmlet',
    '고운 바탕',
  ]),
  'showcase-37': original('seminar_06', [
    'SUIT',
    'DM Serif Display',
    '고운 바탕',
  ]),
  'showcase-38': original('seminar_07', ['SUIT', 'Barlow Condensed']),
  'showcase-39': original('seminar_08', ['SUIT']),
  'showcase-40': original('seminar_09', [
    'SUIT',
    'DM Serif Display',
    '고운 바탕',
  ]),
  'showcase-59': original('seminar_11', ['Pretendard', '마루 부리']),
  'showcase-65': original('seminar_13', ['고운 바탕']),
  'showcase-66': original('wedding_17', ['Cormorant Garamond', '고운 바탕']),
  'showcase-67': original('exhibition_04', ['Cormorant Garamond', '고운 바탕']),
  'showcase-69': original('homeParty_04', ['Cormorant Garamond', 'Noto Serif KR']),
  'showcase-70': original('bridalShower_05', ['Cormorant Garamond', '고운 바탕']),
  'showcase-41': original('birthday_10', ['고운 바탕', 'SUIT']),
  'showcase-45': original('bridalShower_01', [
    'Cormorant Garamond',
    '고운 바탕',
    '나눔 스퀘어 네오',
  ]),
  'showcase-46': original('bridalShower_02', [
    '나눔 스퀘어 네오',
    'Bodoni Moda',
    'Hahmlet',
    'Cormorant Garamond',
  ]),
  'showcase-47': original('bridalShower_03', [
    'Italianno',
    'Hahmlet',
    'Cormorant Garamond',
    'Prata',
  ]),
  'showcase-50': original('bridalShower_04', ['Pretendard', '고운 바탕']),
  'showcase-77': original('bridalShower_06', ['Cormorant Garamond', '고운 바탕']),
  'showcase-51': original('seminar_10', ['Pretendard', 'Noto Serif KR']),
  'showcase-52': original('homeParty_01', [
    'Cormorant Garamond',
    '고운 바탕',
    '나눔 스퀘어 네오',
  ]),
  'showcase-53': original('homeParty_02', [
    '나눔 스퀘어 네오',
    'Hahmlet',
    'Bodoni Moda',
  ]),
  'showcase-54': original('homeParty_03', ['나눔 스퀘어 네오', '고운 바탕']),
  'showcase-55': original('exhibition_01', [
    'Cormorant Garamond',
    '나눔 스퀘어 네오',
  ]),
  'showcase-56': original('exhibition_02', [
    '고운 바탕',
    'Cormorant Garamond',
    '나눔 스퀘어 네오',
  ]),
  'showcase-57': original('exhibition_03', [
    'Bodoni Moda',
    'Hahmlet',
    '나눔 스퀘어 네오',
  ]),
  'showcase-60': original('yearEnd_01', [
    'Cormorant Garamond',
    '고운 바탕',
    'Pretendard',
  ]),
  'showcase-61': original('yearEnd_02', ['Clash Grotesk', 'SUIT', 'Hahmlet']),
  'showcase-62': original('yearEnd_03', ['Prata', '나눔 스퀘어 네오']),
  'showcase-68': original('birthday_14', ['나눔 스퀘어 네오', '고운 바탕']),
  'showcase-71': original('seminar_14', ['Nanum Square Neo', '고운 바탕']),
  'showcase-74': original('seminar_15', ['나눔 스퀘어 네오', '고운 바탕']),
  'showcase-72': original('exhibition_05', ['Nanum Square Neo', '고운 바탕']),
};

export function getShowcaseOriginalTemplate(id: string) {
  return SHOWCASE_ORIGINAL_TEMPLATES[id];
}
