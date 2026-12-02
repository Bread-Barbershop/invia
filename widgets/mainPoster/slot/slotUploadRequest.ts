const canvasSlotSequences = new WeakMap<object, Map<string, number>>();

function getSlotSequenceMap(canvas: object): Map<string, number> {
  let map = canvasSlotSequences.get(canvas);
  if (!map) {
    map = new Map();
    canvasSlotSequences.set(canvas, map);
  }
  return map;
}

/**
 * 캔버스와 슬롯별로 가장 최근 사진 선택 요청 번호를 발급한다.
 * 빈 슬롯 클릭과 오른쪽 이미지 패널이 같은 슬롯을 동시에 준비하더라도
 * 먼저 시작한 느린 요청이 나중 요청을 덮어쓰지 않도록 막는다.
 */
export function claimSlotUploadRequest(canvas: object, slotId: string): number {
  const map = getSlotSequenceMap(canvas);
  const next = (map.get(slotId) ?? 0) + 1;
  map.set(slotId, next);
  return next;
}

export function isSlotUploadRequestCurrent(
  canvas: object,
  slotId: string,
  token: number
): boolean {
  return canvasSlotSequences.get(canvas)?.get(slotId) === token;
}
