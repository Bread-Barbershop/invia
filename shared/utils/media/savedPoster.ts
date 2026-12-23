import { isJsonRecord } from '../json';

import { legacyTemplatePhotoUrl } from './driveImageUtils';

// Fabric은 loadFromJSON 도중 이미지를 요청하므로 캔버스에 넘기기 전에 바꾼다.
function restoreImages(node: Record<string, unknown>): Record<string, unknown> {
  const result = { ...node };
  if (typeof node.src === 'string') {
    const url = legacyTemplatePhotoUrl(node.src);
    if (url) {
      result.src = url;
      // 편집한 표지를 다시 내보낼 때도 캔버스의 픽셀을 읽을 수 있어야 한다.
      result.crossOrigin = 'anonymous';
    }
  }

  if (Array.isArray(node.objects)) {
    result.objects = node.objects.map(child =>
      isJsonRecord(child) ? restoreImages(child) : child
    );
  }
  for (const key of ['backgroundImage', 'overlayImage', 'clipPath']) {
    const child = node[key];
    if (isJsonRecord(child)) result[key] = restoreImages(child);
  }
  return result;
}

/** Drive 저장본은 객체, 임시 저장본은 JSON 문자열로 들어온다. */
export function readSavedPoster(value: unknown): Record<string, unknown> {
  const poster = typeof value === 'string' ? JSON.parse(value) : value;
  if (!isJsonRecord(poster)) {
    throw new Error('표지 데이터 형식이 올바르지 않습니다.');
  }
  return restoreImages(poster);
}
