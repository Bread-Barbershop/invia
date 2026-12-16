import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X } from 'lucide-react';
import React from 'react';

import { componentCls } from '@/shared/data/componentsInfo/componentInfo';
import { EditorBlock } from '@/shared/types/block';
import { cn } from '@/shared/utils/cn';

import { BlockLabel } from './BlockLabel';

interface Props {
  id: string;
  blockInfo: EditorBlock;
  isSelected?: boolean;
  onSelect: (id: string) => void;
  onContextMenu: (e: React.MouseEvent, tabId: string) => void;
  onDeleteRequest?: (id: string) => void;
}

const ItemContent = React.memo(
  ({ contents }: { contents: React.ReactNode }) => {
    return <>{contents}</>;
  }
);
ItemContent.displayName = 'ItemContent';

const ACTION_BUTTON_CLASS =
  'flex items-center justify-center rounded-full text-white opacity-0 transition-all duration-200 cursor-pointer group-hover:opacity-100 focus-visible:opacity-100';
const SortableItems = React.memo(
  ({
    id,
    blockInfo,
    isSelected,
    onSelect,
    onContextMenu,
    onDeleteRequest,
  }: Props) => {
    const {
      setNodeRef,
      attributes,
      listeners,
      transform,
      transition,
      isDragging,
    } = useSortable({ id });

    const array = componentCls.find(items => items.english === blockInfo.type);
    const componentName =
      array?.list.find(item => item.component === blockInfo.component) ??
      componentCls
        .flatMap(category => category.list)
        .find(item => item.component === blockInfo.component);
    const displayName =
      typeof componentName?.contents === 'string'
        ? componentName.contents
        : '블록';

    const style = {
      transform: CSS.Translate.toString(transform),
      transition,
      zIndex: isDragging ? 10 : 1,
      opacity: isDragging ? 0.5 : 1,
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (
        event.target === event.currentTarget &&
        (event.key === 'Enter' || event.key === ' ')
      ) {
        event.preventDefault();
        event.currentTarget.click();
        return;
      }

      listeners?.onKeyDown?.(event);
    };

    return (
      <div className="relative group">
        <div
          ref={setNodeRef}
          style={style}
          {...attributes}
          {...listeners}
          role="button"
          data-order-block-id={id}
          onContextMenu={e => onContextMenu(e, id)}
          onKeyDown={handleKeyDown}
          onClick={() => onSelect(id)}
          className={cn(
            'group/order-item flex-center py-2 cursor-pointer rounded-sm w-24 transition-colors duration-200 select-none relative',
            isSelected ? 'bg-[#DBE8FC]' : '',
            isDragging && 'cursor-grabbing'
          )}
        >
          <span
            aria-hidden="true"
            data-order-drag-handle={id}
            title="끌어서 순서 변경"
            className={cn(
              'absolute left-1 top-1/2 -translate-y-1/2 z-10 flex size-4 touch-none items-center justify-center rounded-sm text-neutral-400 opacity-0 transition-all duration-200 cursor-grab active:cursor-grabbing group-hover:opacity-100 group-focus-visible/order-item:opacity-100 hover:text-neutral-600',
              isSelected ? 'bg-[#DBE8FC]/90 text-neutral-500' : 'bg-bg-base/90',
              isDragging && 'opacity-100 cursor-grabbing text-neutral-600'
            )}
          >
            <GripVertical size={14} aria-hidden="true" />
          </span>
          {/* 그립 핸들(왼쪽)과 삭제 버튼(오른쪽)이 절대 위치라, 라벨이 그 아래로
              파고들지 않도록 양쪽 여백을 비워 두고 긴 이름은 두 줄로 접는다. */}
          <span className="block min-w-0 px-5 text-center leading-snug break-keep">
            <BlockLabel component={blockInfo.component}>
              <ItemContent contents={componentName?.contents} />
            </BlockLabel>
          </span>
          {!isDragging && onDeleteRequest && (
            <button
              type="button"
              aria-label={`${displayName} 블록 삭제하기`}
              title="삭제하기"
              onPointerDown={e => {
                e.stopPropagation();
              }}
              onClick={e => {
                e.stopPropagation();
                e.preventDefault();
                onDeleteRequest(id);
              }}
              className={cn(
                ACTION_BUTTON_CLASS,
                'absolute right-1 top-1 z-10 size-4 bg-neutral-400/80 hover:bg-[#FF4D4D] hover:scale-110 active:scale-95'
              )}
            >
              <X size={10} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }
);

SortableItems.displayName = 'SortableItems';

export default SortableItems;
