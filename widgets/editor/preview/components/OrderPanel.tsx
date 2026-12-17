import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { AnimatePresence } from 'framer-motion';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { EditorHelpCallout } from '@/components/molecules/editor-help-callout';
import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';
import { useToast } from '@/shared/hooks/useToast';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { useEditorCalloutStore } from '@/shared/store/useEditorCalloutStore';
import {
  formatBlockMovedAnnouncement,
  getBlockDisplayName,
  getReorderIndexes,
  getVisibleBlockPosition,
  type BlockMoveDirection,
} from '@/shared/utils/blockManagement';
import {
  isEditorShortcutBlocked,
  shouldIgnoreEditorShortcut,
} from '@/shared/utils/editorShortcutGuard';
import ChipCarousel from '@/widgets/editor/preview/components/ChipCarousel';

import {
  BlockContextMenu,
  type BlockContextMenuAction,
} from './BlockContextMenu';
import DeleteModal from './DeleteModal';
import SortableItems from './SortableItems';

const reorderHint =
  '블록을 꾹 누른 채로 끌거나 Alt+↑/↓ 로 순서를 바꿀 수 있어요.';
const deleteHint =
  'Delete 키로 선택한 블록의 삭제를 확인하거나 Ctrl+D(⌘+D)로 복제할 수 있어요.';

const CONTEXT_MENU_WIDTH = 140;
const CONTEXT_MENU_HEIGHT = 132;

/**
 * 순서 패널의 상태 문구를 지우기까지의 시간.
 * 화면 낭독기가 한 번 읽을 만큼만 남기고 지운다. 남아 있으면 다음 조작을 한 뒤에도
 * 예전에 한 일을 방금 한 일처럼 읽어 준다.
 */
const ANNOUNCEMENT_CLEAR_DELAY_MS = 6000;

const ORDER_DRAG_ACTIVATION_CONSTRAINT = { delay: 300, tolerance: 5 };

function isOrderDragHandleTarget(target: EventTarget | null) {
  const element =
    target instanceof Element
      ? target
      : target instanceof Node
        ? target.parentElement
        : null;
  return Boolean(element?.closest('[data-order-drag-handle]'));
}

// 아이템 본체는 클릭 선택·목록 스크롤과 구분하려고 꾹 누름을 유지하고, 그랩 핸들만 누르자마자 끌 수 있게 한다.
const ORDER_SENSOR_OPTIONS = {
  activationConstraint: ORDER_DRAG_ACTIVATION_CONSTRAINT,
  bypassActivationConstraint: ({ event }: { event: Event }) =>
    isOrderDragHandleTarget(event.target),
};

/*todo : 
max-h넘어가면 아래 방향 추가
     
*/

