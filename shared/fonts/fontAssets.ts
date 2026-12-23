import { TEMPLATE_MEDIA_ORIGIN } from '../utils/media/templateMedia';

import fontFiles from './fontFiles.json';

export function fontAssetUrl(name: string) {
  const key = fontFiles[name as keyof typeof fontFiles];
  return key ? `${TEMPLATE_MEDIA_ORIGIN}/fonts/${key}` : `/font/${name}`;
}

export function fontSource(name: string) {
  return `url(${fontAssetUrl(name)})`;
}
