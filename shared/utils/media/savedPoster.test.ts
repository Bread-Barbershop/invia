import { resolveDriveImageSource } from './driveImageUtils';
import legacyTemplatePhotos from './legacyTemplatePhotos.json';
import { readSavedPoster } from './savedPoster';
import { templateImageUrl } from './templateMedia';

const legacy =
  'https://lh3.googleusercontent.com/d/1st36u_ZSi8dTd750AbcK2XGNIPP2AKt4';
const cdn = 'https://cdn.invia.co.kr/images/e11822cfd64176e86ebcba51.webp';

describe('저장된 표지 사진 복원', () => {
  it('공개 사진 전체를 본문·대시보드 미리보기와 동일한 CDN 원본으로 연결한다', () => {
    const photos = Object.entries(legacyTemplatePhotos);
    expect(photos.length).toBeGreaterThanOrEqual(247);
    for (const [id, filename] of photos) {
      const src = `https://lh3.googleusercontent.com/d/${id}`;
      const expected = templateImageUrl(filename);
      expect(
        readSavedPoster({ objects: [{ type: 'Image', src }] }).objects
      ).toEqual([{ type: 'Image', src: expected, crossOrigin: 'anonymous' }]);
      expect(resolveDriveImageSource(src + '=s0')).toBe(expected);
      expect(resolveDriveImageSource(id, { mode: 'dashboard-preview' })).toBe(
        expected
      );
    }
  });

  it('그룹·배경·오버레이 사진만 바꾸고 원본, 편집 위치와 문구는 보존한다', () => {
    const image = {
      type: 'Image',
      src: legacy + '=s0?v=10',
      cropX: 7,
      scaleY: 0.4,
    };
    const text = { type: 'Textbox', text: legacy };
    const poster = {
      objects: [{ type: 'Group', objects: [image, text] }],
      backgroundImage: image,
      overlayImage: image,
      thumbnailFileId: 'user-thumbnail-123',
    };
    const before = JSON.stringify(poster);
    const expected = { ...image, src: cdn, crossOrigin: 'anonymous' };
    const restored = readSavedPoster(poster);
    expect(restored).toEqual({
      ...poster,
      objects: [{ type: 'Group', objects: [expected, text] }],
      backgroundImage: expected,
      overlayImage: expected,
    });
    expect(JSON.stringify(poster)).toBe(before);
    expect(readSavedPoster(JSON.stringify(restored))).toEqual(restored);
  });

  it('개인 사진, 다른 호스트, 로컬 이미지와 기존 CDN 주소는 바꾸지 않는다', () => {
    const poster = {
      objects: [
        'https://lh3.googleusercontent.com/d/personal-photo?v=10',
        legacy.replace('.com/', '.com.example.org/'),
        legacy + '/other',
        'personal-photo-1234',
        'blob:https://invia.co.kr/abc',
        'data:image/webp;base64,dGVzdA==',
        cdn,
      ].map(src => ({ type: 'Image', src, crossOrigin: null })),
    };
    expect(readSavedPoster(JSON.stringify(poster))).toEqual(poster);
  });
});
