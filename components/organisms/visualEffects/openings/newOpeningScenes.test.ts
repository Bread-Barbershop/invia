import { celebrationScenes } from './celebrationScenes';
import { cinemaScenes } from './cinemaScenes';
import { invitationScenes } from './invitationScenes';
import { typography } from './openingArt';
import { HEIGHT, WIDTH, type SceneFrame } from './scene';
import { typographyScenes, verticalColumns } from './typographyScenes';

const scenes = {
  ...typographyScenes,
  ...invitationScenes,
  ...cinemaScenes,
  ...celebrationScenes,
};

function image(name: string) {
  return {
    src: name,
    naturalWidth: 750,
    naturalHeight: 1624,
  } as HTMLImageElement;
}

function drawing() {
  const fillText = jest.fn();
  const drawImage = jest.fn();
  const target = {
    font: '',
    globalAlpha: 1,
    fillText,
    drawImage,
    measureText(text: string) {
      const fontSize = Number(this.font.match(/(\d+)px/)?.[1] ?? 30);
      return {
        width: Array.from(text).reduce(
          (width, character) =>
            width + (/[가-힣]/.test(character) ? fontSize : fontSize * 0.52),
          0
        ),
      };
    },
    createLinearGradient: () => ({ addColorStop: jest.fn() }),
    createRadialGradient: () => ({ addColorStop: jest.fn() }),
  };
  const context = new Proxy(target, {
    get(object, key, receiver) {
      return Reflect.has(object, key)
        ? Reflect.get(object, key, receiver)
        : jest.fn();
    },
  }) as unknown as CanvasRenderingContext2D;
  return { context, fillText, drawImage };
}

function frame(time: number, poster?: HTMLImageElement): SceneFrame {
  return {
    time,
    bounds: { x: -229, y: 0, width: WIDTH + 458, height: HEIGHT },
    sidePull: 0,
    rasterScale: 0.34,
    poster: poster ?? null,
    photo: null,
  };
}

describe('추가 오프닝 장면', () => {
  const originalPath = Object.getOwnPropertyDescriptor(globalThis, 'Path2D');

  beforeEach(() => {
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    Object.defineProperty(globalThis, 'Path2D', {
      configurable: true,
      value: class {},
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalPath) Object.defineProperty(globalThis, 'Path2D', originalPath);
    else Reflect.deleteProperty(globalThis, 'Path2D');
  });

  it.each(Object.entries(scenes))(
    '%s 장면은 사진 없이 재생하고 공개 표지로 이어진다',
    (_, scene) => {
      const { context, drawImage } = drawing();
      const poster = image('public-cover');
      const draw = scene.createScene(context, {
        message:
          '우리의 가장 아름다운 날, 오래 기억하고 싶은 분들과 함께합니다.',
        subtitle: '여러분을 모시고 싶은 소중한 날',
        posterNames: ['박민성', '김아현'],
        posterDate: '2027.03.14',
        textStyle: { fontSize: 96, lineHeight: 2, letterSpacing: 3 },
      });
      expect(() => {
        draw(frame(0));
        draw(frame(1.64));
        draw(frame(2.84));
        draw(frame(scene.duration - 0.02, poster));
      }).not.toThrow();
      expect(drawImage.mock.calls.some(([source]) => source === poster)).toBe(
        true
      );
    }
  );

  it('세로쓰기는 단어 중간에서 줄을 바꾸지 않는다', () => {
    const columns = verticalColumns('책방 마당의 작은 결혼식에 초대합니다');

    expect(columns.map(column => column.join(''))).toEqual([
      '책방 마당의 작은',
      '결혼식에 초대합니다',
    ]);
  });

  it.each(['waxSeal', 'storybook', 'filmProjector', 'memoryCollage'] as const)(
    '%s 장면은 사진을 표지에 인쇄된 사진 자리로 옮긴다',
    kind => {
      const { context, drawImage } = drawing();
      const poster = image('public-cover');
      const scene = scenes[kind];
      scene.createScene(context, {
        posterPhotoCrop: { x: 0.2, y: 0.25, width: 0.6, height: 0.5 },
      })(frame(scene.duration - 0.02, poster));

      const [source, , , , , ...slot] = drawImage.mock.lastCall ?? [];
      expect(source).toBe(poster);
      [150, 406, 450, 812].forEach((edge, index) =>
        expect(slot[index]).toBeCloseTo(edge, 0)
      );
    }
  );

  it('타자기에서 한글 문구의 앞부분을 글자 단위로 표시한다', () => {
    const { context, fillText } = drawing();
    typography(context, '우리를 축하해요', { width: 410, size: 46 }).type(
      0,
      0,
      '#352a2a',
      0.24,
      true
    );
    expect(fillText).toHaveBeenCalledWith('우리', 0, 0, 410);
  });

  it('사용자 글자 크기와 줄 간격을 좁은 제목 영역에 맞춰 조정한다', () => {
    const { context, fillText } = drawing();
    const content =
      '우리의 가장 아름다운 날 오래 기억하고 싶은 분들과 함께합니다';
    const title = typography(context, content, {
      width: 420,
      size: 40,
      maxLines: 3,
      maxHeight: 132,
      style: { fontSize: 96, lineHeight: 2 },
    });
    title.draw(375, 600, '#352a2a');
    expect(title.height).toBeLessThanOrEqual(132);
    expect(fillText.mock.calls.map(([line]) => line).join(' ')).toBe(content);
  });

  it('필름 영사기의 카운트다운을 끄면 숫자를 그리지 않는다', () => {
    const { context, fillText } = drawing();
    cinemaScenes.filmProjector.createScene(context, { filmCountdown: false })(
      frame(0.3)
    );
    expect(fillText.mock.calls.map(([label]) => label)).not.toContain('3');
  });

  it('콜라주가 대표 이미지와 추가 공개 이미지 2장을 모두 그린다', () => {
    const { context, drawImage } = drawing();
    const primary = image('primary');
    const more = [image('first'), image('second')];
    cinemaScenes.memoryCollage.createScene(
      context,
      {}
    )({
      ...frame(2.5),
      photo: primary,
      photos: [primary, ...more],
    });
    expect(drawImage.mock.calls.map(([source]) => source)).toEqual([
      ...more,
      primary,
    ]);
  });
});
