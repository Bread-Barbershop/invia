import { getContrastingTextColor } from '@/shared/utils/invitationBackgroundColor';

import { isTextboxObject } from './fabricUtils';
import { resolveCanvasBackgroundHex } from './posterContent';

import type { Canvas, Textbox } from 'fabric';

type TextBand = { top: number; height: number };

function visibleText(canvas: Canvas, except?: Textbox) {
  return canvas
    .getObjects()
    .filter(item => item !== except && item.visible && isTextboxObject(item));
}

// 중앙에서 아래로 쌓고, 아래가 차면 위의 빈 곳에 둔다. 촘촘한 표지에서는 여백부터 줄인다.
export function nextTextCenter(
  height: number,
  textHeight: number,
  bands: TextBand[]
) {
  const center = height / 2;
  const half = textHeight / 2;
  const sorted = bands.slice().sort((a, b) => a.top - b.top);
  for (const gap of [18, 4]) {
    let first = gap + half;
    let above: number | undefined;
    for (const band of sorted) {
      const last = Math.min(height, band.top) - gap - half;
      if (first <= last) {
        if (last >= center) return Math.max(first, center);
        above = last;
      }
      first = Math.max(first, band.top + band.height + gap + half);
    }
    if (first <= height - gap - half) return Math.max(first, center);
    if (above !== undefined) return above;
  }
  return center;
}

export function mobileTextStyle(canvas: Canvas) {
  const title = !visibleText(canvas).length;
  return {
    width: Math.max(1, canvas.width - 56),
    fontSize: title ? 24 : 16,
    fontWeight: title ? '600' : '400',
    textAlign: 'center' as const,
    fill: getContrastingTextColor(
      resolveCanvasBackgroundHex(canvas.backgroundColor) || '#ffffff'
    ),
  };
}

// 새로 입력 중인 문구에만 적용한다. 기존 표지 문구나 사용자가 옮긴 문구는 다시 배치하지 않는다.
export function placeNewText(canvas: Canvas, text: Textbox) {
  const bands = visibleText(canvas, text).map(item => item.getBoundingRect());
  text.set('top', nextTextCenter(canvas.height, text.getScaledHeight(), bands));
  text.setCoords();
}

// 제목과 날짜처럼 가까운 문구는 한 화면에 넣어 두 문구를 오갈 때도 같은 구도를 유지한다.
export function textPreviewCrop(
  canvas: Canvas,
  text: Textbox,
  minHeight: number
) {
  const rect = text.getBoundingRect();
  const height = Math.min(canvas.height, Math.max(minHeight, rect.height + 32));
  let top = rect.top;
  let bottom = top + rect.height;
  for (const other of visibleText(canvas, text)) {
    const box = other.getBoundingRect();
    const high = Math.min(top, box.top);
    const low = Math.max(bottom, box.top + box.height);
    if (low - high <= height - 20) {
      top = high;
      bottom = low;
    }
  }
  return {
    height,
    y: Math.min(
      canvas.height - height,
      Math.max(0, (top + bottom - height) / 2)
    ),
  };
}
