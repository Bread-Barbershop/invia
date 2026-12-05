import { createBirthdayPostScene } from './birthdayPostScene';
import { HEIGHT, WIDTH, type SceneOptions } from './scene';

function renderEnvelope(
  options: SceneOptions,
  poster: HTMLImageElement | null = null,
  photo: HTMLImageElement | null = null,
  stageWidth = WIDTH
) {
  const context = {
    arc: jest.fn(),
    beginPath: jest.fn(),
    bezierCurveTo: jest.fn(),
    clip: jest.fn(),
    createLinearGradient: () => ({ addColorStop: jest.fn() }),
    drawImage: jest.fn(),
    fill: jest.fn(),
    fillRect: jest.fn(),
    fillText: jest.fn(),
    font: '',
    globalAlpha: 1,
    measureText(text: string) {
      const size = Number(this.font.match(/(\d+)px/)?.[1]);
      let width = 0;
      for (const character of text) {
        width += /[가-힣]/.test(character) ? size : size * 0.55;
      }
      return { width };
    },
    moveTo: jest.fn(),
    rect: jest.fn(),
    restore: jest.fn(),
    rotate: jest.fn(),
    save: jest.fn(),
    scale: jest.fn(),
    stroke: jest.fn(),
    strokeRect: jest.fn(),
    transform: jest.fn(),
    translate: jest.fn(),
  };
  const draw = createBirthdayPostScene(
    context as unknown as CanvasRenderingContext2D,
    options
  );
  const render = (time: number) =>
    draw({
      time,
      sidePull: 0,
      rasterScale: 1,
      bounds: {
        x: (WIDTH - stageWidth) / 2,
        y: 0,
        width: stageWidth,
        height: HEIGHT,
      },
      poster,
      photo,
    });
  render(0);
  return { ...context, render };
}

function image(src: string) {
  return { src, naturalWidth: 1000, naturalHeight: 1000 } as HTMLImageElement;
}

