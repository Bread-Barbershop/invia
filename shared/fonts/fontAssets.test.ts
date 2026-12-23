/** @jest-environment node */
import { readFileSync } from 'node:fs';

import { getShowcaseFontAssetUrl } from '../data/showcaseFontAssets';
import { SHOWCASE_ORIGINAL_TEMPLATES } from '../data/showcaseOriginalTemplates';
import { TEMPLATE_MEDIA_ORIGIN } from '../utils/media/templateMedia';

import { fontAssetUrl } from './fontAssets';
import fontFiles from './fontFiles.json';
import { CUSTOM_FONTS } from './fonts';

const urls = new Set(Object.keys(fontFiles).map(fontAssetUrl));

describe('CDN 폰트 목록', () => {
  it('기존 파일 형식과 24자리 콘텐츠 키를 보존한다', () => {
    for (const [name, key] of Object.entries(fontFiles)) {
      expect(key).toMatch(/^[a-f0-9]{24}\.(woff2?|ttf|otf)$/);
      expect(key.split('.').pop()).toBe(name.split('.').pop());
      expect(fontAssetUrl(name)).toBe(`${TEMPLATE_MEDIA_ORIGIN}/fonts/${key}`);
    }
  });

  it('모든 편집기 서체와 표지의 일반체를 등록된 파일에서 찾는다', () => {
    const sources = new Set([...urls].map(url => `url(${url})`));
    for (const face of CUSTOM_FONTS) expect(sources.has(face.url)).toBe(true);
    const families = new Set(
      Object.values(SHOWCASE_ORIGINAL_TEMPLATES).flatMap(t => t.fontFamilies)
    );
    for (const family of families) {
      expect(urls.has(getShowcaseFontAssetUrl(family) ?? '')).toBe(true);
    }
  });

  it.each([
    'app/styles/globals.css',
    'components/organisms/calendar/components/calendarCard.module.css',
    'components/organisms/mealMenu/MealMenuPreview.module.css',
    'widgets/editor/preview/components/invitationPosterFonts.css',
  ])('%s의 글꼴 주소가 목록과 일치한다', file => {
    const css = readFileSync(file, 'utf8');
    const faces = css.match(/@font-face\s*\{[^}]+\}/g) ?? [];
    expect(faces.length).toBeGreaterThan(0);
    for (const face of faces) {
      if (face.includes('local(')) continue;
      const url = face.match(/url\(['"]?([^'")]+)['"]?\)/)?.[1];
      expect(urls.has(url ?? '')).toBe(true);
    }
    if (file.endsWith('globals.css'))
      expect(css).toContain(fontAssetUrl('PretendardVariable.woff2'));
  });

  it('등록되지 않은 경로를 CDN URL로 만들지 않는다', () => {
    expect(() => fontAssetUrl('../missing.woff')).toThrow();
  });
});
