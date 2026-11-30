export function galleryPhotoAriaLabel(
  index: number,
  total: number,
  canOpen: boolean
): string {
  const position = `갤러리 사진 ${index + 1} / ${total}`;
  return canOpen ? `${position} 크게 보기` : position;
}

/** 확대 버튼에 이름이 있으면 내부 이미지에서는 같은 이름을 반복하지 않는다. */
export const GALLERY_PHOTO_DECORATIVE_ALT = '';
