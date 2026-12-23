import { paperDate } from './paperScene';
import {
  coverAround,
  createInscription,
  drawPoster,
  drawPublicPhoto,
  getPublicPhoto,
} from './scene';

describe('오프닝 이미지와 문구', () => {
  it('한글 80자 문구를 선물 상자 너비에 줄바꿈해 모두 그린다', () => {
    const message = '가나다라마바사아자차'.repeat(8);
    const context = {
      fillText: jest.fn(),
      font: '',
      measureText(text: string) {
        const size = Number(this.font.match(/ (\d+)px/)?.[1]);
        return { width: size * text.length };
      },
      save: jest.fn(),
      restore: jest.fn(),
    };
    const block = createInscription(
      context as unknown as CanvasRenderingContext2D,
      {
        text: message,
        width: 500,
        size: 82,
        color: '#6b493f',
        preferredLines: 4,
        maxHeight: 156,
      }
    );

    block.draw(0, 0);

    expect(context.fillText.mock.calls.map(([line]) => line).join('')).toBe(
      message
    );
    expect(context.fillText).toHaveBeenCalledTimes(4);
    expect(block.height).toBeLessThanOrEqual(156);
  });

  it('손글씨 문구의 한글 단어를 유지하고 줄 순서대로 드러낸다', () => {
    const context = {
      fillText: jest.fn(),
      measureText: (text: string) => ({ width: 22 * text.length }),
      save: jest.fn(),
      restore: jest.fn(),
      beginPath: jest.fn(),
      rect: jest.fn(),
      clip: jest.fn(),
    };
    const inscription = createInscription(
      context as unknown as CanvasRenderingContext2D,
      {
        text: '한글 청첩장 보내요',
        size: 22,
        width: 112,
        color: '#fff',
        preferredLines: 3,
        wrapWords: true,
      }
    );

    inscription.draw(0, 0, 0.5);

    expect(context.fillText.mock.calls.map(([line]) => line)).toEqual([
      '한글',
      '청첩장',
    ]);
    expect(context.clip).toHaveBeenCalledTimes(1);
  });

  it('지정한 사진 영역만 잘라 그리고 일반 공개 포스터에는 전체 이미지를 그린다', () => {
    const image = {
      naturalWidth: 750,
      naturalHeight: 1624,
    } as HTMLImageElement;
    const drawImage = jest.fn();
    const context = { drawImage } as unknown as CanvasRenderingContext2D;
    const bounds = { x: 0, y: 0, width: 750, height: 1624 };

    drawPoster(context, image, bounds, {
      x: 0,
      y: 0.25,
      width: 1,
      height: 0.5,
    });
    drawPoster(context, image, bounds);

    expect(drawImage.mock.calls).toEqual([
      [image, 0, 406, 750, 812, 0, 406, 750, 812],
      [image, 0, 0, 750, 1624],
    ]);
  });

  it('공개 표지에서 사용자가 지정한 사진의 내부만 폴라로이드에 사용한다', () => {
    const image = {
      naturalWidth: 800,
      naturalHeight: 1600,
    } as HTMLImageElement;
    const drawImage = jest.fn();
    const context = { drawImage } as unknown as CanvasRenderingContext2D;

    expect(getPublicPhoto(image, null)).toBeNull();
    expect(
      getPublicPhoto(image, null, { x: 0, y: 0.4, width: 0.8, height: 0.7 })
    ).toBeNull();
    const photo = getPublicPhoto(image, null, {
      x: 0.125,
      y: 0.25,
      width: 0.75,
      height: 0.25,
    });
    expect(photo).not.toBeNull();
    if (photo) drawPublicPhoto(context, photo, 0, 0, 200, 200);
    expect(drawImage).toHaveBeenCalledWith(
      image,
      200,
      400,
      400,
      400,
      0,
      0,
      200,
      200
    );
  });

  it('움직이는 사진에 맞춰 표지 전체의 자리를 계산한다', () => {
    const cover = { x: 0, y: 0, width: 750, height: 1624 };
    const crop = { x: 0.2, y: 0.25, width: 0.6, height: 0.5 };
    const slot = { x: 150, y: 406, width: 450, height: 812 };

    expect(coverAround(slot, crop, cover)).toEqual(cover);
    expect(
      coverAround({ x: 0, y: 0, width: 225, height: 406 }, crop, cover)
    ).toEqual({ x: -75, y: -203, width: 375, height: 812 });
  });

  it('봉투와 인화에 표시할 유효한 날짜를 원본 안내 문구에서 읽는다', () => {
    expect(paperDate('2027.05.15   ·   12:30')).toEqual({
      year: '2027',
      month: '05',
      day: '15',
    });
    expect(paperDate('17.03.2026')).toEqual({
      year: '2026',
      month: '03',
      day: '17',
    });
    expect(paperDate('2027.02.29 12:30')).toBeNull();
  });
});