describe('우편 오프닝 봉투', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'Path2D');

  beforeEach(() => {
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    Object.defineProperty(globalThis, 'Path2D', {
      configurable: true,
      value: class {
        arc = jest.fn();
        closePath = jest.fn();
        lineTo = jest.fn();
        moveTo = jest.fn();
        rect = jest.fn();
      },
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (descriptor) Object.defineProperty(globalThis, 'Path2D', descriptor);
    else Reflect.deleteProperty(globalThis, 'Path2D');
  });

  it('높이가 짧은 미리보기는 봉투를 넓게 그리고 편지가 나올 때 원래 비율로 돌아온다', () => {
    const poster = image('/templates/thumbnails/wedding_01.webp');
    const { drawImage, render, scale } = renderEnvelope({}, poster, null, 1300);

    expect(scale).toHaveBeenLastCalledWith(1.55, 1.55);
    scale.mockClear();
    render(2.25);
    expect(scale).toHaveBeenNthCalledWith(2, 1.275, 1.275);
    expect(drawImage.mock.invocationCallOrder.at(-1)).toBeGreaterThan(
      scale.mock.invocationCallOrder[1] ?? 0
    );
    scale.mockClear();
    render(3);
    const standard = renderEnvelope({}, poster);
    standard.scale.mockClear();
    standard.render(3);
    expect(scale.mock.calls).toEqual(standard.scale.mock.calls);
  });

  it('일반 비율의 미리보기는 처음부터 원래 봉투 크기를 사용한다', () => {
    const { scale } = renderEnvelope({});

    expect(scale).toHaveBeenCalledTimes(1);
  });

  it('웨딩 봉투에는 두 이름과 작성한 문구를 표시하고 날짜가 없으면 소인만 남긴다', () => {
    const { drawImage, fillText, stroke } = renderEnvelope(
      {
        posterEventType: 'wedding',
        posterNames: ['MIN SUNG PARK', 'AH HYUN KIM'],
        galleryPreview: true,
        message: '함께해 주세요',
      },
      image('/templates/thumbnails/wedding_01.webp')
    );
    const labels = fillText.mock.calls.map(([name]) => name);

    expect(labels).toContain('WEDDING POST');
    expect(labels).toContain('함께해 주세요');
    expect(labels).toContain('INVIA');
    expect(labels).toContain('POST');
    for (const reserved of ['FIRST BIRTHDAY', 'SEOUL', '1', '1ST']) {
      expect(labels).not.toContain(reserved);
    }
    const names = fillText.mock.calls.filter(([, x]) => x === 156);
    expect(names.map(([name]) => name).join(' ')).toBe(
      'MIN SUNG PARK AH HYUN KIM'
    );
    expect(names.every(([, , y]) => y > 50 && y < 187)).toBe(true);
    expect(drawImage).not.toHaveBeenCalled();
    expect(stroke).toHaveBeenCalledWith(expect.any(Path2D));
  });

  it('분류를 모르는 행사에도 우편 제목과 초대 문구를 표시한다', () => {
    const { fillText } = renderEnvelope({ posterEventType: 'otherEvent' });

    expect(fillText).toHaveBeenCalledWith('AIR MAIL', 26, 41);
    expect(fillText).toHaveBeenCalledWith('초대합니다', 156, 119, 260);
    expect(fillText.mock.calls.map(([name]) => name)).not.toContain('1');
  });

  it.each([
    ['함께해 주세요', true],
    ['첫돌  잔치', false],
    [undefined, false],
  ])(
    '이름이 없으면 행사 제목을 상단에 한 번 표시한다 (%s)',
    (message, custom) => {
      const { fillText } = renderEnvelope({
        posterEventType: 'firstBirthday',
        posterOccasion: '첫돌 잔치',
        message,
      });

      expect(fillText).toHaveBeenCalledWith('첫돌 잔치', 156, 119, 260);
      expect(
        fillText.mock.calls.filter(([label]) => label === '첫돌 잔치')
      ).toHaveLength(1);
      expect(
        fillText.mock.calls.some(([, x, y]) => x === 231 && y === 224)
      ).toBe(custom);
    }
  );

  it('짧은 한글 이름 사이에는 가운뎃점을 넣고 ISO 날짜는 점으로 표기한다', () => {
    const { fillText } = renderEnvelope({
      posterEventType: 'wedding',
      posterNames: ['박민성', '김아현'],
      posterDate: '2027-02-20',
    });

    expect(fillText).toHaveBeenCalledWith('박민성 · 김아현', 156, 119, 260);
    expect(fillText).toHaveBeenCalledWith('2027. 02. 20.', 345, 294, 172);
  });

  it('원본 첫돌 갤러리의 표지 장식과 소인을 재사용한다', () => {
    const poster = image('/templates/thumbnails/firstBirthday_09.webp');
    const { drawImage, fillText } = renderEnvelope(
      {
        posterEventType: 'firstBirthday',
        posterDate: '2027.05.15',
        galleryPreview: true,
      },
      poster
    );

    expect(drawImage.mock.calls[0]?.[0]).toBe(poster);
    expect(fillText).toHaveBeenCalledWith('SEOUL', 0, -13);
    expect(fillText).toHaveBeenCalledWith('05.15', 0, 5);
    expect(fillText).toHaveBeenCalledWith('2027', 0, 23);
  });

  it('등록된 우표 영역을 일반 사진보다 먼저 사용하고 펼치는 편지에는 표지 전체를 그린다', () => {
    const poster = image('/published-cover.webp');
    const photo = image('/gallery-photo.webp');
    const { drawImage, render } = renderEnvelope(
      {
        stampCrop: { x: 0.1, y: 0.2, width: 0.098, height: 0.102 },
        posterPhotoCrop: { x: 0, y: 0, width: 0.5, height: 0.5 },
      },
      poster,
      photo
    );

    expect(drawImage.mock.calls).toEqual([
      [poster, 100, 200, 98, 102, 5, 5, 98, 102],
    ]);
    drawImage.mockClear();
    render(3.6);
    expect(drawImage.mock.calls).toHaveLength(1);
    expect(drawImage.mock.calls[0]).toHaveLength(5);
    expect(drawImage.mock.calls[0]?.[0]).toBe(poster);
  });
});
