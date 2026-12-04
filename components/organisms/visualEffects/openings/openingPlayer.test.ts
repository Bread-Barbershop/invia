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

describe('매듭 오프닝 재생', () => {
  const path = globalThis.Path2D;
  const matchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  function setup(
    reducedMotion = false,
    kind: OpeningOptions['kind'] = 'gift',
    options: Omit<OpeningOptions, 'kind'> = {}
  ) {
    const stage = document.createElement('button');
    const canvas = document.createElement('canvas');
    const onComplete = jest.fn();
    const onMode = jest.fn();
    const setTransform = jest.fn();
    Object.defineProperties(stage, {
      clientWidth: { value: 375 },
      clientHeight: { value: 812 },
    });
    jest.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      width: 187.5,
      height: 406,
    } as DOMRect);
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
    jest.spyOn(performance, 'now').mockReturnValue(0);
    const player = mountOpeningPlayer(
      stage,
      canvas,
      { kind, ...options },
      onMode,
      onComplete
    );
    const ready = () => waitFor(() => expect(setTransform).toHaveBeenCalled());
    return { player, frames, onMode, onComplete, ready };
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

  it('축소된 화면에서 술을 끌어 놓으면 재생하고 같은 입력의 클릭은 무시한다', async () => {
    const { player, frames, onMode, onComplete, ready } = setup();
    await ready();

    const pointer = { pointerId: 1, clientX: 130, clientY: 250 };
    expect(player.beginDrag(pointer)).toBe(true);
    // 2.3 physical pixels reach the opening threshold only after accounting for the preview transform.
    player.moveDrag({ ...pointer, clientY: 252.3 });
    player.endDrag(pointer.pointerId);
    player.stageClick(false);

    expect(onMode.mock.calls).toEqual([['idle'], ['playing']]);
    for (const [id, tick] of frames) {
      frames.delete(id);
      tick(5_100);
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
    player.dispose();
  });

  it('동작 줄이기를 설정한 사용자는 즉시 본문으로 이동한다', () => {
    const { player, frames, onComplete } = setup(true);

    player.toggle();
    player.finish();

    expect(frames.size).toBe(0);
    expect(onComplete).toHaveBeenCalledTimes(1);
    player.dispose();
  });

  it('재생 중 오프닝이 제거되면 예약된 프레임을 취소한다', async () => {
    const { player, frames, onComplete, ready } = setup();
    await ready();

    player.toggle();
    const [pending] = frames.values();
    player.dispose();
    pending(5_100);

    expect(frames.size).toBe(0);
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('폴라로이드는 준비된 뒤 자동으로 재생한다', async () => {
    const { player, ready, frames, onMode } = setup(false, 'polaroid');
    await ready();

    expect(onMode.mock.calls).toEqual([['idle'], ['playing']]);
    expect(frames.size).toBe(1);
    player.dispose();
  });

  it('재생 중 장면 그리기가 실패하면 본문을 열고 다음 프레임을 만들지 않는다', async () => {
    const { player, ready, frames, onComplete } = setup(false, 'polaroid');
    await ready();
    mockPolaroidPaint.mockImplementationOnce(() => { throw new Error('Unsupported image'); });
    const [next] = frames.entries();
    frames.delete(next[0]);
    next[1](33);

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

  it('이미 로드된 탭 방식 오프닝은 열려고 누를 때까지 기다린다', async () => {
    jest.useFakeTimers();
    const { player, ready, onComplete } = setup(false, 'birthdayPost');
    await ready();
    jest.advanceTimersByTime(6_000);
    expect(onComplete).not.toHaveBeenCalled();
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

  it('첫돌 우체국은 모듈을 기다리는 동안 누른 열기 동작을 이어서 재생한다', async () => {
    const { player, ready, onMode } = setup(false, 'birthdayPost');
    expect(onMode.mock.calls).toEqual([['idle']]);
    player.stageClick(true);
    await ready();

    expect(onMode.mock.calls).toEqual([['idle'], ['playing']]);
    player.dispose();
  });

  it('동작 줄이기에서 봉투는 준비 후에도 열기 입력을 기다린다', async () => {
    const { player, ready, frames, onMode, onComplete } = setup(
      true,
      'birthdayPost'
    );
    await ready();

    expect(onMode.mock.calls).toEqual([['idle']]);
    expect(frames.size).toBe(0);
    player.stageClick(true);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(frames.size).toBe(0);
    player.dispose();
  });
});
