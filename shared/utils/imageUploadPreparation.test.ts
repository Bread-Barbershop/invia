import {
  dataUrlByteLength,
  describeImagePreparationError,
  ImagePreparationError,
  prepareImageForCanvas,
} from './imageUploadPreparation';

const DATA_URL = 'data:image/webp;base64,AAAAAAAAAAAAAAAAAAAAAAAA';

function createImageFile(
  type = 'image/jpeg',
  sizeBytes = 1024,
  name = 'photo.jpg'
) {
  return new File([new Uint8Array(sizeBytes)], name, { type });
}

describe('prepareImageForCanvas', () => {
  let toDataUrlSpy: jest.SpyInstance;
  let getContextSpy: jest.SpyInstance;
  let closeSpy: jest.Mock;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    closeSpy = jest.fn();
    (global as unknown as { createImageBitmap: jest.Mock }).createImageBitmap =
      jest.fn().mockResolvedValue({
        width: 4000,
        height: 3000,
        close: closeSpy,
      });

    getContextSpy = jest
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue({
        drawImage: jest.fn(),
        imageSmoothingEnabled: false,
        imageSmoothingQuality: 'low',
      } as unknown as CanvasRenderingContext2D);

    toDataUrlSpy = jest
      .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
      .mockReturnValue(DATA_URL);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    (URL as unknown as { createObjectURL: unknown }).createObjectURL =
      originalCreateObjectURL;
    (URL as unknown as { revokeObjectURL: unknown }).revokeObjectURL =
      originalRevokeObjectURL;
  });

  it('긴 변을 maxDimension(기본 1600)에 맞춰 비율을 유지한 채 줄인다', async () => {
    const result = await prepareImageForCanvas(createImageFile());

    expect(result).toMatchObject({
      width: 1600,
      height: 1200,
      resized: true,
      decoder: 'bitmap',
      dataUrl: DATA_URL,
    });
    expect(getContextSpy).toHaveBeenCalled();
    expect(closeSpy).toHaveBeenCalled();
  });

  it('세로 사진도 긴 변 기준으로 줄인다', async () => {
    (global as unknown as { createImageBitmap: jest.Mock }).createImageBitmap =
      jest.fn().mockResolvedValue({
        width: 3000,
        height: 4000,
        close: closeSpy,
      });

    const result = await prepareImageForCanvas(createImageFile());

    expect(result).toMatchObject({ width: 1200, height: 1600, resized: true });
  });

  it('이미 작은 사진은 확대하지 않는다', async () => {
    (global as unknown as { createImageBitmap: jest.Mock }).createImageBitmap =
      jest.fn().mockResolvedValue({
        width: 800,
        height: 600,
        close: closeSpy,
      });

    const result = await prepareImageForCanvas(createImageFile());

    expect(result).toMatchObject({ width: 800, height: 600, resized: false });
  });

  it('호출부가 지정한 maxDimension·quality를 사용한다', async () => {
    const result = await prepareImageForCanvas(createImageFile(), {
      maxDimension: 1024,
      quality: 0.82,
    });

    expect(result).toMatchObject({ width: 1024, height: 768 });
    expect(toDataUrlSpy).toHaveBeenCalledWith('image/webp', 0.82);
  });

  it('WebP를 지원하지 않으면 투명도를 보존하는 PNG를 사용한다', async () => {
    const png = 'data:image/png;base64,PNGPNG';
    toDataUrlSpy.mockReturnValueOnce(png);

    const result = await prepareImageForCanvas(createImageFile());

    expect(toDataUrlSpy).toHaveBeenNthCalledWith(1, 'image/webp', 0.8);
    expect(toDataUrlSpy).toHaveBeenCalledTimes(1);
    expect(result.dataUrl).toBe(png);
  });

  it('원본·결과 용량을 함께 돌려준다', async () => {
    const result = await prepareImageForCanvas(createImageFile('image/jpeg', 8 * 1024 * 1024));

    expect(result.originalBytes).toBe(8 * 1024 * 1024);
    expect(result.preparedBytes).toBe(dataUrlByteLength(DATA_URL));
    expect(result.preparedBytes).toBeLessThan(result.originalBytes);
  });

  it.each(['photo.jpg', 'photo.JPEG', 'photo.png', 'photo.webp'])(
    '형식 정보가 없는 %s도 디코딩하고 다시 인코딩한다',
    async name => {
      const result = await prepareImageForCanvas(createImageFile('', 512, name));
      expect(result.decoder).toBe('bitmap');
      expect(toDataUrlSpy).toHaveBeenCalled();
    }
  );

  it.each([['', 'file.pdf'], ['application/pdf', 'photo.jpg']])(
    '사진인지 확인할 수 없는 파일은 거부한다 (%s, %s)',
    async (type, name) => {
      await expect(prepareImageForCanvas(createImageFile(type, 512, name)))
        .rejects.toMatchObject({ code: 'unsupported_type' });
      expect(toDataUrlSpy).not.toHaveBeenCalled();
    }
  );

  it('이미지가 아닌 파일은 unsupported_type으로 거부한다', async () => {
    const file = new File(['pdf'], 'invitation.pdf', { type: 'application/pdf' });

    await expect(prepareImageForCanvas(file)).rejects.toMatchObject({
      code: 'unsupported_type',
    });
    expect(
      (global as unknown as { createImageBitmap: jest.Mock }).createImageBitmap
    ).not.toHaveBeenCalled();
  });

  it('허용 용량(40MB)을 넘는 파일은 디코드 전에 too_large로 거부한다', async () => {
    const hugeFile = {
      type: 'image/jpeg',
      size: 41 * 1024 * 1024,
      name: 'huge.jpg',
    } as unknown as File;

    await expect(prepareImageForCanvas(hugeFile)).rejects.toMatchObject({
      code: 'too_large',
    });
  });

  it('createImageBitmap을 쓸 수 없으면 <img> 디코드로 폴백한다', async () => {
    delete (global as unknown as { createImageBitmap?: unknown }).createImageBitmap;
    const createObjectURL = jest.fn(() => 'blob:photo');
    const revokeObjectURL = jest.fn();
    (URL as unknown as { createObjectURL: unknown }).createObjectURL = createObjectURL;
    (URL as unknown as { revokeObjectURL: unknown }).revokeObjectURL = revokeObjectURL;
    jest.spyOn(window, 'Image').mockImplementation(() => {
      const image = { naturalWidth: 3200, naturalHeight: 2400 } as HTMLImageElement;
      // onload 핸들러가 등록된 뒤에 호출되도록 비동기로 실행한다.
      setTimeout(() => image.onload?.(new Event('load')), 0);
      return image;
    });

    const result = await prepareImageForCanvas(createImageFile());

    expect(result).toMatchObject({ width: 1600, height: 1200, decoder: 'image' });
    expect(createObjectURL).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:photo');
  });

  it('브라우저가 디코드하지 못하면 decode_failed로 끝나고 무한 대기하지 않는다', async () => {
    (global as unknown as { createImageBitmap: jest.Mock }).createImageBitmap =
      jest.fn().mockRejectedValue(new Error('unsupported image'));
    (URL as unknown as { createObjectURL: unknown }).createObjectURL = jest.fn(
      () => 'blob:broken'
    );
    (URL as unknown as { revokeObjectURL: unknown }).revokeObjectURL = jest.fn();
    jest.spyOn(window, 'Image').mockImplementation(() => {
      const image = {} as HTMLImageElement;
      setTimeout(() => image.onerror?.(new Event('error')), 0);
      return image;
    });

    await expect(prepareImageForCanvas(createImageFile())).rejects.toMatchObject({
      code: 'decode_failed',
    });
  });

  it.each(['image/gif', 'image/svg+xml'])(
    '%s 디코드를 확인한 후 원본을 유지한다',
    async type => {
      const file = new File(['original'], 'image', { type });
      jest.spyOn(window, 'Image').mockImplementation(() => {
        const image = {
          naturalWidth: 10,
          naturalHeight: 10,
        } as HTMLImageElement;
        setTimeout(() => image.onload?.(new Event('load')), 0);
        return image;
      });
      const result = await prepareImageForCanvas(file);

      expect(result.decoder).toBe('passthrough');
      expect(result.dataUrl).toBe(`data:${type};base64,b3JpZ2luYWw=`);
      expect(
        (global as unknown as { createImageBitmap: jest.Mock })
          .createImageBitmap
      ).not.toHaveBeenCalled();
    }
  );

  it.each(['image/gif', 'image/svg+xml'])(
    '손상된 %s를 디코드 오류로 거부한다',
    async type => {
      jest.spyOn(window, 'Image').mockImplementation(() => {
        const image = {} as HTMLImageElement;
        setTimeout(() => image.onerror?.(new Event('error')), 0);
        return image;
      });
      await expect(
        prepareImageForCanvas(createImageFile(type))
      ).rejects.toMatchObject({
        code: 'decode_failed',
      });
    }
  );

  it('비트맵 디코드가 멈추면 시간 제한 후 재시도할 수 있고 늦게 완료된 비트맵을 닫는다', async () => {
    jest.useFakeTimers();
    let resolveBitmap!: Parameters<ConstructorParameters<typeof Promise<ImageBitmap>>[0]>[0];
    const bitmapMock = (global as unknown as { createImageBitmap: jest.Mock })
      .createImageBitmap;
    bitmapMock.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveBitmap = resolve;
        })
    );
    const first = prepareImageForCanvas(createImageFile());
    const rejected = expect(first).rejects.toMatchObject({
      code: 'timeout',
    });
    await jest.advanceTimersByTimeAsync(15000);
    await rejected;
    const retry = await prepareImageForCanvas(createImageFile());
    expect(retry.decoder).toBe('bitmap');
    const lateClose = jest.fn();
    resolveBitmap({
      width: 10,
      height: 10,
      close: lateClose,
    } as unknown as ImageBitmap);
    await jest.advanceTimersByTimeAsync(0);
    expect(lateClose).toHaveBeenCalledTimes(1);
  });

  it('비트맵 옵션 폴백도 최초 요청의 시간 제한을 따른다', async () => {
    jest.useFakeTimers();
    const bitmapMock = (global as unknown as { createImageBitmap: jest.Mock })
      .createImageBitmap;
    bitmapMock.mockImplementationOnce(() => new Promise((_, reject) => {
      setTimeout(() => reject(new Error('unsupported option')), 5000);
    })).mockImplementationOnce(() => new Promise(() => {}));
    const result = prepareImageForCanvas(createImageFile());
    const rejected = expect(result).rejects.toMatchObject({
      code: 'timeout',
    });
    await jest.advanceTimersByTimeAsync(0);
    expect(bitmapMock).toHaveBeenCalledTimes(1);
    expect(bitmapMock.mock.calls[0]).toHaveLength(2);
    await jest.advanceTimersByTimeAsync(5000);
    expect(bitmapMock).toHaveBeenCalledTimes(2);
    expect(bitmapMock.mock.calls[1]).toHaveLength(1);
    await jest.advanceTimersByTimeAsync(9999);
    expect(jest.getTimerCount()).toBe(1);
    await jest.advanceTimersByTimeAsync(1);
    await rejected;
  });

  it('이미지 디코드가 멈추면 시간 제한 후 객체 URL을 해제한다', async () => {
    jest.useFakeTimers();
    delete (global as unknown as { createImageBitmap?: unknown })
      .createImageBitmap;
    (URL as unknown as { createObjectURL: unknown }).createObjectURL = jest.fn(
      () => 'blob:pending'
    );
    const revoke = jest.fn();
    (URL as unknown as { revokeObjectURL: unknown }).revokeObjectURL = revoke;
    jest
      .spyOn(window, 'Image')
      .mockImplementation(() => ({}) as HTMLImageElement);
    const result = prepareImageForCanvas(createImageFile());
    const rejected = expect(result).rejects.toMatchObject({
      code: 'timeout',
    });
    await Promise.resolve();
    jest.advanceTimersByTime(15000);
    await rejected;
    expect(revoke).toHaveBeenCalledWith('blob:pending');
  });

  it('canvas 2D 컨텍스트를 얻지 못하면 decode_failed로 안내한다', async () => {
    getContextSpy.mockReturnValue(null);

    await expect(prepareImageForCanvas(createImageFile())).rejects.toBeInstanceOf(
      ImagePreparationError
    );
  });
});

