import { createInscription, drawPoster } from './scene';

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
});
