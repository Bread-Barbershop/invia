import {
  centerCrop,
  convertToPixelCrop,
  makeAspectCrop,
} from 'react-image-crop';

import type { PercentCrop, PixelCrop } from 'react-image-crop';

export function centeredPhotoCrop(
  width: number,
  height: number,
  aspect?: number
) {
  const full: PercentCrop = { unit: '%', x: 0, y: 0, width: 100, height: 100 };
  if (!aspect) return full;
  return centerCrop(
    makeAspectCrop({ unit: '%', width: 100 }, aspect, width, height),
    width,
    height
  );
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * 자르기 상자가 사진 밖으로 나가지 않도록 원본 픽셀 좌표로 잘라 낸다.
 *
 * 반올림한 좌표가 원본 크기를 넘으면 fabric이 `_renderFill`에서 그리는 폭을
 * 잘라 내므로, 표지 배경이 한쪽으로 밀리거나 아래쪽이 비는 원인이 된다.
 */
export function clampCropToImage(
  crop: { x: number; y: number; width: number; height: number },
  width: number,
  height: number
): PixelCrop {
  const x = clamp(Math.round(crop.x), 0, Math.max(0, width - 1));
  const y = clamp(Math.round(crop.y), 0, Math.max(0, height - 1));
  const cropWidth = clamp(Math.round(crop.width), 1, width - x);
  const cropHeight = clamp(Math.round(crop.height), 1, height - y);

  return { unit: 'px', x, y, width: cropWidth, height: cropHeight };
}

/**
 * 표지(캔버스) 비율로 사진을 꽉 채울 때 사용할 원본 사각형을 계산한다.
 *
 * - 고른 영역 안에서 캔버스 비율에 가장 크게 맞는 사각형을 중앙에 잡는다.
 * - 좌표·크기를 정수 픽셀로 고정하고 사진 경계 안으로 자른다. 소수점 좌표가
 *   남으면 fabric이 원본을 잘라 그려 표지 아래쪽이 조금씩 밀리거나 비어 보인다.
 * - 캔버스 비율과의 오차는 1px(약 0.1%) 안쪽이며, 배경은 cover로 확대되므로
 *   빈틈이 생기지 않는다.
 */
export function coverCropRect(
  crop: PercentCrop,
  width: number,
  height: number,
  coverAspect: number
): PixelCrop {
  const selection = convertToPixelCrop(crop, width, height);
  const left = clamp(selection.x, 0, width);
  const top = clamp(selection.y, 0, height);
  const right = clamp(selection.x + selection.width, 0, width);
  const bottom = clamp(selection.y + selection.height, 0, height);
  const selectionWidth = Math.max(1, right - left);
  const selectionHeight = Math.max(1, bottom - top);

  const fittedWidth = Math.min(selectionWidth, selectionHeight * coverAspect);
  const fittedHeight = Math.min(selectionHeight, selectionWidth / coverAspect);

  const cropWidth = Math.max(
    1,
    Math.min(Math.round(fittedWidth), Math.floor(selectionWidth))
  );
  const cropHeight = Math.max(
    1,
    Math.min(Math.round(fittedHeight), Math.floor(selectionHeight))
  );

  return clampCropToImage(
    {
      x: left + (selectionWidth - cropWidth) / 2,
      y: top + (selectionHeight - cropHeight) / 2,
      width: cropWidth,
      height: cropHeight,
    },
    width,
    height
  );
}

// Both the background preview and the exported background use this source rectangle.
export function photoCropPixels(
  crop: PercentCrop,
  width: number,
  height: number,
  coverAspect?: number
): PixelCrop {
  if (!coverAspect) {
    return clampCropToImage(
      convertToPixelCrop(crop, width, height),
      width,
      height
    );
  }
  return coverCropRect(crop, width, height, coverAspect);
}

/**
 * 자른 사진 한 장이 캔버스를 꽉 채우는 배율(cover).
 * 두 축 중 더 많이 확대해야 하는 쪽을 고르므로 빈틈이 생기지 않는다.
 */
export function coverScale(
  canvasWidth: number,
  canvasHeight: number,
  cropWidth: number,
  cropHeight: number
) {
  if (cropWidth <= 0 || cropHeight <= 0) return 1;
  return Math.max(canvasWidth / cropWidth, canvasHeight / cropHeight);
}

export function drawPhotoCrop(image: HTMLImageElement, rect: PixelCrop) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 2000 / Math.max(rect.width, rect.height));
  canvas.width = Math.max(1, Math.round(rect.width * scale));
  canvas.height = Math.max(1, Math.round(rect.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('사진을 처리할 수 없습니다.');
  ctx.drawImage(
    image,
    rect.x,
    rect.y,
    rect.width,
    rect.height,
    0,
    0,
    canvas.width,
    canvas.height
  );
  return canvas;
}

export async function croppedPhotoFile(
  image: HTMLImageElement,
  rect: PixelCrop,
  name: string
) {
  const canvas = drawPhotoCrop(image, rect);
  const blob = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, 'image/webp', 0.92)
  );
  if (!blob) throw new Error('사진을 저장할 수 없습니다.');
  const extension = blob.type === 'image/webp' ? 'webp' : 'png';
  return new File([blob], name.replace(/\.[^.]+$/, '') + '-crop.' + extension, {
    type: blob.type,
  });
}
