/**
 * 사진 업로드 "준비" 단계 공용 유틸.
 *
 * 스마트폰 원본 사진(5~15MB)을 그대로 base64 문자열로 만들면 문자열 복사와
 * 풀해상도 디코드가 겹쳐 모바일에서 수 초간 화면이 멈추고 메모리 사용량이 크게 늘어난다.
 * 여기서는 파일을 바로 `createImageBitmap`으로 디코드해 목표 크기로 한 번에 그린 뒤
 * WebP(미지원 브라우저는 PNG)로 인코딩한다. base64 중간 문자열을 만들지 않는다.
 *
 * - GIF/SVG는 애니메이션·벡터 손실을 막기 위해 원본을 그대로 data URL로 통과시킨다.
 * - 디코드 실패(HEIC 등 브라우저 미지원 형식)는 예외를 던지고, 호출부가 안내 문구를 띄운다.
 *   (기존 구현은 `img.onerror`를 처리하지 않아 Promise가 영구 대기했다.)
 */

export type ImagePreparationErrorCode =
  | 'unsupported_type'
  | 'too_large'
  | 'timeout'
  | 'decode_failed';

export class ImagePreparationError extends Error {
  readonly code: ImagePreparationErrorCode;

  constructor(code: ImagePreparationErrorCode, message: string) {
    super(message);
    this.name = 'ImagePreparationError';
    this.code = code;
  }
}

export interface PrepareImageOptions {
  /** 긴 변 기준 최대 크기(px). 원본이 더 작으면 확대하지 않는다. */
  maxDimension?: number;
  /** 인코딩 품질(0~1). */
  quality?: number;
  /** 우선 인코딩 포맷. WebP를 지원하지 않으면 PNG로 대체한다. */
  preferredType?: 'image/webp' | 'image/jpeg';
  /** 원본 파일 허용 최대 용량(byte). 초과 시 업로드 전에 안내한다. */
  maxSourceSizeBytes?: number;
}

export interface PreparedImage {
  dataUrl: string;
  /** 준비된(리사이즈 후) 이미지 크기 */
  width: number;
  height: number;
  originalBytes: number;
  preparedBytes: number;
  /** 원본이 maxDimension보다 커서 줄였는지 여부 */
  resized: boolean;
  /** 어떤 경로로 디코드했는지 (테스트·진단용) */
  decoder: 'bitmap' | 'image' | 'passthrough';
}

export const IMAGE_UPLOAD_MAX_SOURCE_BYTES = 40 * 1024 * 1024;
export const IMAGE_UPLOAD_MAX_DIMENSION = 1600;
export const IMAGE_UPLOAD_PASSTHROUGH_TYPES = ['image/gif', 'image/svg+xml'];
const IMAGE_DECODE_TIMEOUT_MS = 15000;

export function isImageFile(file: File): boolean {
  return typeof file.type === 'string' && file.type.startsWith('image/');
}

export function describeImagePreparationError(error: unknown): string {
  if (error instanceof ImagePreparationError) {
    switch (error.code) {
      case 'unsupported_type':
        return '사진 파일만 올릴 수 있어요. JPG·PNG·WebP 파일을 선택해주세요.';
      case 'too_large':
        return '사진 용량이 너무 커요. 40MB 이하 사진을 올려주세요.';
      case 'timeout':
        return '사진을 준비하는 데 시간이 너무 오래 걸렸어요. 다시 시도해주세요.';
      case 'decode_failed':
        return '이 사진은 브라우저에서 열 수 없어요. JPG나 PNG로 저장한 뒤 다시 올려주세요.';
    }
  }

  return '사진을 준비하지 못했어요. 잠시 후 다시 시도해주세요.';
}

/** data URL의 실제 바이트 수(디코드 후)를 계산한다. */
export function dataUrlByteLength(dataUrl: string): number {
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) return 0;

  const payload = dataUrl.slice(commaIndex + 1);
  const padding = payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0;

  return Math.max(0, Math.floor((payload.length * 3) / 4) - padding);
}

