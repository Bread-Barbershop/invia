import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';
import type { StarterBlockSet } from '@/shared/data/starterBlockSets';
import type { BlockType } from '@/shared/types/editor';

export type StarterBlockSetInsertionPlan = {
  /** 캔버스에 새로 넣을 블록 (세트 순서 그대로). */
  components: BlockType[];
  /** 이미 캔버스에 있어서 건너뛴 블록. */
  skipped: BlockType[];
};

type ExistingBlock = { component: string };

/**
 * 스타터 세트를 캔버스에 넣을 때, 어떤 블록을 새로 넣고 어떤 블록을 건너뛸지 계산한다.
 *
 * - 이미 같은 블록이 캔버스에 있으면 건너뛴다. 그래서 같은 세트를 두 번 눌러도
 *   인사말이 두 개 생기지 않는다.
 * - 지금 쓸 수 없는 블록(예: 방명록)은 어느 쪽에도 넣지 않는다.
 */
export function planStarterBlockSetInsertion(
  set: Pick<StarterBlockSet, 'components'>,
  existingBlocks: readonly ExistingBlock[]
): StarterBlockSetInsertionPlan {
  const existing = new Set(existingBlocks.map(block => block.component));
  const components: BlockType[] = [];
  const skipped: BlockType[] = [];

  set.components.forEach(component => {
    if (!isBlockEnabled(component)) return;
    if (existing.has(component)) {
      if (!skipped.includes(component)) skipped.push(component);
      return;
    }
    if (components.includes(component)) return;

    components.push(component);
  });

  return { components, skipped };
}
