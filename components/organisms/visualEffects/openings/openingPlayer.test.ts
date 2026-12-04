import { waitFor } from '@testing-library/react';

import { mountOpeningPlayer, type OpeningOptions } from './openingPlayer';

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
  createPolaroidScene: () => jest.fn(),
}));

jest.mock('./birthdayPostScene', () => ({
  BIRTHDAY_POST_DURATION: 4.45,
  createBirthdayPostScene: () => jest.fn(),
}));

describe('매듭 오프닝 재생', () => {
  const path = globalThis.Path2D;
  const matchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  function setup(reducedMotion = false, kind: OpeningOptions['kind'] = 'gift') {
    const stage = document.createElement('button');
    const canvas = document.createElement('canvas');
    const onComplete = jest.fn();
    const onMode = jest.fn();
    const onReady = jest.fn();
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
      { kind, onReady },
      onMode,
      onComplete
    );
    const ready = () => waitFor(() => expect(setTransform).toHaveBeenCalled());
    return { player, frames, onMode, onComplete, onReady, ready };
  }

  afterEach(() => {
    jest.restoreAllMocks();
    Object.defineProperty(globalThis, 'Path2D', {
      configurable: true,
      value: path,
    });
    if (matchMedia) Object.defineProperty(window, 'matchMedia', matchMedia);
    else Reflect.deleteProperty(window, 'matchMedia');
  });

  it('첫 오프닝 그림을 캔버스에 그린 뒤에만 준비 완료를 알린다', async () => {
    const { player, frames, onReady, ready } = setup(false, 'polaroid');
    await ready();

    expect(onReady).not.toHaveBeenCalled();
    for (const [id, tick] of [...frames]) {
      frames.delete(id);
      tick(16);
    }
    expect(onReady).toHaveBeenCalledTimes(1);
    player.dispose();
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
