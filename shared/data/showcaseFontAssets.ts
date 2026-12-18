import { CUSTOM_FONTS } from '../fonts/fonts';

const FONT_FAMILY_ALIASES: Record<string, string> = {
  '마루 부리': 'MaruBuri',
  'Nanum Square Neo': '나눔 스퀘어 네오',
};

/** Find the project's regular local font face for a showcase poster family. */
export function getShowcaseFontAssetUrl(family: string) {
  const lookupFamily = FONT_FAMILY_ALIASES[family] ?? family;
  const faces = CUSTOM_FONTS.filter(face => face.family === lookupFamily);
  const face =
    faces.find(item => item.weight === '400' && item.style === 'normal') ??
    faces.find(item => item.weight === '400') ??
    faces[0];
  return face?.url.match(/^url\((\/font\/[^)]+)\)$/)?.[1] ?? null;
}
