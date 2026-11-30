/**
 * 포스터(표지) 캔버스에 실제로 보이는 내용이 있는지 판별한다.
 * 표지를 고르지 않은 초대장은 375×812 흰 캔버스만 남아 첫 화면이 비어 보이므로,
 * 편집기에서 그 상태를 감지해 표지 선택 안내를 띄우는 데 쓴다.
 */

const WHITE_HEX = '#ffffff';

export const resolveCanvasBackgroundHex = (
  backgroundColor: unknown
): string | null => {
  if (typeof backgroundColor === 'string') {
    return backgroundColor.trim().toLowerCase();
  }

  if (
    backgroundColor &&
    typeof (backgroundColor as { toHex?: unknown }).toHex === 'function'
  ) {
    return (backgroundColor as { toHex: () => string }).toHex().toLowerCase();
  }

  return null;
};

export const canvasHasPosterContent = ({
  objectCount,
  hasBackgroundImage,
  backgroundColor,
}: {
  objectCount: number;
  hasBackgroundImage: boolean;
  backgroundColor: unknown;
}) => {
  if (objectCount > 0) return true;
  if (hasBackgroundImage) return true;

  const backgroundHex = resolveCanvasBackgroundHex(backgroundColor);
  return Boolean(backgroundHex && backgroundHex !== WHITE_HEX);
};
