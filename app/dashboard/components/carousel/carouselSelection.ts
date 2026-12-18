/**
 * 카드 목록이 바뀔 때(삭제·추가 후 새로고침) 캐러셀이 어느 카드에 서 있어야 하는지 정한다.
 *
 * 보던 카드가 목록에 남아 있으면 그 카드로 돌아가고, 사라졌으면 같은 순번을 유지한다.
 * 마지막 카드였으면 남은 마지막 카드로, 첫 카드였으면 첫 카드로 붙는다.
 * 이렇게 하지 않으면 목록 길이가 줄어들 때마다 선택이 목록 끝으로 튄다.
 */
export function resolveIndexAfterItemsChange(params: {
  /** 목록이 바뀌기 전에 서 있던 순번 */
  previousIndex: number;
  /** 목록이 바뀌기 전에 서 있던 카드의 id (없으면 null) */
  previousSelectedId: string | null;
  /** 바뀐 뒤 목록의 카드 id (화면 순서 그대로) */
  ids: readonly string[];
}): number {
  const { previousIndex, previousSelectedId, ids } = params;
  if (ids.length === 0) return 0;

  if (previousSelectedId) {
    const keptIndex = ids.indexOf(previousSelectedId);
    if (keptIndex >= 0) return keptIndex;
  }

  return Math.max(0, Math.min(previousIndex, ids.length - 1));
}
