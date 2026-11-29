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

  it('WebP를 지원하지 않는 브라우저에서는 JPEG로 다시 인코딩한다', async () => {
    toDataUrlSpy
      .mockReturnValueOnce('data:image/png;base64,PNGPNG')
      .mockReturnValueOnce(DATA_URL);

    const result = await prepareImageForCanvas(createImageFile());

    expect(toDataUrlSpy).toHaveBeenNthCalledWith(1, 'image/webp', 0.8);
    expect(toDataUrlSpy).toHaveBeenNthCalledWith(2, 'image/jpeg', 0.8);
    expect(result.dataUrl).toBe(DATA_URL);
  });

  it('원본·결과 용량을 함께 돌려준다', async () => {
    const result = await prepareImageForCanvas(createImageFile('image/jpeg', 8 * 1024 * 1024));

    expect(result.originalBytes).toBe(8 * 1024 * 1024);
    expect(result.preparedBytes).toBe(dataUrlByteLength(DATA_URL));
    expect(result.preparedBytes).toBeLessThan(result.originalBytes);
  });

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

  it('GIF·SVG는 애니메이션·벡터 손실을 막기 위해 원본을 그대로 통과시킨다', async () => {
    const gif = createImageFile('image/gif', 2048, 'party.gif');

    const result = await prepareImageForCanvas(gif);

    expect(result.decoder).toBe('passthrough');
    expect(result.dataUrl.startsWith('data:image/gif;base64,')).toBe(true);
    expect(
      (global as unknown as { createImageBitmap: jest.Mock }).createImageBitmap
    ).not.toHaveBeenCalled();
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
