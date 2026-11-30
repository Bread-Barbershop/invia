
import {
  GALLERY_PHOTO_DECORATIVE_ALT,
  galleryPhotoAriaLabel,
} from '../utils/galleryPhotoLabel';

import { GalleryImage } from './GalleryImage';

import type { HTMLAttributes, MouseEvent } from 'react';

interface GalleryPhotoCardProps extends HTMLAttributes<HTMLDivElement> {
  src: string;
  imageClassName: string;
  slideIndex: number;
  total: number;
  onOpen?: (index: number, event?: MouseEvent) => void;
}

export function GalleryPhotoCard({
  src,
  imageClassName,
  slideIndex,
  total,
  onOpen,
  onPointerDown,
  ...layout
}: GalleryPhotoCardProps) {
  const index = slideIndex % total;
  const isClone = slideIndex >= total;
  const label = galleryPhotoAriaLabel(index, total, Boolean(onOpen));
  const buttonProps: HTMLAttributes<HTMLDivElement> = onOpen
    ? {
        role: 'button',
        'aria-label': label,
        tabIndex: isClone ? -1 : 0,
        onPointerDown,
        onClick: event => onOpen(index, event),
        onKeyDown: event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpen(index);
          }
        },
      }
    : {};

  return (
    <div
      {...layout}
      {...buttonProps}
      aria-hidden={isClone || undefined}
      data-entrance-side={slideIndex % 2 === 0 ? 'left' : 'right'}
    >
      <GalleryImage
        src={src}
        alt={onOpen ? GALLERY_PHOTO_DECORATIVE_ALT : label}
        className={imageClassName}
      />
    </div>
  );
}
