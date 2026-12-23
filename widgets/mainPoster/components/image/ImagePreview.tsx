import Image from 'next/image';
import { ChangeEvent, ReactNode, RefObject, useEffect, useState } from 'react';

import { ImageUploadButton } from '@/components/atoms/button/ImageUploadButton';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import { cn } from '@/shared/utils/cn';

interface ImagePreviewProps {
  src: string;
  alt: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onUploadClick: () => void;
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  emptyStateContent?: ReactNode;
  allowPreviewClick?: boolean;
  replaceable?: boolean;
  /** 사진 준비 중에는 다시 선택하지 못하도록 입력을 잠근다. */
  busy?: boolean;
  imageSize?: number;
  imageClassName?: string;
  previewWrapperClassName?: string;
}

export const ImagePreview = ({
  src,
  alt,
  inputRef,
  onUploadClick,
  onInputChange,
  emptyStateContent,
  allowPreviewClick = false,
  replaceable = allowPreviewClick,
  busy = false,
  imageSize = 335,
  imageClassName,
  previewWrapperClassName,
}: ImagePreviewProps) => {
  const showReplace = Boolean(useCompactEditor() && replaceable);
  const [previewDimensions, setPreviewDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [loadedSrc, setLoadedSrc] = useState('');

  useEffect(() => {
    if (!src) return;

    let isMounted = true;
    const previewImage = new window.Image();

    previewImage.onload = () => {
      if (!isMounted) return;

      const naturalWidth = previewImage.naturalWidth || imageSize;
      const naturalHeight = previewImage.naturalHeight || imageSize;
      const scale = imageSize / Math.max(naturalWidth, naturalHeight, 1);

      setPreviewDimensions({
        width: Math.round(naturalWidth * scale),
        height: Math.round(naturalHeight * scale),
      });
      setLoadedSrc(src);
    };

    previewImage.src = src;

    return () => {
      isMounted = false;
    };
  }, [src, imageSize]);

  const resolvedPreviewDimensions =
    loadedSrc === src && previewDimensions
      ? previewDimensions
      : {
          width: imageSize,
          height: imageSize,
        };

  if (!src) {
    return (
      <div aria-busy={busy || undefined}>
        <ImageUploadButton
          ref={inputRef}
          onButtonClick={onUploadClick}
          onInputChange={onInputChange}
          size={imageSize}
          disabled={busy}
        >
          {emptyStateContent}
        </ImageUploadButton>
      </div>
    );
  }

  return (
    <>
      {showReplace && (
        <button
          type="button"
          disabled={busy}
          className="h-11 w-full shrink-0 rounded-xl bg-primary text-sm font-semibold text-white transition-opacity duration-300 disabled:opacity-50"
          onClick={onUploadClick}
        >
          사진 교체
        </button>
      )}
      <div
        aria-busy={busy || undefined}
        className={cn(
          'relative inline-block overflow-hidden rounded-lg border border-border-neutral align-top',
          allowPreviewClick && !busy && 'group cursor-pointer',
          previewWrapperClassName
        )}
        style={resolvedPreviewDimensions}
        onClick={
          (allowPreviewClick || showReplace) && !busy
            ? onUploadClick
            : undefined
        }
      >
        <Image
          src={src}
          alt={alt}
          className={cn('object-contain bg-bg-sub', imageClassName)}
          width={resolvedPreviewDimensions.width}
          height={resolvedPreviewDimensions.height}
          unoptimized
        />
        {allowPreviewClick && !showReplace ? (
          <button
            type="button"
            disabled={busy}
            onClick={event => {
              event.stopPropagation();
              onUploadClick();
            }}
            className="absolute inset-0 hidden items-center justify-center bg-black/50 text-sm font-semibold text-white group-hover:flex"
          >
            <p className="w-[143px] h-[42px] rounded-lg text-text-primary flex items-center justify-center text-[15px] font-semibold bg-bg-base">
              이미지 변경하기
            </p>
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={busy}
        onChange={onInputChange}
      />
    </>
  );
};
