import { convertToPixelCrop } from 'react-image-crop';

import {
  centeredPhotoCrop,
  coverCropRect,
  coverScale,
  photoCropPixels,
} from './photoCrop';

const POSTER_ASPECT = 375 / 812;

describe('사진 자르기 영역', () => {
  it.each([
    [1200, 800],
    [800, 1200],
    [300, 1200],
  ])('%i × %i 사진에서 선택한 비율이 원본 안에 들어간다', (width, height) => {
    const aspect = 3 / 4;
    const crop = centeredPhotoCrop(width, height, aspect);
    const pixels = convertToPixelCrop(crop, width, height);
    expect(pixels.width / pixels.height).toBeCloseTo(aspect);
    expect(2 * pixels.x + pixels.width).toBeCloseTo(width);
    expect(2 * pixels.y + pixels.height).toBeCloseTo(height);
    expect(pixels.x).toBeGreaterThanOrEqual(0);
    expect(pixels.y).toBeGreaterThanOrEqual(0);
  });

  it('일반 사진은 선택한 영역 전체를 사용한다', () => {
    const crop = centeredPhotoCrop(800, 1200);
    expect(convertToPixelCrop(crop, 800, 1200)).toEqual({
      unit: 'px',
      x: 0,
      y: 0,
      width: 800,
      height: 1200,
    });
    expect(
      photoCropPixels(centeredPhotoCrop(800, 1200), 800, 1200)
    ).toEqual({
      unit: 'px',
      x: 0,
      y: 0,
      width: 800,
      height: 1200,
    });
  });
});

describe('표지 배경으로 적용할 영역', () => {
  const fullSelection = centeredPhotoCrop(750, 1624);

  it('캔버스 비율과 같은 사진은 원본 전체를 그대로 쓴다', () => {
    const rect = coverCropRect(fullSelection, 750, 1624, POSTER_ASPECT);
    expect(rect).toEqual({
      unit: 'px',
      x: 0,
      y: 0,
      width: 750,
      height: 1624,
    });
    expect(coverScale(375, 812, rect.width, rect.height)).toBeCloseTo(0.5);
  });

  it('선택 영역이 캔버스보다 넓으면 중앙에서 캔버스 비율로 잘라 낸다', () => {
    const square = centeredPhotoCrop(1200, 800, 1);
    const rect = coverCropRect(square, 1200, 800, POSTER_ASPECT);

    expect(Number.isInteger(rect.x)).toBe(true);
    expect(Number.isInteger(rect.y)).toBe(true);
    expect(Number.isInteger(rect.width)).toBe(true);
    expect(Number.isInteger(rect.height)).toBe(true);
    expect(rect.width / rect.height).toBeCloseTo(POSTER_ASPECT, 2);
    expect(rect.height).toBeLessThanOrEqual(800);
    expect(rect.width).toBeLessThanOrEqual(1200);
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.y).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(1200);
    expect(rect.y + rect.height).toBeLessThanOrEqual(800);
    // 정사각형 선택 영역의 가운데에 놓인다.
    expect(Math.abs(rect.x + rect.width / 2 - 600)).toBeLessThanOrEqual(1);
    expect(Math.abs(rect.y + rect.height / 2 - 400)).toBeLessThanOrEqual(1);
  });

  it('사진 가장자리에 붙은 선택 영역도 사진 밖으로 나가지 않는다', () => {
    const edgeCrop = {
      unit: '%' as const,
      x: 70,
      y: 80,
      width: 30,
      height: 20,
    };
    const rect = coverCropRect(edgeCrop, 1000, 1200, POSTER_ASPECT);

    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.y).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(1000);
    expect(rect.y + rect.height).toBeLessThanOrEqual(1200);
    expect(rect.width).toBeGreaterThan(0);
    expect(rect.height).toBeGreaterThan(0);
    expect(rect.width / rect.height).toBeCloseTo(POSTER_ASPECT, 2);
  });

  it('cover 배율은 캔버스를 넘치지 않고 정확히 채운다', () => {
    const rect = coverCropRect(fullSelection, 750, 1624, POSTER_ASPECT);
    const scale = coverScale(375, 812, rect.width, rect.height);

    expect(rect.width * scale).toBeGreaterThanOrEqual(375 - 0.5);
    expect(rect.height * scale).toBeGreaterThanOrEqual(812 - 0.5);
    expect(rect.width * scale).toBeLessThanOrEqual(375 + 0.5);
    expect(rect.height * scale).toBeLessThanOrEqual(812 + 0.5);
  });
});
