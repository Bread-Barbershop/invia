import Cancel from '@/shared/assets/icons/cancel.svg';
import { cn } from '@/shared/utils/cn';

import { Image } from '../image';

import { picturePreviewVariants } from './PicturePreview.style';

interface Props {
  src: string;
  alt?: string;
  className?: string;
  onDelete: (src: string) => void;
  onCrop?: () => void;
  /** 새 파일을 고르면 같은 자리의 사진을 삭제 없이 교체한다. */
  onReplace?: (file: File) => void;
}

const bar = 'absolute inset-x-0 bottom-0 z-1 flex bg-black/70 text-white';
const barButton =
  'flex-1 overflow-hidden whitespace-nowrap py-0.5 text-center hover:bg-black/90 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-primary focus-visible:outline-2 focus-visible:outline-primary';

export const PicturePreview = ({
  src,
  alt,
  className,
  onDelete,
  onCrop,
  onReplace,
}: Props) => {
  return (
    <div className={cn(picturePreviewVariants(), className)}>
      <button
        type="button"
        className="absolute top-0 right-0 z-1 flex-center rounded-full bg-black/50 w-6 h-6"
        aria-label="이미지 삭제"
        onPointerDown={e => e.stopPropagation()}
        onClick={e => {
          e.preventDefault();
          onDelete(src);
        }}
      >
        <Cancel className="w-[7px] h-[7px] text-white" />
      </button>
      <Image
        src={src}
        alt={alt ?? '이미지 미리보기'}
        fill
        className="object-cover"
      />
      {(onCrop || onReplace) && (
        <div className={cn(bar, 'text-[9px] leading-4 font-medium')}>
          {onReplace && (
            <label
              className={cn(barButton, 'cursor-pointer')}
              title="사진 바꾸기"
              onPointerDown={e => e.stopPropagation()}
              onKeyDown={e => e.stopPropagation()}
            >
              교체
              <input
                type="file"
                accept="image/*"
                aria-label="사진 바꾸기"
                className="sr-only"
                onChange={e => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) onReplace(file);
                }}
              />
            </label>
          )}
          {onCrop && (
            <button
              type="button"
              className={cn(barButton, onReplace && 'border-l border-white/20')}
              onPointerDown={e => e.stopPropagation()}
              onKeyDown={e => e.stopPropagation()}
              onClick={e => {
                e.stopPropagation();
                onCrop();
              }}
            >
              자르기
            </button>
          )}
        </div>
      )}
    </div>
  );
};
