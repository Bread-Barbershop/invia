/** @jest-environment node */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { openingPosterPhotoCrop } from '@/shared/utils/invitationOpeningPoster';

import {
  SHOWCASE_FILLED_PHOTO_FRAMES,
  showcasePhotoFrameCrop,
  showcaseStampCrop,
} from './showcaseOpeningStampCrops';
import { SHOWCASE_ORIGINAL_TEMPLATES } from './showcaseOriginalTemplates';

describe('갤러리의 공개 우표 사진', () => {
  it('게시용 표지의 사진 슬롯 좌표를 원본 템플릿과 동기화한다', () => {
    for (const [id, { jsonUrl }] of Object.entries(
      SHOWCASE_ORIGINAL_TEMPLATES
    )) {
      const poster = JSON.parse(
        readFileSync(join(process.cwd(), 'public', jsonUrl), 'utf8')
      );
      const indexedFrame = SHOWCASE_FILLED_PHOTO_FRAMES[id];
      const indexedCrop = indexedFrame && showcasePhotoFrameCrop(indexedFrame);

      expect({ id, crop: indexedCrop }).toEqual({
        id,
        crop: openingPosterPhotoCrop(poster.objects),
      });
    }
  });

  it('달빛 자장가와 두 사람이 있는 하늘 표지는 각각 공개 사진 영역을 쓴다', () => {
    expect(showcaseStampCrop('showcase-28')).toMatchObject({
      width: 285 / 375,
    });
    expect(showcaseStampCrop('showcase-2')).toMatchObject({ width: 132 / 375 });
    expect(showcaseStampCrop('showcase-21')).toMatchObject({
      width: 180 / 375,
    });
    expect(showcaseStampCrop('showcase-12')).toBeUndefined();
  });

  it('새로 채운 사진 슬롯의 표지 사진 영역을 우표에 반영한다', () => {
    expect(showcaseStampCrop('showcase-18')).toEqual(
      showcasePhotoFrameCrop([165.0055, 472.0436, 289.01146673, 438.11383264])
    );
    expect(showcaseStampCrop('showcase-23')).toEqual(
      showcasePhotoFrameCrop([187.5, 406, 372.932, 810.2657])
    );
  });
});