function resolveTargetSize(
  width: number,
  height: number,
  maxDimension: number
) {
  const longestSide = Math.max(width, height);
  if (longestSide <= maxDimension) return { width, height, resized: false };

  const ratio = maxDimension / longestSide;

  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
    resized: true,
  };
}

function drawToDataUrl(
  source: CanvasImageSource,
  width: number,
  height: number,
  preferredType: 'image/webp' | 'image/jpeg',
  quality: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new ImagePreparationError(
      'decode_failed',
      'canvas 2d context is unavailable'
    );
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, width, height);

  // WebP 미지원 시 canvas는 투명도가 보존되는 PNG를 반환한다.
  return canvas.toDataURL(preferredType, quality);
}

const timeoutError = () =>
  new ImagePreparationError('timeout', 'image preparation timed out');

function bitmapWithDeadline(
  file: File,
  signal: AbortSignal,
  options?: ImageBitmapOptions
) {
  return new Promise<ImageBitmap>((resolve, reject) => {
    const abort = () => reject(timeoutError());
    if (signal.aborted) return abort();
    signal.addEventListener('abort', abort, { once: true });
    Promise.resolve()
      .then(() => {
        if (signal.aborted) throw timeoutError();
        return options ? createImageBitmap(file, options) : createImageBitmap(file);
      })
      .then(
        bitmap => {
          signal.removeEventListener('abort', abort);
          if (signal.aborted) bitmap.close?.();
          else resolve(bitmap);
        },
        error => {
          signal.removeEventListener('abort', abort);
          reject(error);
        }
      );
  });
}

async function decodeToBitmap(
  file: File,
  signal: AbortSignal
): Promise<ImageBitmap | null> {
  if (typeof createImageBitmap !== 'function') return null;

  try {
    return await bitmapWithDeadline(file, signal, {
      imageOrientation: 'from-image',
    });
  } catch {
    if (signal.aborted) throw timeoutError();
    // 옵션 미지원/디코드 실패 모두 여기로 온다. 아래에서 <img> 경로로 한 번 더 시도한다.
    try {
      return await bitmapWithDeadline(file, signal);
    } catch {
      if (signal.aborted) throw timeoutError();
      return null;
    }
  }
}

export function loadImageElement(
  src: string,
  signal: AbortSignal,
  decode = false
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const settle = () => {
      clearTimeout(timeoutId);
      signal.removeEventListener('abort', abort);
      image.onload = null;
      image.onerror = null;
    };
    const abort = () => {
      settle();
      image.src = '';
      reject(timeoutError());
    };
    if (signal.aborted) return abort();
    signal.addEventListener('abort', abort, { once: true });
    if (decode) timeoutId = setTimeout(abort, IMAGE_DECODE_TIMEOUT_MS);

    const loaded = () => {
      settle();
      resolve(image);
    };
    const failed = () => {
      settle();
      reject(
        new ImagePreparationError(
          'decode_failed',
          'the browser could not decode'
        )
      );
    };
    if (decode && typeof image.decode === 'function') {
      image.src = src;
      void image.decode().then(loaded, failed);
    } else {
      image.onload = loaded;
      image.onerror = failed;
      image.src = src;
    }
  });
}

async function readFileAsDataUrl(
  file: File,
  signal: AbortSignal
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const cleanup = () => signal.removeEventListener('abort', abort);
    const abort = () => {
      cleanup();
      reader.abort();
      reject(timeoutError());
    };
    if (signal.aborted) return abort();
    signal.addEventListener('abort', abort, { once: true });
    reader.onload = () => {
      cleanup();
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new ImagePreparationError('decode_failed', 'empty read'));
    };
    reader.onerror = () => {
      cleanup();
      reject(new ImagePreparationError('decode_failed', 'file read failed'));
    };
    reader.readAsDataURL(file);
  });
}

