import { TEMPLATE_MEDIA_ORIGIN } from '../utils/media/templateMedia';

import fontFiles from './fontFiles.json';

export function fontAssetUrl(name: string) {
  if (!Object.hasOwn(fontFiles, name)) {
    throw new Error(`등록되지 않은 폰트 파일: ${name}`);
  }
  const key = fontFiles[name as keyof typeof fontFiles];
  return `${TEMPLATE_MEDIA_ORIGIN}/fonts/${key}`;
}

export function fontSource(name: string) {
  return `url(${fontAssetUrl(name)})`;
}
