import { fitImage, type SceneBounds } from './scene';

function findPoster(stage: HTMLElement, content?: HTMLElement | null) {
  const root =
    content ?? stage.ownerDocument.querySelector('[data-invitation-document]');
  const frame = root?.querySelector<HTMLIFrameElement>(
    'iframe[data-showcase-preview]'
  );
  const scope = frame ? frame.contentDocument : root;
  const marker = scope?.querySelector<HTMLElement>('[data-opening-poster]');
  if (!marker) return null;
  const image =
    marker.tagName === 'IMG'
      ? (marker as HTMLImageElement)
      : marker.querySelector('img');
  return { frame, marker, image };
}

/** 화면에 이미 그려진 표지 이미지의 주소. */
export function openingPosterSource(
  stage: HTMLElement,
  content?: HTMLElement | null
) {
  const image = findPoster(stage, content)?.image;
  return image?.complete && image.naturalWidth
    ? image.currentSrc || image.src
    : undefined;
}

/** 실제로 그려진 표지를 오프닝 스테이지의 CSS 좌표로 환산한다. */
export function openingPosterBounds(
  stage: HTMLElement,
  content?: HTMLElement | null
): SceneBounds | null {
  const poster = findPoster(stage, content);
  if (!poster) return null;
  const { frame, marker, image } = poster;
  if (image && (!image.complete || !image.naturalWidth || !image.naturalHeight))
    return null;

  let rect: SceneBounds = (image ?? marker).getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  if (image) {
    const fit =
      image.ownerDocument.defaultView?.getComputedStyle(image).objectFit;
    if (fit === 'contain')
      rect = fitImage(image.naturalWidth, image.naturalHeight, rect);
    if (fit === 'cover') {
      const scale = Math.max(
        rect.width / image.naturalWidth,
        rect.height / image.naturalHeight
      );
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      rect = {
        x: rect.x + (rect.width - width) / 2,
        y: rect.y + (rect.height - height) / 2,
        width,
        height,
      };
    }
  }

  // 갤러리에서는 표지가 같은 출처의 iframe 안에 있고 오프닝은 바깥에 있다.
  if (frame) {
    const box = frame.getBoundingClientRect();
    if (!frame.offsetWidth || !frame.offsetHeight) return null;
    const sx = box.width / frame.offsetWidth;
    const sy = box.height / frame.offsetHeight;
    rect = {
      x: box.left + (frame.clientLeft + rect.x) * sx,
      y: box.top + (frame.clientTop + rect.y) * sy,
      width: rect.width * sx,
      height: rect.height * sy,
    };
  }

  const box = stage.getBoundingClientRect();
  if (
    !box.width ||
    !box.height ||
    rect.x >= box.right ||
    rect.y >= box.bottom ||
    rect.x + rect.width <= box.left ||
    rect.y + rect.height <= box.top
  )
    return null;
  const sx = stage.clientWidth / box.width;
  const sy = stage.clientHeight / box.height;
  return {
    x: (rect.x - box.left) * sx,
    y: (rect.y - box.top) * sy,
    width: rect.width * sx,
    height: rect.height * sy,
  };
}
