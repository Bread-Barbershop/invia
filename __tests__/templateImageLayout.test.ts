import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { isTemplateImageUrl } from '@/shared/utils/media/templateMedia';

import templateImageSizes from './fixtures/templateImageSizes.json';

/**
 * 표지 템플릿 JSON의 이미지 객체가 원본 이미지와 어긋나지 않는지 검사한다.
 *
 * Fabric은 Image 객체의 width·height를 '원본에서 잘라 쓸 영역'으로 쓴다
 * (fabric v7 `FabricImage._renderFill`: `sW = min(width, naturalWidth)`).
 * 그래서 width·height가 원본보다 작으면 잘린 영역만 그려지고, scaleX·scaleY가
 * 어긋나면 이미지가 찌그러진다. 2026-12-04 점검 NEW-42(firstBirthday_11)는
 * width 638·height 760(원본 1276×1520)이라 좌상단만 그려지던 문제였다.
 */

type TemplateImageObject = {
  type?: string;
  id?: string;
  src?: unknown;
  width?: number;
  height?: number;
  scaleX?: number;
  scaleY?: number;
  cropX?: number;
  cropY?: number;
};

type TemplateJson = {
  objects?: TemplateImageObject[];
};

const TEMPLATE_DIR = path.join(process.cwd(), 'public/templates/json');

// CDN 파일명은 원본의 SHA-256 앞 24자리다. 프레임 값에서 크기를 추론하지 않는다.
// 사진 교체 시 node infra/template-media/update-poster-sizes.mjs 로 갱신한다.
const sizes: Record<string, { width: number; height: number }> =
  templateImageSizes;

const templateFiles = readdirSync(TEMPLATE_DIR).filter(file =>
  file.endsWith('.json')
);

const templateImages = templateFiles.flatMap(file => {
  const json = JSON.parse(
    readFileSync(path.join(TEMPLATE_DIR, file), 'utf8')
  ) as TemplateJson;
  return (json.objects ?? [])
    .filter(obj => obj.type === 'Image')
    .map(obj => {
      if (typeof obj.src !== 'string' || !isTemplateImageUrl(obj.src)) {
        throw new Error(`${file}: 공개 템플릿 이미지 주소를 확인하세요.`);
      }
      const key = path.posix.basename(obj.src);
      const natural = sizes[key];
      if (!natural) {
        throw new Error(
          `${file}: ${key} 크기 누락. node infra/template-media/update-poster-sizes.mjs 실행 후 다시 검사하세요.`
        );
      }
      return { file, obj, natural };
    });
});

const describeTarget = (file: string, obj: TemplateImageObject) =>
  `${file} ${obj.id ?? '(id 없음)'}`;

describe('표지 템플릿 이미지 배치', () => {
  it('검증할 템플릿과 이미지 객체를 충분히 읽었다', () => {
    expect(templateFiles.length).toBeGreaterThanOrEqual(70);
    expect(templateImages.length).toBeGreaterThanOrEqual(50);
  });

  it('이미지 프레임(width·height)이 원본 크기를 넘지 않는다', () => {
    const failures = templateImages.flatMap(({ file, obj, natural }) => {
      const width = obj.width ?? natural.width;
      const height = obj.height ?? natural.height;
      const overflow = width > natural.width + 1 || height > natural.height + 1;
      return overflow
        ? [
            `${describeTarget(file, obj)}: 프레임 ${width}×${height} > 원본 ${natural.width}×${natural.height}`,
          ]
        : [];
    });

    expect(failures).toEqual([]);
  });

  it('두 축을 함께 자를 때는 cropX·cropY로 자를 위치를 밝힌다 (NEW-42 재발 방지)', () => {
    // 한 축만 자르는 세로·가로 크롭은 의도된 구도로 본다(birthday_12·seminar_08·
    // seminar_09·wedding_15). 두 축을 함께 자르면서 cropX·cropY가 0이면
    // Fabric이 좌상단만 그려 원본 구도(예: 백일 표지의 요람)가 사라진다.
    // 반올림 오차(2% 미만)는 크롭으로 보지 않는다.
    const CROP_THRESHOLD = 0.98;
    const failures = templateImages.flatMap(({ file, obj, natural }) => {
      const width = obj.width ?? natural.width;
      const height = obj.height ?? natural.height;
      const cropsWidth = width < natural.width * CROP_THRESHOLD;
      const cropsHeight = height < natural.height * CROP_THRESHOLD;
      const cropX = obj.cropX ?? 0;
      const cropY = obj.cropY ?? 0;
      const cropsFromTopLeft = cropX === 0 && cropY === 0;
      return cropsWidth && cropsHeight && cropsFromTopLeft
        ? [
            `${describeTarget(file, obj)}: ${width}×${height} / 원본 ${natural.width}×${natural.height} — 두 축을 좌상단에서 자름`,
          ]
        : [];
    });

    expect(failures).toEqual([]);
  });

  it('scaleX와 scaleY가 어긋나 이미지가 찌그러지지 않는다', () => {
    const failures = templateImages.flatMap(({ file, obj }) => {
      const scaleX = obj.scaleX ?? 1;
      const scaleY = obj.scaleY ?? 1;
      const distortion =
        Math.abs(scaleX - scaleY) / Math.max(scaleX, scaleY, 1);
      return distortion > 0.01
        ? [
            `${describeTarget(file, obj)}: scaleX ${scaleX} · scaleY ${scaleY} (${(distortion * 100).toFixed(2)}% 왜곡)`,
          ]
        : [];
    });

    expect(failures).toEqual([]);
  });

  it('백일 표지(firstBirthday_11)는 원본 1276×1520 전체를 319×380으로 그린다', () => {
    const target = templateImages.find(
      image => image.file === 'firstBirthday_11.v1.json'
    );
    if (!target)
      throw new Error('firstBirthday_11 표지 이미지를 찾지 못했습니다.');

    expect(target.natural).toEqual({ width: 1276, height: 1520 });
    expect(target.obj.width).toBe(1276);
    expect(target.obj.height).toBe(1520);
    expect(target.obj.scaleX).toBe(0.25);
    expect(target.obj.scaleY).toBe(0.25);
    expect((target.obj.width ?? 0) * (target.obj.scaleX ?? 0)).toBe(319);
    expect((target.obj.height ?? 0) * (target.obj.scaleY ?? 0)).toBe(380);
  });
});
