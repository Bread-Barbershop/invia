'use client';

import { useLayoutEffect, useRef, type RefObject } from 'react';

import { EditorErrorBoundary } from '@/components/molecules/editor-error-boundary/EditorErrorBoundary';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import type { EditorDraftKey } from '@/features/editor/draft/editorDraft';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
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
  const applying = useEditorStore(state => state.isApplyingPosterTemplate);
  const hasContent = useEditorStore(state =>
    Boolean(state.selectedId || state.block?.length)
  );
  const preview = useRef<HTMLDivElement>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const mobile = Boolean(compact);
  const split = Boolean(compact?.split);
  useLayoutEffect(() => {
    const element = workspace.current;
    if (!element) return;
    const viewport = window.visualViewport;
    let frame = 0;
    function revealField() {
      if (!mobile || !element) return;
      const active = document.activeElement;
      const panel = active?.closest<HTMLElement>('[data-tool]');
      const editing =
        active instanceof HTMLElement &&
        panel &&
        element.contains(panel) &&
        active.matches(
          'textarea,input:not([type="range"],[type="checkbox"],[type="radio"],[type="file"]),[contenteditable="true"]'
        );
      const height = viewport?.height ?? window.innerHeight;
      element.toggleAttribute(
        'data-typing',
        Boolean(editing && (height < 510 || window.innerHeight - height > 120))
      );
      if (!editing || !(active instanceof HTMLElement)) return;
      const bounds = panel.getBoundingClientRect();
      const field = active.getBoundingClientRect();
      if (field.top < bounds.top + 6 || field.bottom > bounds.bottom - 6)
        active.scrollIntoView({
          block: 'center',
          inline: 'nearest',
          behavior: 'instant',
        });
    }
    function schedule() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(revealField);
    }
    function resize() {
      if (!element || (viewport && viewport.scale !== 1)) return;
      // 375px 캔버스 좌표계를 유지하면서 두 장 사이의 간격까지 같이 맞춘다.
      const scale = mobile
        ? Math.min(1, window.innerWidth / (split ? 800 : 375))
        : Math.min(1, Math.max(0.92, (window.innerHeight - 96) / 812));
      element.style.setProperty('--editor-scale', String(scale));
      if (!mobile) {
        // 높이가 낮은 노트북에서는 도구의 글자 크기를 지키고 표지를 조금 더 줄인다.
        const previewScale = Math.min(
          1,
          Math.max(0.84, (window.innerHeight - 96) / (812 * scale))
        );
        element.style.setProperty('--preview-scale', String(previewScale));
      }
      if (mobile && viewport) {
        element.style.setProperty('--editor-height', viewport.height + 'px');
        element.style.setProperty('--editor-top', viewport.offsetTop + 'px');
      }
      if (mobile) schedule();
      if (mobile && preview.current) {
        // 본문과 조작 버튼이 지나치게 작아지지 않도록 축소에 하한을 둔다.
        const fit = Math.min(
          1,
          Math.max(split ? 0.72 : 0.86, preview.current.clientHeight / 812)
        );
        element.style.setProperty('--paper-fit', String(fit));
      }
    }
    resize();
    element.addEventListener('focusin', schedule);
    element.addEventListener('focusout', schedule);
    window.addEventListener('resize', resize);
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => {
      window.cancelAnimationFrame(frame);
      element.removeAttribute('data-typing');
      element.removeEventListener('focusin', schedule);
      element.removeEventListener('focusout', schedule);
      window.removeEventListener('resize', resize);
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
      for (const property of [
        '--editor-scale',
        '--paper-fit',
        '--editor-height',
        '--editor-top',
        '--preview-scale',
      ])
        element.style.removeProperty(property);
    };
  }, [mobile, split]);
  const sheetOpen = Boolean(compact?.tool && compact.tool !== 'poster');
  return (
    <div
      ref={workspace}
      data-split={split || undefined}
      data-open={sheetOpen || undefined}
      data-paper={(mobile && hasContent) || undefined}
      data-arranging={compact?.tool === 'poster' || undefined}
      className={compact ? styles.workspace : styles.desktop}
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
      <div className={compact ? 'contents' : styles.center}>
        <div
          className={
            compact
              ? styles.preview
              : 'pl-[clamp(0px,calc(144*((100vw-1340px)/(1920-1340))),144px)]'
          }
          ref={preview}
          inert={sheetOpen && (!split || applying)}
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
