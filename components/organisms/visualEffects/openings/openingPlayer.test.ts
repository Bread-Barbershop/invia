import { waitFor } from '@testing-library/react';

import { mountOpeningPlayer, type OpeningOptions } from './openingPlayer';

const mockPolaroidPaint = jest.fn();

jest.mock('./giftScene', () => ({
  ...jest.requireActual('./giftScene'),
  createGiftScene: () => jest.fn(),
}));

jest.mock('./ribbonScene', () => ({
  ...jest.requireActual('./ribbonScene'),
  createRibbonScene: () => jest.fn(),
}));

jest.mock('./polaroidScene', () => ({
  POLAROID_DURATION: 3.8,
  createPolaroidScene: () => mockPolaroidPaint,
}));

// The chunk promise stays pending when a connection drops mid-request.
jest.mock('./cinemaScenes', () => ({
  __esModule: true,
  then: () => {},
}));

jest.mock('./birthdayPostScene', () => ({
  BIRTHDAY_POST_DURATION: 4.45,
  createBirthdayPostScene: () => jest.fn(),
}));

jest.mock('./invitationScenes', () => ({
  invitationScenes: {
    waxSeal: { duration: 4.2, createScene: () => jest.fn() },
  },
}));

describe('캔버스 오프닝 자동 재생', () => {
  const path = globalThis.Path2D;
  const matchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  function setup(
    reducedMotion = false,
    kind: OpeningOptions['kind'] = 'gift',
    options: Omit<OpeningOptions, 'kind'> = {},
    content?: HTMLElement
  ) {
    const stage = document.createElement('div');
    const canvas = document.createElement('canvas');
    const onComplete = jest.fn();
    const onReady = jest.fn();
    const setTransform = jest.fn();
    Object.defineProperties(stage, {
      clientWidth: { value: 375 },
      clientHeight: { value: 812 },
    });
    jest
      .spyOn(stage, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(20, 50, 187.5, 406));
    jest.spyOn(canvas, 'getContext').mockReturnValue({
      setTransform,
    } as unknown as CanvasRenderingContext2D);
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({ matches: reducedMotion }),
    });
    Object.defineProperty(globalThis, 'Path2D', {
      configurable: true,
      value: class {},
    });
    const frames = new Map<
      number,
      Parameters<typeof requestAnimationFrame>[0]
    >();
    let nextFrame = 0;
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      frames.set(++nextFrame, callback);
      return nextFrame;
    });
    jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(id => {
      frames.delete(id);
    });
    const now = jest.spyOn(performance, 'now').mockReturnValue(0);
    const hidden = jest.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const player = mountOpeningPlayer(
      stage,
      canvas,
      { kind, ...options },
      onReady,
      onComplete,
      content
    );
    const ready = () => waitFor(() => expect(onReady).toHaveBeenCalledTimes(1));
    const paintFrame = (timestamp: number) => {
      const [id, tick] = Array.from(frames)[0];
      frames.delete(id);
      tick(timestamp);
    };
    return {
      canvas,
      setTransform,
      player,
      frames,
      onReady,
      onComplete,
      ready,
      now,
      hidden,
      paintFrame,
    };
  }

  afterEach(() => {
    mockPolaroidPaint.mockReset();
    jest.useRealTimers();
    jest.restoreAllMocks();
    Object.defineProperty(globalThis, 'Path2D', {
      configurable: true,
      value: path,
    });
    if (matchMedia) Object.defineProperty(window, 'matchMedia', matchMedia);
    else Reflect.deleteProperty(window, 'matchMedia');
  });

  it.each(['gift', 'ribbon', 'waxSeal', 'birthdayPost', 'polaroid'] as const)(
    '%s 오프닝은 저장된 탭 방식 설정과 관계없이 자동으로 재생한다',
    async kind => {
      const { player, frames, onComplete, ready, paintFrame } = setup(
        false,
        kind,
        { customization: { trigger: 'tap' } }
      );
      await ready();

      expect(frames.size).toBe(1);
      paintFrame(6_000);
      expect(onComplete).toHaveBeenCalledTimes(1);
      expect(frames.size).toBe(0);
      player.dispose();
    }
  );

  it('동작 줄이기를 설정한 사용자는 자동으로 본문으로 이동한다', async () => {
    jest.useFakeTimers();
    const { player, frames, onReady, onComplete } = setup(true, 'birthdayPost');
    await jest.advanceTimersByTimeAsync(0);

    expect(onReady).not.toHaveBeenCalled();
    expect(frames.size).toBe(0);
    expect(onComplete).toHaveBeenCalledTimes(1);
    player.dispose();
  });

  it('재생 중 오프닝이 제거되면 예약된 프레임을 취소한다', async () => {
    const { player, frames, onComplete, ready } = setup();
    await ready();

    const [pending] = frames.values();
    player.dispose();
    pending(5_100);

    expect(frames.size).toBe(0);
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('탭으로 돌아오면 숨겨진 시간을 제외하고 재생을 이어간다', async () => {
    const { player, ready, frames, onComplete, now, hidden, paintFrame } =
      setup(false, 'polaroid');
    await ready();

    now.mockReturnValue(500);
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(0);

    now.mockReturnValue(10_000);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(1);
    paintFrame(10_500);
    expect(onComplete).not.toHaveBeenCalled();
    expect(mockPolaroidPaint).toHaveBeenLastCalledWith(
      expect.objectContaining({ time: 1 })
    );
    paintFrame(13_400);
    expect(onComplete).toHaveBeenCalledTimes(1);
    player.dispose();
  });

  it('재생 중 장면 그리기가 실패하면 본문을 열고 다음 프레임을 만들지 않는다', async () => {
    const { player, ready, frames, onComplete, paintFrame } = setup(
      false,
      'polaroid'
    );
    await ready();
    mockPolaroidPaint.mockImplementationOnce(() => {
      throw new Error('Unsupported image');
    });
    paintFrame(33);

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(frames.size).toBe(0);
    player.dispose();
  });

  it('장면 모듈이 제한 시간 안에 도착하지 않으면 본문을 연다', async () => {
    jest.useFakeTimers();
    const { player, onComplete } = setup(false, 'memoryCollage');
    await jest.advanceTimersByTimeAsync(6_000);
    expect(onComplete).toHaveBeenCalledTimes(1);
    player.dispose();
  });

  it('표지 이미지가 지연되면 대기 한도 후 기본 장면으로 재생한다', async () => {
    jest.useFakeTimers();
    const { player, onReady } = setup(false, 'polaroid', {
      posterUrl: '/stalled.webp',
    });
    await jest.advanceTimersByTimeAsync(999);
    expect(onReady).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(1);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(mockPolaroidPaint).toHaveBeenCalledWith(
      expect.objectContaining({ time: 0, poster: null })
    );
    player.dispose();
  });

  it('프레임이 축소되어도 캔버스를 옮기지 않고 그림을 실제 첫 표지 자리에 맞춘다', async () => {
    const content = document.createElement('div');
    const visiblePoster = document.createElement('canvas');
    visiblePoster.dataset.openingPoster = '';
    content.appendChild(visiblePoster);
    jest
      .spyOn(visiblePoster, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(30, 65, 234.375, 507.5));
    const artwork = document.createElement('img');
    Object.defineProperties(artwork, {
      naturalWidth: { value: 375 },
      naturalHeight: { value: 812 },
    });
    jest.spyOn(window, 'Image').mockImplementation(() => artwork);
    const { canvas, setTransform, ready, paintFrame, player } = setup(
      false,
      'polaroid',
      { posterUrl: '/cover.webp' },
      content
    );
    artwork.dispatchEvent(new Event('load'));
    await ready();
    paintFrame(2500);
    paintFrame(3650);

    // 캔버스 자체를 옮기면 가장자리로 뒤쪽 페이지가 드러난다.
    expect(canvas.style.transform).toBe('');
    const pixelX = canvas.width / 375;
    const pixelY = canvas.height / 812;
    const [scaleX, , , scaleY, left, top] = setTransform.mock.lastCall ?? [];
    expect(scaleX).toBeCloseTo(0.5 * 1.25 * pixelX);
    expect(scaleY).toBeCloseTo(0.5 * 1.25 * pixelY);
    expect(left).toBeCloseTo(20 * pixelX);
    expect(top).toBeCloseTo(30 * pixelY);
    // 장면은 화면 끝까지 칠할 수 있도록 실제로 보이는 범위를 받는다.
    const { bounds } = mockPolaroidPaint.mock.lastCall?.[0] ?? {};
    expect(bounds.x).toBeCloseTo(-32);
    expect(bounds.y).toBeCloseTo(-48);
    expect(bounds.width).toBeCloseTo(600);
    expect(bounds.height).toBeCloseTo(1299.2);
    expect(Number(canvas.style.opacity)).toBeLessThan(1);
    player.dispose();
  });

  it('사진 숨김을 선택하면 대표 표지와 선택 사진을 요청하지 않는다', async () => {
    const createImage = jest.spyOn(window, 'Image');
    const { player, ready } = setup(false, 'polaroid', {
      posterUrl: '/cover.webp',
      photoUrl: '/photo.webp',
      photoUrls: ['/album.webp'],
      customization: { photoSource: 'none' },
    });
    await ready();
    expect(createImage).not.toHaveBeenCalled();
    player.dispose();
  });
});
