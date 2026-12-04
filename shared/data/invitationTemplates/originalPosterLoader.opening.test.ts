import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { projectOpeningPosterDesign } from '@/shared/utils/invitationOpeningPoster';

import { loadOriginalPosterJson } from './originalPosterLoader';

describe('공식 포스터 템플릿의 오프닝 문구', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it.each([
    ['firstBirthday_03', 'gift', 'firstBirthday_03-8', '첫돌 잔치'],
    ['wedding_15', 'ribbon', 'wedding_15-2', '결혼식에 초대합니다'],
  ] as const)(
    '복제한 %s 표지에서도 제목의 의미와 편집값을 보존한다',
    async (template, kind, titleId, occasion) => {
      const url = `/templates/json/${template}.v1.json`;
      const source = JSON.parse(
        readFileSync(join(process.cwd(), 'public', url), 'utf8')
      );
      globalThis.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => source,
      });
      const first = await loadOriginalPosterJson(url);
      const second = await loadOriginalPosterJson(url);
      const editedObjects = first.objects as Record<string, unknown>[];
      const title = editedObjects.find(
        object => object.name === `invitation-opening:${titleId}`
      );

      expect(title?.id).toEqual(expect.any(String));
      expect(title?.id).not.toBe(titleId);
      expect(
        (second.objects as Record<string, unknown>[]).map(({ id }) => id)
      ).not.toContain(title?.id);

      if (title) title.text = '에디터에서 바꾼 행사 이름';
      expect(projectOpeningPosterDesign(editedObjects, kind)).toMatchObject({
        posterTitle: '에디터에서 바꾼 행사 이름',
        posterOccasion: occasion,
      });
    }
  );
});
