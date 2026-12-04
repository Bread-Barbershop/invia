import { mountOpeningPlayer } from './openingPlayer';

jest.mock('./giftScene', () => ({
  ...jest.requireActual('./giftScene'),
  createGiftScene: () => jest.fn(),
}));

jest.mock('./ribbonScene', () => ({
  ...jest.requireActual('./ribbonScene'),
  createRibbonScene: () => jest.fn(),
}));

describe('매듭 오프닝 재생', () => {
  const path = globalThis.Path2D;
  const matchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  function setup(reducedMotion = false) {
    const stage = document.createElement('button');
    const canvas = document.createElement('canvas');
    const onComplete = jest.fn();
    const onMode = jest.fn();
    Object.defineProperties(stage, {
      clientWidth: { value: 375 },
      clientHeight: { value: 812 },
    });
    jest.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      width: 187.5,
      height: 406,
    } as DOMRect);
    jest.spyOn(canvas, 'getContext').mockReturnValue({
      setTransform: jest.fn(),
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
      { kind: 'gift' },
      onMode,
      onComplete
    );
    return { player, frames, onMode, onComplete };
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

  it('축소된 화면에서 술을 끌어 놓으면 재생하고 같은 입력의 클릭은 무시한다', () => {
    const { player, frames, onMode, onComplete } = setup();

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

  it('재생 중 오프닝이 제거되면 예약된 프레임을 취소한다', () => {
    const { player, frames, onComplete } = setup();

    player.toggle();
    const [pending] = frames.values();
    player.dispose();
    pending(5_100);

    expect(frames.size).toBe(0);
    expect(onComplete).not.toHaveBeenCalled();
  });
});
