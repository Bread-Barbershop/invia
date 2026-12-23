import type { Canvas, Textbox } from 'fabric';

import {
  mobileTextStyle,
  nextTextCenter,
  placeNewText,
  textPreviewCrop,
} from './mobilePosterText';

const box = (top: number, height: number, visible = true) =>
  ({
    visible,
    isType: (type: string) => type === 'textbox',
    getSelectionStyles: () => [],
    getBoundingRect: () => ({ top, height }),
    getScaledHeight: () => height,
    set: jest.fn(),
    setCoords: jest.fn(),
  }) as unknown as Textbox;

function poster(layers: Textbox[] = [], backgroundColor = '#ffffff') {
  return {
    width: 375,
    height: 812,
    backgroundColor,
    getObjects: () => layers,
  } as unknown as Canvas;
}

describe('휴대폰에서 새로 쓰는 표지 문구', () => {
  it('첫 문구는 제목으로, 다음 문구는 본문 크기로 시작한다', () => {
    expect(mobileTextStyle(poster([box(0, 40, false)]))).toMatchObject({
      width: 319,
      textAlign: 'center',
      fontSize: 24,
      fill: '#000000',
    });
    expect(mobileTextStyle(poster([box(0, 40)], '#101010'))).toMatchObject({
      fontSize: 16,
      fill: '#FFFFFF',
    });
  });

  it('기존 글과 겹치지 않게 새 문구만 아래로 보낸다', () => {
    const title = box(392, 28);
    const next = box(397, 18);
    placeNewText(poster([title, next]), next);
    expect(next.set).toHaveBeenCalledWith('top', 447);
    expect(next.setCoords).toHaveBeenCalled();
    expect(title.set).not.toHaveBeenCalled();
  });

  it('여러 줄로 늘 때 자기 자리를 제외하고 다시 계산한다', () => {
    const next = box(438, 64);
    placeNewText(poster([box(390, 30), next]), next);
    expect(next.set).toHaveBeenCalledWith('top', 470);
  });

  it('아래가 찬 표지에서는 위쪽 여백을 찾고 좁으면 간격을 줄인다', () => {
    expect(nextTextCenter(812, 20, [{ top: 380, height: 432 }])).toBe(352);
    expect(
      nextTextCenter(200, 20, [
        { top: 116, height: 84 },
        { top: 0, height: 84 },
      ])
    ).toBe(100);
    expect(nextTextCenter(200, 20, [])).toBe(100);
  });

  it('가까운 제목과 날짜를 같이 보여 주고 표지 바깥은 잘라낸다', () => {
    const name = box(392, 28);
    const day = box(438, 18);
    const canvas = poster([name, day, box(758, 22)]);
    expect(textPreviewCrop(canvas, name, 124)).toEqual({ height: 124, y: 362 });
    expect(textPreviewCrop(canvas, day, 124)).toEqual({ height: 124, y: 362 });
    expect(textPreviewCrop(canvas, box(0, 24), 124).y).toBe(0);
    expect(textPreviewCrop(canvas, box(772, 24), 124).y).toBe(688);
    expect(textPreviewCrop(canvas, box(75, 200), 124)).toEqual({
      height: 232,
      y: 59,
    });
  });
});
