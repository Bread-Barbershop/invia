'use client';

import dynamic from 'next/dynamic';
import { useRef } from 'react';
import { useShallow } from 'zustand/shallow';

import { EditorDynamicLoading } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { EditorHelpCallout } from '@/components/molecules/editor-help-callout';
import SectionArrow from '@/shared/assets/icons/sectionArrow.svg';
import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';
import { getBlockDisplayName } from '@/shared/utils/blockManagement';
import { cn } from '@/shared/utils/cn';

import Edit from './components/Edit';
import { InvitationReplayButton } from './components/InvitationReplayButton';
import { StylePanelSection } from './components/StylePanelSection';

const BulkEdit = dynamic(() => import('./components/BulkEdit'), {
  ssr: false,
  loading: loadingProps => (
    <EditorDynamicLoading
      {...loadingProps}
      label="전체 스타일 편집"
      loading={<div aria-hidden="true" className="min-h-64 w-full" />}
    />
  ),
});

/** 전체 스타일이 열려 있을 때 아래 전환 버튼에 표시할 편집 대상 문구를 만든다. */
function getEditToggleLabel(
  selectedId: string | null,
  selectedBlock?: EditorBlock
): string {
  if (selectedId === 'mainPoster') return '포스터 편집';
  if (selectedId === 'shareUrl') return '공유 썸네일 편집';

  if (selectedBlock && isBlockEnabled(selectedBlock.component)) {
    return `${getBlockDisplayName(selectedBlock.component, selectedBlock.type)} 편집`;
  }

  return '블록 편집';
}

function LeftPanel() {
  const { isEdit, setIsEdit, selectedId, selectedBlock } = useEditorStore(
    useShallow(state => ({
      isEdit: state.isEdit,
      setIsEdit: state.setIsEdit,
      selectedId: state.selectedId ?? null,
      selectedBlock: state.block?.find(item => item.id === state.selectedId),
    }))
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const editToggleLabel = getEditToggleLabel(selectedId, selectedBlock);

  return (
    <div
      ref={panelRef}
      className={cn(
        'ml-5 flex max-h-[810px] w-93.75 flex-col gap-4 min-[1540px]:ml-15',
        isEdit && 'h-[810px]'
      )}
      data-editor-left-panel
    >
      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full justify-end">
          <InvitationReplayButton />
        </div>
        <StylePanelSection
          title="전체 스타일"
          expanded={isEdit}
          onToggle={() => setIsEdit(!isEdit)}
        >
          {isEdit && <BulkEdit />}
        </StylePanelSection>
      </div>

      <div
        className={
          isEdit
            ? 'h-11 rounded-lg shadow-edit transition-default'
            : 'flex flex-col bg-white rounded-lg shadow-edit border border-black/5 transition-default'
        }
      >
        {isEdit ? (
          <button
            type="button"
            title={editToggleLabel}
            className="flex-center relative h-full w-full cursor-pointer rounded-lg border border-primary/25 bg-bg-sub px-12 text-sm font-semibold text-primary transition-default hover:bg-btn-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={() => setIsEdit(false)}
          >
            <span className="truncate">{editToggleLabel}</span>
            <SectionArrow
              aria-hidden="true"
              className="absolute right-6 h-[7px] w-[14px]"
            />
          </button>
        ) : (
          <div
            key={`edit-${isEdit}`}
            className={!isEdit ? 'overflow-hidden' : 'hidden'}
          >
            <div className="w-full">
              <Edit />
            </div>
          </div>
        )}
      </div>
      <EditorHelpCallout calloutId="left-panel" targetRef={panelRef} />
    </div>
  );
}

export default LeftPanel;
