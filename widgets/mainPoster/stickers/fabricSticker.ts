import { FabricImage, util } from 'fabric';

import {
  STICKER_BASE_SIZE,
  STICKER_GRID_SIZE,
  STICKER_MAX_SIZE,
  STICKER_MIN_SIZE,
  type STICKERS,
} from './catalog';

import type { FabricImageWithLock } from '../types/fabric';

type PosterStickerDefinition = (typeof STICKERS)[number];
export type PosterSticker = FabricImageWithLock & { stickerId: string };

const sheetRequests = new Map<string, Promise<HTMLImageElement>>();
const stickerSources = new Map<string, Promise<string>>();

function loadSheet(url: string) {
  const cached = sheetRequests.get(url);
  if (cached) return cached;
  const request = util.loadImage(url).catch(error => {
    sheetRequests.delete(url);
    throw error;
  });
  sheetRequests.set(url, request);
  return request;
}

function getStickerSource({
  id,
  imageUrl,
  column,
  row,
}: PosterStickerDefinition) {
  const cached = stickerSources.get(id);
  if (cached) return cached;

  const source = loadSheet(imageUrl)
    .then(sheet => {
      const gridWidth = sheet.naturalWidth / STICKER_GRID_SIZE;
      const gridHeight = sheet.naturalHeight / STICKER_GRID_SIZE;
      const x = Math.round(column * gridWidth);
      const y = Math.round(row * gridHeight);
      const cellWidth = Math.round((column + 1) * gridWidth) - x;
      const cellHeight = Math.round((row + 1) * gridHeight) - y;
      const sprite = document.createElement('canvas');
      sprite.width = Math.min(cellWidth, 320);
      sprite.height = Math.min(cellHeight, 320);
      const context = sprite.getContext('2d');
      if (!context) throw new Error('Could not draw the poster sticker');

      context.drawImage(
        sheet,
        x,
        y,
        cellWidth,
        cellHeight,
        0,
        0,
        sprite.width,
        sprite.height
      );
      // Browsers without canvas WebP encoding fall back to PNG.
      return sprite.toDataURL('image/webp', 0.9);
    })
    .catch(error => {
      stickerSources.delete(id);
      throw error;
    });
  stickerSources.set(id, source);
  return source;
}

export function isPosterSticker(target: unknown): target is PosterSticker {
  return (
    target instanceof FabricImage &&
    'stickerId' in target &&
    typeof target.stickerId === 'string'
  );
}

export function posterStickerInstanceId() {
  return `sticker-${crypto.randomUUID()}`;
}

export function stickerScale(sticker: PosterSticker, size: number) {
  const boundedSize = Math.max(
    STICKER_MIN_SIZE,
    Math.min(STICKER_MAX_SIZE, size)
  );
  return (
    (STICKER_BASE_SIZE * boundedSize) /
    (100 * Math.max(sticker.width, sticker.height))
  );
}

export function stickerSize(sticker: PosterSticker) {
  return (
    (Math.max(sticker.getScaledWidth(), sticker.getScaledHeight()) /
      STICKER_BASE_SIZE) *
    100
  );
}

export function stickerRotation(angle: number) {
  if (angle >= -180 && angle <= 180) return angle;
  return ((((angle + 180) % 360) + 360) % 360) - 180;
}

export function configurePosterSticker(sticker: PosterSticker) {
  sticker.set({
    minScaleLimit: stickerScale(sticker, STICKER_MIN_SIZE),
    lockScalingFlip: true,
    perPixelTargetFind: true,
  });
  sticker.setControlsVisibility({
    ml: false,
    mr: false,
    mt: false,
    mb: false,
    center: false,
  });
}

export async function createPosterSticker(definition: PosterStickerDefinition) {
  const source = await getStickerSource(definition);
  const sticker = await FabricImage.fromURL(source);
  sticker.set({
    id: posterStickerInstanceId(),
    stickerId: definition.id,
    name: definition.name,
    originX: 'center',
    originY: 'center',
    strokeWidth: 0,
  });
  if (!isPosterSticker(sticker)) {
    throw new Error('Could not assign the poster sticker ID');
  }
  const scale = stickerScale(sticker, 100);
  sticker.set({ scaleX: scale, scaleY: scale });
  configurePosterSticker(sticker);
  return sticker;
}
