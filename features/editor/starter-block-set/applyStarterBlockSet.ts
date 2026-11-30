import type { StarterBlockSet } from '@/shared/data/starterBlockSets';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useStarterBlockSetStore } from '@/shared/store/useStarterBlockSetStore';
import type { BlockType } from '@/shared/types/editor';
import { planStarterBlockSetInsertion } from '@/shared/utils/starterBlockSet';

export type StarterBlockSetApplyResult = {
  setId: string;
  label: string;
  /** 새로 넣은 블록들. */
  added: BlockType[];
  /** 이미 캔버스에 있어 건너뛴 블록들. */
  skipped: BlockType[];
  /** 새로 넣은 블록의 id. 되돌리기에 그대로 쓴다. */
  blockIds: string[];
};

/**
 * 스타터 세트를 지금 캔버스 끝에 한 번에 넣는다.
 *
 * 이미 있는 블록은 건너뛰므로, 같은 세트를 다시 눌러도 같은 블록이 겹쳐 생기지 않는다.
 * 새로 넣은 블록이 있으면 첫 블록을 선택해 바로 내용을 고칠 수 있게 하고,
 * 되돌리기 안내를 위해 삽입 기록을 남긴다.
 */
export function applyStarterBlockSet(
  set: StarterBlockSet
): StarterBlockSetApplyResult {
  const { block, addBlock, selectedBlock, setIsEdit } =
    useEditorStore.getState();
  const plan = planStarterBlockSetInsertion(set, block);

  const blockIds = plan.components.map(component => {
    const id = crypto.randomUUID();
    addBlock(set.type, component, id);
    return id;
  });

  if (blockIds.length > 0) {
    selectedBlock(blockIds[0]);
    setIsEdit(false);
    useStarterBlockSetStore.getState().rememberInsertion({
      setId: set.id,
      label: set.label,
      blockIds,
    });
  }

  return {
    setId: set.id,
    label: set.label,
    added: plan.components,
    skipped: plan.skipped,
    blockIds,
  };
}

/**
 * 스타터 세트로 넣었던 블록을 한 번에 걷어낸다.
 * 그 사이 사용자가 직접 지운 블록은 건드리지 않고, 남아 있는 것만 지운다.
 */
export function undoStarterBlockSet(blockIds: readonly string[]): number {
  const { block, deleteBlock, selectedId, selectedBlock } =
    useEditorStore.getState();
  const inserted = new Set(blockIds);
  const remaining = block.filter(item => !inserted.has(item.id));
  const removed = block.length - remaining.length;

  block
    .filter(item => inserted.has(item.id))
    .forEach(item => deleteBlock(item.id));

  if (selectedId && inserted.has(selectedId)) {
    selectedBlock(remaining[remaining.length - 1]?.id ?? null);
  }

  useStarterBlockSetStore.getState().clearInsertion();

  return removed;
}
