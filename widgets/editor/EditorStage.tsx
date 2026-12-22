'use client';

import { useEffect, useRef, type RefObject } from 'react';

import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import type { EditorDraftKey } from '@/features/editor/draft/editorDraft';
import LeftPanel from '@/widgets/editor/leftPanel/LeftPanel';
import MenuPanel from '@/widgets/editor/menuPanel/OrderPanel';
import Preview from '@/widgets/editor/preview/Preview';
import RightPanel from '@/widgets/editor/rightPanel/RightPanel';

import styles from './mobile/mobileEditor.module.css';

export default function EditorStage({
  toolbarRef,
  audienceName,
  draftKey,
}: {
  toolbarRef: RefObject<HTMLDivElement | null>;
  audienceName?: string;
  draftKey?: EditorDraftKey;
}) {
  const compact = useCompactEditor();
  const workspace = useRef<HTMLDivElement>(null);
  const mobile = Boolean(compact);
  useEffect(() => {
    const element = workspace.current;
    if (!mobile || !element) return;
    const viewport = window.visualViewport;
    function resize() {
      if (!element || (viewport && viewport.scale !== 1)) return;
      element.style.setProperty(
        '--editor-scale',
        String(Math.min(window.innerWidth / 375, 1))
      );
      if (viewport) {
        element.style.setProperty('--editor-height', viewport.height + 'px');
        element.style.setProperty('--editor-top', viewport.offsetTop + 'px');
      }
    }
    resize();
    window.addEventListener('resize', resize);
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => {
      window.removeEventListener('resize', resize);
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
      for (const property of [
        '--editor-scale',
        '--editor-height',
        '--editor-top',
      ])
        element.style.removeProperty(property);
    };
  }, [mobile]);
  const sheetOpen = Boolean(compact?.tool && compact.tool !== 'poster');
  return (
    <div
      ref={workspace}
      className={
        compact
          ? styles.workspace
          : 'min-w-[1340px] h-full flex justify-between items-center'
      }
    >
      {!compact && (
        <EditorErrorBoundary
          label="왼쪽 편집 패널"
          title="왼쪽 편집 패널을 불러오지 못했어요."
          className="ml-5 w-93.75 shrink-0"
        >
          <LeftPanel />
        </EditorErrorBoundary>
      )}
      <div
        className={
          compact
            ? 'contents'
            : 'flex gap-[clamp(20px,calc(20px+(32-20)*((100vw-1340px)/(1920-1340))),32px)] items-center'
        }
      >
        <div
          className={
            compact
              ? styles.preview
              : 'pl-[clamp(0px,calc(144*((100vw-1340px)/(1920-1340))),144px)]'
          }
          inert={sheetOpen}
        >
          <Preview toolbarRef={toolbarRef} />
        </div>
        <EditorErrorBoundary
          label="저장·공유 메뉴"
          title="저장·공유 메뉴를 불러오지 못했어요."
          className={compact ? 'w-full' : 'w-28 shrink-0'}
        >
          <MenuPanel
            audienceName={audienceName}
            toolbarRef={toolbarRef}
            draftKey={draftKey}
          />
        </EditorErrorBoundary>
      </div>
      {!compact && (
        <EditorErrorBoundary
          label="우측 설정 패널"
          title="우측 설정 패널을 불러오지 못했어요."
          className="mr-5 w-93.75 shrink-0"
        >
          <RightPanel />
        </EditorErrorBoundary>
      )}
    </div>
  );
}
