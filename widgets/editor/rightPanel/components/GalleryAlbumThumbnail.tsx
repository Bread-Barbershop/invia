import { Image } from '@/components/atoms/image';
import type { GalleryAlbumType } from '@/shared/data/template/componentTemplate';
import { cn } from '@/shared/utils/cn';

const photos = [
  'garden-walk',
  'garden-rings',
  'garden-aisle',
  'garden-table',
  'garden-bouquet',
  'garden-sunlight',
  'garden-wall',
  'garden-cover',
  'bridal-brunch',
];

export default function GalleryAlbumThumbnail({
  type,
}: {
  type: GalleryAlbumType;
}) {
  const grid = type === 'galleryType8';
  const print = type === 'galleryType11';
  const curtain = type === 'galleryType10';
  const images = grid
    ? photos
    : [print ? 'garden-bouquet' : curtain ? 'garden-aisle' : 'garden-walk'];
  return (
    <div
      aria-hidden
      className={cn(
        'absolute inset-x-5 top-3 bottom-8',
        grid && 'grid grid-cols-3 grid-rows-3 gap-0.5',
        print &&
          'inset-x-8 top-5 bottom-10 -rotate-3 border-4 border-b-[10px] border-white shadow-md',
        curtain && 'overflow-hidden rounded-t-full'
      )}
    >
      {images.map((photo, index) => (
        <div className="relative size-full overflow-hidden" key={index}>
          <Image
            src={`/images/showcase/${photo}.webp`}
            fill
            alt=""
            sizes={grid ? '40px' : '120px'}
            className="object-cover"
          />
        </div>
      ))}
      {type === 'galleryType9' && (
        <span className="absolute inset-0 bg-linear-to-br from-amber-100/65 via-transparent to-transparent" />
      )}
    </div>
  );
}
