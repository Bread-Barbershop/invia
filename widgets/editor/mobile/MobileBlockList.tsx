'use client';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  sortableKeyboardCoordinates,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowDown,
  GripVertical,
  ArrowUp,
  Copy,
  Ellipsis,
  Trash2,
} from 'lucide-react';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { useConfirm } from '@/shared/hooks/useConfirm';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import {
  getReorderIndexes,
  getVisibleBlocks,
  type BlockMoveDirection,
} from '@/shared/utils/blockManagement';

import styles from './mobileEditor.module.css';
import MobilePageFinder, { pageInfo } from './MobilePageFinder';

function SortablePage({
  id,
  label,
  caption,
  found,
  number,
  current,
  movable,
  onEdit,
  children,
}: {
  id: string;
  label: string;
  caption: string;
  found: boolean;
  number: number;
  current: boolean;
  movable: boolean;
  onEdit: (id: string) => void;
  children: ReactNode;
}) {
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    disabled: !movable,
    transition: { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' },
  });

  return (
    <li
      ref={setNodeRef}
      aria-current={current}
      data-found={found || undefined}
      data-dragging={isDragging || undefined}
      style={{
        transform: transform
          ? CSS.Translate.toString({ ...transform, x: 0 })
          : undefined,
        transition,
      }}
    >
      <button
        type="button"
        onClick={() => onEdit(id)}
        onMouseDown={event => listeners?.onMouseDown?.(event)}
        onTouchStart={event => listeners?.onTouchStart?.(event)}
      >
        <span>{String(number).padStart(2, '0')}</span>
        <strong>
          {label}
          {caption && <small data-clarity-mask="true">{caption}</small>}
        </strong>
      </button>
      {movable && (
        <button
          ref={setActivatorNodeRef}
          type="button"
          className={styles.dragHandle}
          {...attributes}
          aria-label={label + ' 페이지 순서 변경'}
          onPointerDown={event => listeners?.onPointerDown?.(event)}
          onKeyDown={event => listeners?.onKeyDown?.(event)}
        >
          <GripVertical size={19} aria-hidden="true" />
        </button>
      )}
      {children}
    </li>
  );
}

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
  const pages = [
    { id: 'mainPoster', label: '표지', caption: '' },
    ...visible.map(pageInfo),
  ];
  const list = useRef<HTMLOListElement>(null);
  const entered = useRef(false);
  const [target, setTarget] = useState<string | null>(null);

  // 순서를 걸러내지 않고 현재 목록 안에서 이동해야 드래그 위치가 일치한다.
  useLayoutEffect(() => {
    const ol = list.current;
    if (!ol) return;
    // 처음 열릴 때만 편집하던 곳으로 간다. 찾기나 행 메뉴를 닫을 때는 위치를 유지한다.
    const initial = !entered.current;
    entered.current = true;
    if (!initial && !target && !expanded) return;
    const row = target
      ? ol.querySelector<HTMLElement>('[data-found]')
      : expanded
        ? ol
            .querySelector<HTMLElement>('button[aria-expanded=true]')
            ?.closest('li')
        : ol.querySelector<HTMLElement>('[aria-current=true]');
    if (!row) return;
    const bounds = ol.getBoundingClientRect();
    if (!bounds.height || !ol.clientHeight) return;
    const r = row.getBoundingClientRect();
    const y = r.top - bounds.top;
    if (y >= 0 && y + r.height <= bounds.height) return;
    // CSS zoom이 적용된 화면 거리만 스크롤 좌표로 환산한다.
    const offset =
      (y - Math.max(0, (bounds.height - r.height) / 2)) *
      (ol.clientHeight / bounds.height);
    if (
      !initial &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      ol.scrollBy({ top: offset, behavior: 'smooth' });
    } else {
      ol.scrollTop += offset;
    }
  }, [selectedId, target, expanded]);

  // 손잡이는 즉시 끌고, 제목은 길게 눌렀을 때만 스크롤에서 드래그로 전환한다.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 240, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function reorder({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const state = useEditorStore.getState();
    const from = state.block.findIndex(item => item.id === active.id);
    const to = state.block.findIndex(item => item.id === over.id);
    if (from >= 0 && to >= 0) state.moveBlock(from, to);
  }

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
      <MobilePageFinder pages={pages} onTarget={setTarget} />
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={() => setExpanded(null)}
        onDragEnd={reorder}
        accessibility={{
          screenReaderInstructions: {
            draggable:
              '스페이스로 페이지를 잡고 화살표로 이동한 뒤 스페이스로 놓으세요. Esc로 취소합니다.',
          },
          announcements: {
            onDragStart: () => '페이지를 이동합니다.',
            onDragOver: ({ over }) =>
              over
                ? String(visible.findIndex(item => item.id === over.id) + 2) +
                  '번째 페이지 위치입니다.'
                : undefined,
            onDragEnd: ({ active, over }) =>
              over && active.id !== over.id
                ? '페이지 순서를 변경했어요.'
                : '순서를 유지했어요.',
            onDragCancel: () => '순서 변경을 취소했어요.',
          },
        }}
      >
        <ol ref={list} aria-label="페이지 순서">
          <li
            aria-current={selectedId === 'mainPoster'}
            data-found={target === 'mainPoster' || undefined}
          >
            <button type="button" onClick={() => onEdit('mainPoster')}>
              <span>01</span>표지
            </button>
          </li>
          <SortableContext
            items={visible}
            strategy={verticalListSortingStrategy}
          >
            {visible.map(({ id }, index) => {
              const { label, caption } = pages[index + 1];
              const isOpen = expanded === id;
              return (
                <SortablePage
                  key={id}
                  id={id}
                  label={label}
                  caption={caption}
                  found={target === id}
                  number={index + 2}
                  current={selectedId === id}
                  movable={visible.length > 1}
                  onEdit={onEdit}
                >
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
                          const copy = useEditorStore
                            .getState()
                            .duplicateBlock(id);
                          if (copy) onEdit(copy);
                        }}
                      >
                        <Copy size={16} />
                        복제
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(id, label)}
                      >
                        <Trash2 size={16} />
                        삭제
                      </button>
                    </div>
                  )}
                </SortablePage>
              );
            })}
          </SortableContext>
        </ol>
      </DndContext>
    </div>
  );
}
