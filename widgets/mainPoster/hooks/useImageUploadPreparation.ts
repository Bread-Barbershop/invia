'use client';

import { useCallback, useRef, useState } from 'react';

import { useToast } from '@/shared/hooks/useToast';
import {
  describeImagePreparationError,
  prepareImageForCanvas,
  type PreparedImage,
  type PrepareImageOptions,
} from '@/shared/utils/imageUploadPreparation';

interface UseImageUploadPreparationResult {
  /** 사진을 준비(디코드·리사이즈·인코딩)하는 중인지 */
  preparing: boolean;
  /** 마지막 준비 실패 안내 문구(성공하면 null) */
  error: string | null;
  /** 선택한 파일을 캔버스용 data URL로 준비한다. 실패하면 null. */
  prepare: (file: File) => Promise<PreparedImage | null>;
  clearError: () => void;
}

/**
 * 표지·배경·프레임 사진 업로드의 공통 상태(준비 중/실패 안내)를 관리한다.
 * 처리 중에 같은 파일을 다시 고르거나 연달아 고르면 뒤 요청은 무시한다.
 */
export const useImageUploadPreparation = (
  options: PrepareImageOptions = {}
): UseImageUploadPreparationResult => {
  const { warning } = useToast();
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const busyRef = useRef(false);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const prepare = useCallback(
    async (file: File): Promise<PreparedImage | null> => {
      if (busyRef.current) return null;

      busyRef.current = true;
      setPreparing(true);
      setError(null);

      try {
        return await prepareImageForCanvas(file, optionsRef.current);
      } catch (prepareError) {
        const message = describeImagePreparationError(prepareError);
        setError(message);
        warning(message);
        console.warn('[imageUpload] 사진 준비 실패:', prepareError);
        return null;
      } finally {
        busyRef.current = false;
        setPreparing(false);
      }
    },
    [warning]
  );

  const clearError = useCallback(() => setError(null), []);

  return { preparing, error, prepare, clearError };
};
