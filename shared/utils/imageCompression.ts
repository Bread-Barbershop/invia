import {
  ImagePreparationError,
  isImageFile,
  loadImageElement,
} from './imageUploadPreparation';

// 압축 대상에서 제외하는 MIME 타입 (애니메이션 손실 우려, 벡터 포맷)
const EXCLUDED_MIME_TYPES = ['image/gif', 'image/svg+xml'];
const preparedReplacements = new WeakSet<File>();

interface CompressImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  maxSizeBytes?: number;
}

const DEFAULT_OPTIONS: Required<CompressImageOptions> = {
  maxWidth: 2000,
  maxHeight: 2000,
  quality: 0.8,
  maxSizeBytes: 1.5 * 1024 * 1024,
};

function calculateTargetSize(
  width: number,
  height: number,
  maxWidth: number,
  maxHeight: number
) {
  const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
  return {
    width: Math.round(width * ratio),
    height: Math.round(height * ratio),
  };
}

async function drawToBlob(
  image: ImageBitmap | HTMLImageElement,
  width: number,
  height: number,
  quality: number
): Promise<Blob | null> {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0, width, height);
    return canvas.convertToBlob({ type: 'image/jpeg', quality });
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, width, height);

  return new Promise(resolve => {
    canvas.toBlob(resolve, 'image/jpeg', quality);
  });
}

function compressedFile(file: File, blob: Blob): File {
  if (blob.size >= file.size) return file;

  const name = file.name.replace(/\.\w+$/, '.jpg');
  return new File([blob], name, {
    type: blob.type,
    lastModified: file.lastModified,
  });
}

/** 교체할 파일은 크기나 형식에 관계없이 표시할 수 있는지 먼저 확인한다. */
export async function prepareReplacementImage(
  file: File,
  signal: AbortSignal
): Promise<File> {
  if (file.type && !isImageFile(file)) {
    throw new ImagePreparationError(
      'unsupported_type',
      'unsupported image type'
    );
  }

  const src = URL.createObjectURL(file);
  let encoding: Promise<Blob | null> | undefined;
  try {
    const image = await loadImageElement(src, signal, true);
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new ImagePreparationError('decode_failed', 'empty image size');
    }
    const { maxSizeBytes, maxWidth, maxHeight, quality } = DEFAULT_OPTIONS;
    if (file.size > maxSizeBytes && !EXCLUDED_MIME_TYPES.includes(file.type)) {
      const { width, height } = calculateTargetSize(
        image.naturalWidth,
        image.naturalHeight,
        maxWidth,
        maxHeight
      );
      encoding = drawToBlob(
        image,
        Math.max(1, width),
        Math.max(1, height),
        quality
      );
    }
  } finally {
    URL.revokeObjectURL(src);
  }
  let prepared = file;
  if (encoding) {
    const blob = await encoding;
    if (!blob?.size) throw new Error('image compression failed');
    prepared = compressedFile(file, blob);
  }
  preparedReplacements.add(prepared);
  return prepared;
}

/**
 * 큰 이미지 파일을 브라우저 네이티브 API(createImageBitmap + canvas)로 리사이즈/압축한다.
 * 원본이 임계값보다 작거나 압축 대상이 아닌 포맷(GIF, SVG)이면 원본을 그대로 반환하고,
 * 디코딩 실패 시에도 예외를 던지지 않고 원본 File로 폴백한다.
 */
export async function compressImage(
  file: File,
  options?: CompressImageOptions
): Promise<File> {
  // 단일 사진 입력의 기존 onChange는 추가와 교체 모두 기본 압축을 호출한다.
  if (!options && preparedReplacements.has(file)) return file;

  const { maxWidth, maxHeight, quality, maxSizeBytes } = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (EXCLUDED_MIME_TYPES.includes(file.type)) return file;
  if (file.size <= maxSizeBytes) return file;

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file);
    const { width, height } = calculateTargetSize(
      bitmap.width,
      bitmap.height,
      maxWidth,
      maxHeight
    );

    const blob = await drawToBlob(bitmap, width, height, quality);
    return blob ? compressedFile(file, blob) : file;
  } catch (error) {
    console.warn(
      '[imageCompression] 이미지 압축 실패, 원본을 사용합니다:',
      error
    );
    return file;
  } finally {
    bitmap?.close();
  }
}

/** 여러 파일을 병렬로 compressImage 처리한다. */
export async function compressImages(
  files: File[],
  options?: CompressImageOptions
): Promise<File[]> {
  return Promise.all(files.map(file => compressImage(file, options)));
}