function OrderPanel() {
  const {
    block,
    moveBlock,
    selectedBlock,
    selectedId,
    setIsEdit,
    duplicateBlock,
  } = useEditorStore(
    useShallow(state => ({
      block: state.block,
      moveBlock: state.moveBlock,
      selectedBlock: state.selectedBlock,
      selectedId: state.selectedId,
      setIsEdit: state.setIsEdit,
      duplicateBlock: state.duplicateBlock,
    }))
  );
  const showCalloutFor = useEditorCalloutStore(state => state.showCalloutFor);
  const hideCallout = useEditorCalloutStore(state => state.hideCallout);
  const { success: successToast } = useToast();
  const visibleBlocks = block.filter(item => isBlockEnabled(item.component));
  const canReorder = visibleBlocks.length >= 2;

  const [deleteBlockName, setDeleteBlockName] = useState<string | null>(null);
  const deleteTargetIdRef = useRef<string | null>(null);
  const deleteModalRef = useRef<HTMLDivElement>(null);
  const deleteReturnFocusRef = useRef<HTMLElement | null>(null);
  const posterButtonRef = useRef<HTMLButtonElement>(null);
  const [announcement, setAnnouncement] = useState({ seq: 0, message: '' });
  const [isDrag, setIsDrag] = useState(false);
  const announcementTimerRef = useRef<number | null>(null);
  const announcementSeqRef = useRef(0);

  const announce = useCallback((message: string) => {
    announcementSeqRef.current += 1;
    // 같은 문구가 6초 안에 연달아 나와도 라이브 영역 DOM이 바뀌어 다시 읽히도록 순번을 올린다.
    setAnnouncement({ seq: announcementSeqRef.current, message });
    if (announcementTimerRef.current !== null) {
      window.clearTimeout(announcementTimerRef.current);
    }
    announcementTimerRef.current = window.setTimeout(() => {
      announcementTimerRef.current = null;
      setAnnouncement({ seq: announcementSeqRef.current, message: '' });
    }, ANNOUNCEMENT_CLEAR_DELAY_MS);
  }, []);

  useEffect(
    () => () => {
      if (announcementTimerRef.current !== null) {
        window.clearTimeout(announcementTimerRef.current);
      }
    },
    []
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, ORDER_SENSOR_OPTIONS),
    useSensor(TouchSensor, ORDER_SENSOR_OPTIONS)
  );
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    tabId: string;
  } | null>(null);

  useEffect(() => {
    if (canReorder) showCalloutFor('order-panel');
    return () => hideCallout('order-panel');
  }, [canReorder, hideCallout, showCalloutFor]);

  const findOrderItem = useCallback(
    (id: string) =>
      Array.from(
        containerRef.current?.querySelectorAll<HTMLElement>(
          '[data-order-block-id]'
        ) ?? []
      ).find(item => item.dataset.orderBlockId === id),
    []
  );

  const closeContextMenu = useCallback(
    (restoreFocusTo?: string) => {
      setContextMenu(null);
      if (restoreFocusTo) findOrderItem(restoreFocusTo)?.focus();
    },
    [findOrderItem]
  );

  const focusSelectedBlock = useCallback(
    (id: string) => {
      window.setTimeout(() => findOrderItem(id)?.focus(), 0);
    },
    [findOrderItem]
  );

  const requestDelete = useCallback(
    (id: string, shortcutFocus?: HTMLElement) => {
      if (
        id === 'mainPoster' ||
        deleteTargetIdRef.current ||
        deleteModalRef.current
      )
        return false;

      const target = useEditorStore
        .getState()
        .block.find(item => item.id === id && isBlockEnabled(item.component));
      if (!target) return false;

      const row = findOrderItem(id);
      const active = document.activeElement;
      deleteReturnFocusRef.current =
        shortcutFocus ??
        (active instanceof HTMLElement && row?.contains(active)
          ? active
          : (row ?? null));
      deleteTargetIdRef.current = id;
      setDeleteBlockName(getBlockDisplayName(target.component));
      return true;
    },
    [findOrderItem]
  );

  const closeDeleteModal = useCallback((open: boolean) => {
    if (open || !deleteTargetIdRef.current) return;
    deleteTargetIdRef.current = null;
    setDeleteBlockName(null);
  }, []);

  const confirmDelete = () => {
    const id = deleteTargetIdRef.current;
    if (!id) return;
    closeDeleteModal(false);

    const state = useEditorStore.getState();
    const target = state.block.find(
      item => item.id === id && isBlockEnabled(item.component)
    );
    if (!target) return;

    state.deleteBlock(id);
    if (state.selectedId === id) {
      state.selectedBlock('mainPoster');
      state.setIsEdit(false);
    }
    announce(`${getBlockDisplayName(target.component)} 블록을 삭제했어요.`);
  };

  const restoreDeleteFocus = useCallback(() => {
    if (deleteTargetIdRef.current || !containerRef.current) return;
    const origin = deleteReturnFocusRef.current;
    deleteReturnFocusRef.current = null;
    const selected = useEditorStore.getState().selectedId;
    const fallback =
      (selected && findOrderItem(selected)) || posterButtonRef.current;
    (origin?.isConnected ? origin : fallback)?.focus({ preventScroll: true });
  }, [findOrderItem]);

  const handleDuplicate = useCallback(
    (id: string) => {
      const sourceBlock = useEditorStore
        .getState()
        .block.find(item => item.id === id);
      if (!sourceBlock) return;

      const newId = duplicateBlock(id);
      if (!newId) return;

      selectedBlock(newId);
      setIsEdit(false);
      announce(`${getBlockDisplayName(sourceBlock.component)} 블록을 복제했어요.`);
      successToast('블록을 복제했어요');
      focusSelectedBlock(newId);
    },
    [
      announce,
      duplicateBlock,
      focusSelectedBlock,
      selectedBlock,
      setIsEdit,
      successToast,
    ]
  );

  const handleMove = useCallback(
    (id: string, direction: BlockMoveDirection) => {
      // 렌더 시점의 block이 아니라 최신 스토어 상태를 기준으로 옮긴다.
      // 연속 이동(키 반복·메뉴 연속 클릭) 때 낡은 인덱스로 옮기면 패널 목록이
      // 실제 순서와 어긋나 보인다.
      const currentBlocks = useEditorStore.getState().block;
      const indexes = getReorderIndexes(currentBlocks, id, direction);
      if (!indexes) {
        announce(
          direction === 'up'
            ? '이미 맨 위라 더 옮길 수 없어요.'
            : '이미 맨 아래라 더 옮길 수 없어요.'
        );
        return;
      }

      moveBlock(indexes.from, indexes.to);
      selectedBlock(id);

      const movedBlock = currentBlocks.find(item => item.id === id);
      announce(
        `${movedBlock ? getBlockDisplayName(movedBlock.component) : '블록'} ${
          direction === 'up' ? '위' : '아래'
        }로 옮겼어요.`
      );
    },
    [announce, moveBlock, selectedBlock]
  );

  const handleMenuAction = useCallback(
    (action: BlockContextMenuAction) => {
      if (!contextMenu) return;
      const targetId = contextMenu.tabId;
      closeContextMenu();

      switch (action) {
        case 'duplicate':
          handleDuplicate(targetId);
          return;
        case 'moveUp':
        case 'moveDown':
          handleMove(targetId, action === 'moveUp' ? 'up' : 'down');
          focusSelectedBlock(targetId);
          return;
        case 'delete':
          requestDelete(targetId);
          return;
        default:
      }
    },
    [
      closeContextMenu,
      contextMenu,
      focusSelectedBlock,
      handleDuplicate,
      handleMove,
      requestDelete,
    ]
  );

  useEffect(() => {
    const handleDeleteShortcut = (event: KeyboardEvent) => {
      if (event.key !== 'Delete' || shouldIgnoreEditorShortcut(event)) return;

      const targetId = useEditorStore.getState().selectedId;
      if (!targetId) return;

      const active = document.activeElement;
      const origin =
        active instanceof HTMLElement && active !== document.body
          ? active
          : undefined;
      if (requestDelete(targetId, origin)) event.preventDefault();
    };

    window.addEventListener('keydown', handleDeleteShortcut);
    return () => window.removeEventListener('keydown', handleDeleteShortcut);
  }, [requestDelete]);

  useEffect(() => {
    const handleBlockShortcut = (event: KeyboardEvent) => {
      const isDuplicateShortcut =
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === 'd';
      const isMoveShortcut =
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey &&
        (event.key === 'ArrowUp' || event.key === 'ArrowDown');

      if (!isDuplicateShortcut && !isMoveShortcut) return;
      if (isEditorShortcutBlocked(event)) return;

      const targetId = useEditorStore.getState().selectedId;
      if (!targetId || targetId === 'mainPoster') return;

      const isSelectedBlock = useEditorStore
        .getState()
        .block.some(
          block => block.id === targetId && isBlockEnabled(block.component)
        );
      if (!isSelectedBlock) return;

      event.preventDefault();

      if (isDuplicateShortcut) {
        handleDuplicate(targetId);
        return;
      }

      handleMove(targetId, event.key === 'ArrowUp' ? 'up' : 'down');
    };

    window.addEventListener('keydown', handleBlockShortcut);
    return () => window.removeEventListener('keydown', handleBlockShortcut);
  }, [handleDuplicate, handleMove]);

  // 각 탭 아이템에 연결
  const handleContextMenu = (e: React.MouseEvent, tabId: string) => {
    e.preventDefault(); // 기본 브라우저 메뉴 차단
    // 일부 PC(확장 프로그램, 마우스 드라이버 등)에서 preventDefault가
    // 늦게 처리되거나 다른 리스너에 의해 무시되는 경우를 방지하기 위해
    // 네이티브 이벤트 레벨에서도 한 번 더 차단한다.
    e.nativeEvent.preventDefault();
    e.nativeEvent.stopImmediatePropagation();
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (containerRect) {
      setContextMenu({
        x: Math.max(
          0,
          Math.min(
            e.clientX - containerRect.left,
            containerRect.width - CONTEXT_MENU_WIDTH
          )
        ),
        y: Math.max(
          0,
          Math.min(
            e.clientY - containerRect.top,
            containerRect.height - CONTEXT_MENU_HEIGHT
          )
        ),
        tabId,
      });
    }
  };

  // 캡처 단계에서 한 번 더 네이티브 컨텍스트 메뉴를 차단 (일부 PC 환경 방어)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const blockNativeMenu = (e: MouseEvent) => e.preventDefault();
    container.addEventListener('contextmenu', blockNativeMenu, {
      capture: true,
    });
    return () =>
      container.removeEventListener('contextmenu', blockNativeMenu, {
        capture: true,
      });
  }, []);

  // 메뉴 닫기 (바깥 클릭 시)
  useEffect(() => {
    const close = () => setContextMenu(null);
    if (contextMenu) {
      window.addEventListener('click', close);
      window.addEventListener('wheel', close);
      return () => {
        window.removeEventListener('click', close);
        window.removeEventListener('wheel', close);
      };
    }
  }, [contextMenu]);

  const handleDragEnd = (event: DragEndEvent) => {
    setIsDrag(false);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const currentBlocks = useEditorStore.getState().block;
    const oldIndex = currentBlocks.findIndex(b => b.id === active.id);
    const newIndex = currentBlocks.findIndex(b => b.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    moveBlock(oldIndex, newIndex);

    // 끌어서 옮긴 순서는 화면 낭독기에서 보이지 않으므로 결과를 말해 준다.
    const movedId = String(active.id);
    const nextBlocks = useEditorStore.getState().block;
    const movedBlock = nextBlocks.find(item => item.id === movedId);
    const position = getVisibleBlockPosition(nextBlocks, movedId);
    if (movedBlock && position !== null) {
      announce(
        formatBlockMovedAnnouncement(
          getBlockDisplayName(movedBlock.component),
          position
        )
      );
    }
  };

  const handlePageSelect = (event: DragStartEvent) => {
    const active = event.active;
    const id = active.id as string;
    setIsDrag(true);
    selectedBlock(id);
    setIsEdit(false);
  };

  const handleSelect = useCallback(
    (id: string) => {
      selectedBlock(id);
      setIsEdit(false);
    },
    [selectedBlock, setIsEdit]
  );

  const contextMenuBlock = contextMenu
    ? visibleBlocks.find(item => item.id === contextMenu.tabId)
    : undefined;
  const contextMenuIndex = contextMenuBlock
    ? visibleBlocks.findIndex(item => item.id === contextMenuBlock.id)
    : -1;

  return (
    <DndContext
      sensors={sensors}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setIsDrag(false)}
      onDragStart={handlePageSelect}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            'Alt+위쪽 방향키 또는 Alt+아래쪽 방향키로 블록 순서를 바꿀 수 있어요. 끌어서 옮길 수도 있어요.',
        },
        announcements: {
          onDragStart: () => '블록을 잡았어요.',
          onDragOver: () => '블록을 옮기는 중이에요.',
          onDragEnd: () => '블록을 놓았어요.',
          onDragCancel: () => '순서 변경을 취소했어요.',
        },
      }}
    >
      <div
        ref={containerRef}
        className="relative flex flex-col items-center w-full rounded-lg bg-bg-base shadow-edit"
      >
        <p className="font-semibold text-sm px-9 py-3.5 select-none">순서</p>
        <div className="w-full px-2 relative">
          {/* Reserve shell chrome, action controls, title/margins, both arrows, and header clearance. */}
          <ChipCarousel
            options={{
              align: 'start',
              axis: 'y',
              containScroll: 'trimSnaps',
              dragFree: true,
              // 그랩 핸들을 잡는 순간에는 Embla가 mousedown/touchstart로 목록 스크롤을 먼저 가로채지 않게 막는다.
              watchDrag: isDrag
                ? false
                : (_emblaApi, event) => !isOrderDragHandleTarget(event.target),
            }}
            parentClassName="flex-col mb-2 max-h-[min(376px,calc(100dvh-532px))]"
            onReset={() => {
              setContextMenu(null);
            }}
          >
            <button
              ref={posterButtonRef}
              type="button"
              className={`flex-center px-3 py-2 w-24 cursor-pointer select-none rounded-sm ${selectedId === 'mainPoster' ? 'bg-[#DBE8FC]' : ''}`}
              onClick={() => handleSelect('mainPoster')}
            >
              포스터
            </button>
            <SortableContext
              items={visibleBlocks.map(b => b.id)}
              strategy={verticalListSortingStrategy}
            >
              {visibleBlocks.map(items => (
                <SortableItems
                  key={items.id}
                  id={items.id}
                  blockInfo={items}
                  isSelected={selectedId === items.id}
                  onContextMenu={handleContextMenu}
                  onSelect={handleSelect}
                  onDeleteRequest={requestDelete}
                />
              ))}
            </SortableContext>
          </ChipCarousel>
        </div>
        {contextMenu && contextMenuBlock && (
          <BlockContextMenu
            label={getBlockDisplayName(contextMenuBlock.component)}
            x={contextMenu.x}
            y={contextMenu.y}
            canMoveUp={contextMenuIndex > 0}
            canMoveDown={
              contextMenuIndex >= 0 &&
              contextMenuIndex < visibleBlocks.length - 1
            }
            onAction={handleMenuAction}
            onClose={() => closeContextMenu(contextMenu.tabId)}
          />
        )}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-testid="order-announcement"
          className="sr-only"
        >
          {announcement.message ? (
            <span key={announcement.seq}>{announcement.message}</span>
          ) : null}
        </div>
      </div>
      <EditorHelpCallout
        calloutId="order-panel"
        targetRef={containerRef}
        available={visibleBlocks.length > 0}
        text={canReorder ? `${reorderHint} ${deleteHint}` : deleteHint}
      />
      <AnimatePresence>
        {deleteBlockName && (
          <DeleteModal
            ref={deleteModalRef}
            blockName={deleteBlockName}
            onDelete={confirmDelete}
            onAfterClose={restoreDeleteFocus}
            setIsDeleteModal={closeDeleteModal}
          />
        )}
      </AnimatePresence>
    </DndContext>
  );
}

export default OrderPanel;
