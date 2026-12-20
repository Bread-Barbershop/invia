import {
  compressImage,
  compressImages,
  prepareReplacementImage,
} from './imageCompression';

function createFile(sizeBytes: number, type: string, name = 'test.jpg') {
  const buffer = new Uint8Array(sizeBytes);
  return new File([buffer], name, { type });
}

describe('compressImage', () => {
  const LARGE_SIZE = 2 * 1024 * 1024; // 2MB (임계값 1.5MB 초과)
  const SMALL_SIZE = 100 * 1024; // 100KB (임계값 이하)

  let toBlobSpy: jest.SpyInstance;

  beforeEach(() => {
    (global as unknown as { createImageBitmap: jest.Mock }).createImageBitmap =
      jest.fn().mockResolvedValue({
        width: 4000,
        height: 3000,
        close: jest.fn(),
      });

    toBlobSpy = jest
      .spyOn(HTMLCanvasElement.prototype, 'toBlob')
      .mockImplementation((callback: any) => {
        callback(new Blob([new Uint8Array(500 * 1024)], { type: 'image/jpeg' }));
      });

    jest
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue({ drawImage: jest.fn() } as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('임계값 이하 파일은 압축을 건너뛰고 원본을 그대로 반환한다', async () => {
    const file = createFile(SMALL_SIZE, 'image/jpeg');
    const result = await compressImage(file);

    expect(result).toBe(file);
    expect(
      (global as unknown as { createImageBitmap: jest.Mock }).createImageBitmap
    ).not.toHaveBeenCalled();
  });

  it('임계값을 초과하는 파일은 압축되어 크기가 줄어든다', async () => {
    const file = createFile(LARGE_SIZE, 'image/jpeg');
    const result = await compressImage(file);

    expect(result.size).toBeLessThan(file.size);
    expect(result.type).toBe('image/jpeg');
    expect(result.name).toBe(file.name);
  });

  it('GIF는 임계값과 무관하게 압축 대상에서 제외한다', async () => {
    const file = createFile(LARGE_SIZE, 'image/gif');
    const result = await compressImage(file);

    expect(result).toBe(file);
  });

  it('SVG는 임계값과 무관하게 압축 대상에서 제외한다', async () => {
    const file = createFile(LARGE_SIZE, 'image/svg+xml');
    const result = await compressImage(file);

    expect(result).toBe(file);
  });

  it('createImageBitmap 디코딩 실패 시 원본 File로 폴백한다', async () => {
    (
      global as unknown as { createImageBitmap: jest.Mock }
    ).createImageBitmap.mockRejectedValue(new Error('decode failed'));

    const file = createFile(LARGE_SIZE, 'image/jpeg');
    const result = await compressImage(file);

    expect(result).toBe(file);
  });

  it('압축 결과가 원본보다 크면 원본을 그대로 반환한다', async () => {
    toBlobSpy.mockImplementation((callback: any) => {
        callback(new Blob([new Uint8Array(LARGE_SIZE * 2)], { type: 'image/jpeg' }));
      });

    const file = createFile(LARGE_SIZE, 'image/jpeg');
    const result = await compressImage(file);

    expect(result).toBe(file);
  });
});

describe('compressImages', () => {
  beforeEach(() => {
    (global as unknown as { createImageBitmap: jest.Mock }).createImageBitmap =
      jest.fn().mockResolvedValue({
        width: 4000,
        height: 3000,
        close: jest.fn(),
      });

    jest
      .spyOn(HTMLCanvasElement.prototype, 'toBlob')
      .mockImplementation((callback: any) => {
        callback(new Blob([new Uint8Array(500 * 1024)], { type: 'image/jpeg' }));
      });

    jest
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue({ drawImage: jest.fn() } as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('여러 파일을 병렬로 압축하여 반환한다', async () => {
    const files = [
      createFile(2 * 1024 * 1024, 'image/jpeg', 'a.jpg'),
      createFile(2 * 1024 * 1024, 'image/jpeg', 'b.jpg'),
    ];
    const results = await compressImages(files);

    expect(results).toHaveLength(2);
    results.forEach((result, index) => {
      expect(result.size).toBeLessThan(files[index].size);
    });
  });
});

describe('prepareReplacementImage', () => {
  const createObjectURL = URL.createObjectURL;
  const revokeObjectURL = URL.revokeObjectURL;
  const sourceSize = 2 * 1024 * 1024;
  let decode: jest.Mock;

  beforeEach(() => {
    decode = jest.fn().mockResolvedValue(undefined);
    jest.spyOn(window, 'Image').mockImplementation(() => {
      const image = document.createElement('img');
      Object.defineProperties(image, {
        decode: { value: decode },
        naturalWidth: { value: 4000 },
        naturalHeight: { value: 3000 },
      });
      return image;
    });
    URL.createObjectURL = jest.fn().mockReturnValue('blob:replacement');
    URL.revokeObjectURL = jest.fn();
    jest
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue({
        drawImage: jest.fn(),
      } as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => {
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    jest.restoreAllMocks();
  });

  it('작은 파일도 브라우저에서 디코딩할 수 없으면 교체 준비에 실패한다', async () => {
    decode.mockRejectedValueOnce(new Error('decode failed'));
    const file = createFile(10, 'image/jpeg');

    await expect(
      prepareReplacementImage(file, new AbortController().signal)
    ).rejects.toMatchObject({ code: 'decode_failed' });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:replacement');
  });

  it('디코딩이 끝나지 않으면 제한 시간 뒤 URL을 해제한다', async () => {
    jest.useFakeTimers();
    try {
      decode.mockReturnValueOnce(new Promise(() => {}));
      const file = createFile(10, 'image/jpeg');
      const result = expect(
        prepareReplacementImage(file, new AbortController().signal)
      ).rejects.toMatchObject({ code: 'timeout' });

      jest.advanceTimersByTime(15000);

      await result;
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:replacement');
    } finally {
      jest.useRealTimers();
    }
  });

  it('큰 파일 압축에 실패하면 원본 파일로 폴백하지 않는다', async () => {
    jest
      .spyOn(HTMLCanvasElement.prototype, 'toBlob')
      .mockImplementation(callback => callback(null));
    const file = createFile(sourceSize, 'image/jpeg');

    await expect(
      prepareReplacementImage(file, new AbortController().signal)
    ).rejects.toThrow('image compression failed');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:replacement');
  });

  it('준비된 교체 파일은 기본 압축을 다시 실행하지 않는다', async () => {
    const toBlob = jest
      .spyOn(HTMLCanvasElement.prototype, 'toBlob')
      .mockImplementation(callback => {
        callback(
          new Blob([new Uint8Array(sourceSize)], { type: 'image/jpeg' })
        );
      });
    const file = createFile(sourceSize, 'image/jpeg');
    const createImageBitmap = globalThis.createImageBitmap;
    const bitmap = jest.fn();
    globalThis.createImageBitmap = bitmap;
    try {
      const prepared = await prepareReplacementImage(
        file,
        new AbortController().signal
      );

      expect(prepared).toBe(file);
      await expect(compressImage(prepared)).resolves.toBe(prepared);
      expect(toBlob).toHaveBeenCalledTimes(1);
      expect(bitmap).not.toHaveBeenCalled();
    } finally {
      globalThis.createImageBitmap = createImageBitmap;
    }
  });
});
