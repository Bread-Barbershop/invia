import { getStarterBlockSet } from '@/shared/data/starterBlockSets';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useStarterBlockSetStore } from '@/shared/store/useStarterBlockSetStore';

import { applyStarterBlockSet, undoStarterBlockSet } from './applyStarterBlockSet';

const weddingSet = getStarterBlockSet('wedding-basic')!;

const resetEditor = () => {
  useEditorStore.setState({ block: [], selectedId: null, isEdit: false });
  useStarterBlockSetStore.setState({ lastInsertion: null });
};

describe('applyStarterBlockSet', () => {
  beforeEach(resetEditor);

  it('세트 블록을 순서대로 캔버스 끝에 넣고 첫 블록을 선택한다', () => {
    const result = applyStarterBlockSet(weddingSet);

    const blocks = useEditorStore.getState().block;

    expect(blocks.map(block => block.component)).toEqual([
      ...weddingSet.components,
    ]);
    expect(blocks.every(block => block.type === 'wedding')).toBe(true);
    expect(useEditorStore.getState().selectedId).toBe(blocks[0].id);
    expect(useEditorStore.getState().isEdit).toBe(false);
    expect(result.added).toEqual([...weddingSet.components]);
    expect(result.blockIds).toEqual(blocks.map(block => block.id));
  });

  it('안내와 되돌리기에 쓸 삽입 기록을 남긴다', () => {
    applyStarterBlockSet(weddingSet);

    expect(useStarterBlockSetStore.getState().lastInsertion).toEqual({
      setId: weddingSet.id,
      label: weddingSet.label,
      blockIds: useEditorStore.getState().block.map(block => block.id),
    });
  });

  it('이미 만든 블록은 다시 넣지 않고, 뒤에만 새 블록을 붙인다', () => {
    useEditorStore.getState().addBlock('wedding', 'greeting', 'first-block');

    const result = applyStarterBlockSet(weddingSet);
    const blocks = useEditorStore.getState().block;

    expect(blocks[0].id).toBe('first-block');
    expect(
      blocks.filter(block => block.component === 'greeting')
    ).toHaveLength(1);
    expect(result.skipped).toEqual(['greeting']);
    expect(result.added).not.toContain('greeting');
  });

  it('같은 세트를 두 번 넣으면 두 번째에는 아무것도 넣지 않는다', () => {
    applyStarterBlockSet(weddingSet);
    const blockCount = useEditorStore.getState().block.length;

    const second = applyStarterBlockSet(weddingSet);

    expect(useEditorStore.getState().block).toHaveLength(blockCount);
    expect(second.added).toEqual([]);
    expect(second.blockIds).toEqual([]);
  });
});

describe('undoStarterBlockSet', () => {
  beforeEach(resetEditor);

  it('방금 넣은 블록만 지우고 원래 있던 블록은 남긴다', () => {
    useEditorStore.getState().addBlock('wedding', 'notice', 'kept-block');
    const { blockIds } = applyStarterBlockSet(weddingSet);

    const removed = undoStarterBlockSet(blockIds);

    expect(removed).toBe(weddingSet.components.length);
    expect(useEditorStore.getState().block.map(block => block.id)).toEqual([
      'kept-block',
    ]);
    expect(useStarterBlockSetStore.getState().lastInsertion).toBeNull();
  });

  it('사용자가 그 사이 지운 블록은 세지 않고, 지울 것이 없으면 0을 돌려준다', () => {
    const { blockIds } = applyStarterBlockSet(weddingSet);
    const [firstId] = blockIds;
    useEditorStore.getState().deleteBlock(firstId);

    const removed = undoStarterBlockSet(blockIds);

    expect(removed).toBe(blockIds.length - 1);
    expect(useEditorStore.getState().block).toEqual([]);

    expect(undoStarterBlockSet(blockIds)).toBe(0);
  });

  it('선택된 블록이 지워지면 남은 블록 끝을 선택한다', () => {
    useEditorStore.getState().addBlock('wedding', 'notice', 'kept-block');
    const { blockIds } = applyStarterBlockSet(weddingSet);
    useEditorStore.getState().selectedBlock(blockIds[blockIds.length - 1]);

    undoStarterBlockSet(blockIds);

    expect(useEditorStore.getState().selectedId).toBe('kept-block');
  });
});
