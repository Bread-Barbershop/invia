'use client';

import { ArrowDown, ArrowUp, Copy, Ellipsis, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { useConfirm } from '@/shared/hooks/useConfirm';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import {
  getBlockDisplayName,
  getReorderIndexes,
  getVisibleBlocks,
  type BlockMoveDirection,
} from '@/shared/utils/blockManagement';

import AddPageButton from '../preview/components/AddPageButton';

import styles from './mobileEditor.module.css';

export default function MobileBlockList({
  onEdit,
}: {
  onEdit: (id: string) => void;
}) {
  const blocks = useEditorStore(state => state.block);
  const selectedId = useEditorStore(state => state.selectedId);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { confirm } = useConfirm();
  const visible = getVisibleBlocks(blocks);

  function move(id: string, direction: BlockMoveDirection) {
    const state = useEditorStore.getState();
    const indexes = getReorderIndexes(state.block, id, direction);
    if (indexes) state.moveBlock(indexes.from, indexes.to);
  }

  async function remove(id: string, label: string) {
    if (
      !(await confirm({
        message: '‘' + label + '’ 페이지를 삭제할까요?',
        variant: 'white',
        yPosition: 'center',
      }))
    )
      return;
    const state = useEditorStore.getState();
    state.deleteBlock(id);
    if (state.selectedId === id) state.selectedBlock('mainPoster');
    setExpanded(null);
  }

  return (
    <div className={styles.pages}>
      <AddPageButton />
      <ol aria-label="페이지 순서">
        <li aria-current={selectedId === 'mainPoster'}>
          <button type="button" onClick={() => onEdit('mainPoster')}>
            <span>01</span>표지
          </button>
        </li>
        {visible.map(({ id, component, type }, index) => {
          const label = getBlockDisplayName(component, type);
          const isOpen = expanded === id;
          return (
            <li key={id} aria-current={selectedId === id}>
              <button type="button" onClick={() => onEdit(id)}>
                <span>{String(index + 2).padStart(2, '0')}</span>
                {label}
              </button>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-label={label + ' 페이지 관리'}
                onClick={() => setExpanded(isOpen ? null : id)}
              >
                <Ellipsis size={20} />
              </button>
              {isOpen && (
                <div className={styles.rowActions}>
                  <button
                    type="button"
                    disabled={!index}
                    onClick={() => move(id, 'up')}
                  >
                    <ArrowUp size={16} />
                    위로
                  </button>
                  <button
                    type="button"
                    disabled={index === visible.length - 1}
                    onClick={() => move(id, 'down')}
                  >
                    <ArrowDown size={16} />
                    아래로
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const copy = useEditorStore.getState().duplicateBlock(id);
                      if (copy) onEdit(copy);
                    }}
                  >
                    <Copy size={16} />
                    복제
                  </button>
                  <button type="button" onClick={() => void remove(id, label)}>
                    <Trash2 size={16} />
                    삭제
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
