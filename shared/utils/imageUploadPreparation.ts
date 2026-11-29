/**
 * 사진 업로드 "준비" 단계 공용 유틸.
 *
 * 스마트폰 원본 사진(5~15MB)을 그대로 base64 문자열로 만들면 문자열 복사와
 * 풀해상도 디코드가 겹쳐 모바일에서 수 초간 화면이 멈추고 메모리 사용량이 크게 늘어난다.
 * 여기서는 파일을 바로 `createImageBitmap`으로 디코드해 목표 크기로 한 번에 그린 뒤
 * WebP(미지원 브라우저는 JPEG)로 인코딩한다. base64 중간 문자열을 만들지 않는다.
 *
 * - GIF/SVG는 애니메이션·벡터 손실을 막기 위해 원본을 그대로 data URL로 통과시킨다.
 * - 디코드 실패(HEIC 등 브라우저 미지원 형식)는 예외를 던지고, 호출부가 안내 문구를 띄운다.
 *   (기존 구현은 `img.onerror`를 처리하지 않아 Promise가 영구 대기했다.)
 */

export type ImagePreparationErrorCode =
  | 'unsupported_type'
  | 'too_large'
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
  /** 우선 인코딩 포맷. 브라우저가 지원하지 않으면 JPEG로 대체한다. */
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

  const encoded = canvas.toDataURL(preferredType, quality);

  // WebP를 지원하지 않는 브라우저는 PNG로 돌려주므로, 그때는 JPEG로 다시 인코딩한다.
  if (preferredType === 'image/webp' && !encoded.startsWith('data:image/webp')) {
    return canvas.toDataURL('image/jpeg', quality);
  }

  return encoded;
}

async function decodeToBitmap(file: File): Promise<ImageBitmap | null> {
  if (typeof createImageBitmap !== 'function') return null;

  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // 옵션 미지원/디코드 실패 모두 여기로 온다. 아래에서 <img> 경로로 한 번 더 시도한다.
    try {
      return await createImageBitmap(file);
    } catch {
      return null;
    }
  }
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    // 디코더가 아무 이벤트도 보내지 않는 경우(손상 파일 등)에도 영구 대기하지 않도록 한다.
    const timeoutId = setTimeout(() => {
      reject(
        new ImagePreparationError('decode_failed', 'image decode timed out')
      );
    }, IMAGE_DECODE_TIMEOUT_MS);

    const settle = () => clearTimeout(timeoutId);

    image.onload = () => {
      settle();
      resolve(image);
    };
    image.onerror = () => {
      settle();
      reject(
        new ImagePreparationError('decode_failed', 'the browser could not decode')
      );
    };
    image.src = src;
  });
}

async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new ImagePreparationError('decode_failed', 'empty read'));
    };
    reader.onerror = () =>
      reject(new ImagePreparationError('decode_failed', 'file read failed'));
    reader.readAsDataURL(file);
  });
}

async function preparePassthrough(
  file: File,
  originalBytes: number
): Promise<PreparedImage> {
  const dataUrl = await readFileAsDataUrl(file);

  // GIF·SVG는 원본 그대로 쓰므로 크기를 다시 재지 않는다(브라우저가 못 여는 파일이어도 원본은 살린다).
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

  if (!isImageFile(file)) {
    throw new ImagePreparationError('unsupported_type', `unsupported: ${file.type}`);
  }

  if (file.size > maxSourceSizeBytes) {
    throw new ImagePreparationError(
      'too_large',
      `too large: ${file.size} > ${maxSourceSizeBytes}`
    );
  }

  if (IMAGE_UPLOAD_PASSTHROUGH_TYPES.includes(file.type)) {
    return preparePassthrough(file, file.size);
  }

  const bitmap = await decodeToBitmap(file);

  if (bitmap) {
    try {
      const target = resolveTargetSize(bitmap.width, bitmap.height, maxDimension);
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
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    throw new ImagePreparationError('decode_failed', 'no available decoder');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImageElement(objectUrl);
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
}