describe('describeImagePreparationError', () => {
  it.each([
    ['unsupported_type', '사진 파일만 올릴 수 있어요'],
    ['too_large', '40MB 이하'],
    ['timeout', '시간이 너무 오래 걸렸어요. 다시 시도해주세요'],
    ['decode_failed', 'JPG나 PNG로 저장한 뒤'],
  ] as const)('%s 코드는 사용자가 바로 조치할 수 있는 문구를 준다', (code, expected) => {
    expect(describeImagePreparationError(new ImagePreparationError(code, 'raw'))).toContain(
      expected
    );
  });

  it('알 수 없는 오류는 재시도 안내 문구로 바꾼다', () => {
    expect(describeImagePreparationError(new Error('boom'))).toBe(
      '사진을 준비하지 못했어요. 잠시 후 다시 시도해주세요.'
    );
  });
});

describe('dataUrlByteLength', () => {
  it('base64 패딩을 반영해 실제 바이트 수를 계산한다', () => {
    expect(dataUrlByteLength('data:image/png;base64,QUJD')).toBe(3); // "ABC"
    expect(dataUrlByteLength('data:image/png;base64,QUJDRA==')).toBe(4); // "ABCD"
    expect(dataUrlByteLength('data:image/png;base64,QUJDREU=')).toBe(5); // "ABCDE"
    expect(dataUrlByteLength('not-a-data-url')).toBe(0);
  });
});
