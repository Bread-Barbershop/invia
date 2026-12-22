import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

import { CollapsiblePanel } from '@/components/atoms/collapsible-panel/CollapsiblePanel';
import { cn } from '@/shared/utils/cn';

import { GalleryPhotoCard } from './GalleryPhotoCard';

import type { GalleryTemplateProps } from '../types/galleryType';

const INITIAL_PHOTO_COUNT = 9;

export default function SquareGallery({
  preview,
  imageClick,
}: GalleryTemplateProps) {
  const id = useId();
  // 처음 펼치기 전에는 나머지 사진을 요청하지 않고, 접을 때는 전환을 위해 유지한다.
  const [expanded, setExpanded] = useState<boolean | null>(null);

  const photo = (src: string, index: number) => (
    <GalleryPhotoCard
      key={index}
      src={src}
      slideIndex={index}
      total={preview.length}
      onOpen={imageClick}
      className={cn(
        'relative aspect-square overflow-hidden rounded-[3px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
        imageClick && 'cursor-pointer'
      )}
      imageClassName="object-cover"
    />
  );

  return (
    <div className="w-full px-4">
      <div className="grid grid-cols-3 gap-1">
        {preview.slice(0, INITIAL_PHOTO_COUNT).map(photo)}
      </div>
      {preview.length > INITIAL_PHOTO_COUNT && (
        <>
          <CollapsiblePanel id={id} open={Boolean(expanded)}>
            {expanded !== null && (
              <div className="grid grid-cols-3 gap-1 pt-1">
                {preview
                  .slice(INITIAL_PHOTO_COUNT)
                  .map((src, i) => photo(src, i + INITIAL_PHOTO_COUNT))}
              </div>
            )}
          </CollapsiblePanel>
          <button
            type="button"
            aria-controls={id}
            aria-expanded={Boolean(expanded)}
            onClick={event => {
              event.stopPropagation();
              setExpanded(open => !open);
            }}
            className="mx-auto mt-2 flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-[0.88em] focus-visible:outline-2"
          >
            {expanded
              ? '사진 접기'
              : `사진 ${preview.length - INITIAL_PHOTO_COUNT}장 더 보기`}
            <ChevronDown
              aria-hidden
              size={16}
              className={cn(
                'motion-safe:transition-transform motion-safe:duration-(--duration-accordion)',
                expanded && 'rotate-180'
              )}
            />
          </button>
        </>
      )}
    </div>
  );
}
