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

const tooltip =
  'pointer-events-none absolute bottom-full z-20 mb-1 whitespace-nowrap rounded bg-black px-2 py-1 text-xs leading-4 text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100';
const action =
  'group relative flex h-7 min-w-0 flex-1 items-center justify-center text-white transition-colors hover:bg-white/15 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white';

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
      <div className="relative aspect-square w-full overflow-hidden">
        <button
          type="button"
          className="absolute top-0 right-0 z-10 flex size-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          aria-label="이미지 삭제"
          title="이미지 삭제"
          onPointerDown={e => e.stopPropagation()}
          onKeyDown={e => e.stopPropagation()}
          onClick={e => {
            e.preventDefault();
            onDelete(src);
          }}
        >
          <Cancel aria-hidden="true" className="size-[7px]" />
        </button>
        <Image
          src={src}
          alt={alt ?? '이미지 미리보기'}
          fill
          className="object-cover"
        />
      </div>
      {(onCrop || onReplace) && (
        <div className="relative z-10 flex h-7 divide-x divide-white/20 border-t border-white/20 bg-black text-white">
          {onReplace && (
            <label
              className={cn(
                action,
                'cursor-pointer focus-within:z-10 focus-within:outline-2 focus-within:outline-white'
              )}
              onPointerDown={e => e.stopPropagation()}
              onKeyDown={e => e.stopPropagation()}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-3.5"
              >
                <path
                  d="M12 15V3m0 0 4 4m-4-4L8 7M4 13v6h16v-6"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.75"
                />
              </svg>
              <span aria-hidden="true" className={cn(tooltip, 'left-0')}>
                교체
              </span>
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
              className={action}
              aria-label="자르기"
              onPointerDown={e => e.stopPropagation()}
              onKeyDown={e => e.stopPropagation()}
              onClick={e => {
                e.stopPropagation();
                onCrop();
              }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-3.5"
              >
                <path
                  d="M7 3v11a3 3 0 0 0 3 3h11M17 21V10a3 3 0 0 0-3-3H3"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.75"
                />
              </svg>
              <span aria-hidden="true" className={cn(tooltip, 'right-0')}>
                자르기
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