async function preparePassthrough(
  file: File,
  originalBytes: number,
  signal: AbortSignal
): Promise<PreparedImage> {
  const dataUrl = await readFileAsDataUrl(file, signal);
  const image = await loadImageElement(dataUrl, signal);
  if (
    !(image.naturalWidth || image.width) ||
    !(image.naturalHeight || image.height)
  ) {
    throw new ImagePreparationError('decode_failed', 'empty image size');
  }

  // 디코드를 확인한 뒤 애니메이션·벡터 원본을 그대로 유지한다.
  return {
    dataUrl,
    width: 0,
    height: 0,
    originalBytes,
    preparedBytes: dataUrlByteLength(dataUrl),
    resized: false,
    decoder: 'passthrough',
  };
}

/**
 * 업로드한 사진을 캔버스에 넣기 좋은 형태(적정 해상도 data URL)로 준비한다.
 * 항상 resolve/reject로 끝나며, 실패는 ImagePreparationError로 구분된다.
 */
export async function prepareImageForCanvas(
  file: File,
  options: PrepareImageOptions = {}
): Promise<PreparedImage> {
  const {
    maxDimension = IMAGE_UPLOAD_MAX_DIMENSION,
    quality = 0.8,
    preferredType = 'image/webp',
    maxSourceSizeBytes = IMAGE_UPLOAD_MAX_SOURCE_BYTES,
  } = options;

  // 일부 모바일 파일 선택기는 사진의 MIME 타입을 비워 둔다.
  // 이 경우에도 아래의 디코딩과 캔버스 재인코딩을 모두 통과해야 한다.
  const untypedPhoto = file.type === '' && /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!isImageFile(file) && !untypedPhoto) {
    throw new ImagePreparationError(
      'unsupported_type',
      `unsupported: ${file.type}`
    );
  }

  if (file.size > maxSourceSizeBytes) {
    throw new ImagePreparationError(
      'too_large',
      `too large: ${file.size} > ${maxSourceSizeBytes}`
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    IMAGE_DECODE_TIMEOUT_MS
  );
  try {
    if (IMAGE_UPLOAD_PASSTHROUGH_TYPES.includes(file.type)) {
      return await preparePassthrough(file, file.size, controller.signal);
    }

    const bitmap = await decodeToBitmap(file, controller.signal);

    if (bitmap) {
      try {
        const target = resolveTargetSize(
          bitmap.width,
          bitmap.height,
          maxDimension
        );
        const dataUrl = drawToDataUrl(
          bitmap,
          target.width,
          target.height,
          preferredType,
          quality
        );

        return {
          dataUrl,
          width: target.width,
          height: target.height,
          originalBytes: file.size,
          preparedBytes: dataUrlByteLength(dataUrl),
          resized: target.resized,
          decoder: 'bitmap',
        };
      } finally {
        bitmap.close?.();
      }
    }

    // createImageBitmap을 쓸 수 없거나 실패한 브라우저: <img> 디코드 경로.
    if (
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      throw new ImagePreparationError('decode_failed', 'no available decoder');
    }

    const objectUrl = URL.createObjectURL(file);
    try {
      const image = await loadImageElement(objectUrl, controller.signal);
      const sourceWidth = image.naturalWidth || image.width;
      const sourceHeight = image.naturalHeight || image.height;

      if (!sourceWidth || !sourceHeight) {
        throw new ImagePreparationError('decode_failed', 'empty image size');
      }

      const target = resolveTargetSize(sourceWidth, sourceHeight, maxDimension);
      const dataUrl = drawToDataUrl(
        image,
        target.width,
        target.height,
        preferredType,
        quality
      );

      return {
        dataUrl,
        width: target.width,
        height: target.height,
        originalBytes: file.size,
        preparedBytes: dataUrlByteLength(dataUrl),
        resized: target.resized,
        decoder: 'image',
      };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } finally {
    clearTimeout(timeoutId);
  }
}
