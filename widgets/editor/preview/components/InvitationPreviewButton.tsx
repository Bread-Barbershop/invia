'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { EditorHelpCallout } from '@/components/molecules/editor-help-callout';
import { useEditorBgmPlayer } from '@/components/organisms/bgm/context/EditorBgmPlayerContext';
import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import InvitationPreviewModal from '@/features/invitation/preview/InvitationPreviewModal';
import {
  createPreviewSnapshot,
  type PreviewSnapshot,
} from '@/features/invitation/preview/previewSnapshot';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { isAdvancedOpening } from '@/shared/utils/invitationOpenings';
import {
  useFabricActionsContext,
  useFabricViewContext,
} from '@/widgets/mainPoster/context/FabricContext';

import { usePreviewRouteWarmup } from '../hooks/usePreviewRouteWarmup';
import {
  PREVIEW_SHORTCUT_ARIA_KEYS,
  usePreviewShortcut,
} from '../hooks/usePreviewShortcut';

export default function InvitationPreviewButton() {
  const compact = useCompactEditor();
  const { canvas } = useFabricViewContext();
  const { exportCanvasPreview, exportIntersectedJSON } =
    useFabricActionsContext();
  const bgmPlayer = useEditorBgmPlayer();
  // 미리보기 iframe이 받을 라우트 스크립트를 미리 데워 둔다(콜드 로드 40초 지연 방지).
  const warmUpPreviewRoute = usePreviewRouteWarmup();
  const [preview, setPreview] = useState<
    'closed' | 'preparing' | 'error' | PreviewSnapshot
  >('closed');
  const frameRef = useRef<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const resourceRef = useRef<ReturnType<typeof createPreviewSnapshot> | null>(
    null
  );
  const release = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    resourceRef.current?.dispose();
    resourceRef.current = null;
  }, []);
  useEffect(() => release, [release]);
  const close = useCallback(() => {
    release();
    setPreview('closed');
  }, [release]);

  const open = useCallback(() => {
    if (frameRef.current !== null || resourceRef.current) return;
    // 클릭 이후에도 한 번 더 확인한다(유휴 시간 프리페치가 아직 안 돌았을 수 있다).
    warmUpPreviewRoute();
    setPreview('preparing');

    // 첫 프레임에 준비 화면을 그리고 다음 프레임에서 동기 이미지 변환을 시작한다.
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        try {
          const poster = exportCanvasPreview();
          if (!poster) throw new Error('Poster is not ready');
          let posterDesign: ReturnType<typeof exportIntersectedJSON>;
          try {
            const opening =
              useEditorStore.getState().invitationEffects?.opening;
            if (isAdvancedOpening(opening))
              posterDesign = exportIntersectedJSON();
          } catch {
            // 표지 요소를 읽지 못해도 이미지와 본문은 미리 볼 수 있다.
          }
          const resource = createPreviewSnapshot(
            poster.dataUrl,
            posterDesign?.objects,
            posterDesign?.openingTemplateType
          );
          resourceRef.current = resource;
          if (bgmPlayer.isPlaying) bgmPlayer.togglePlay();
          setPreview(resource.snapshot);
        } catch {
          release();
          setPreview('error');
        }
      });
    });
  }, [
    bgmPlayer,
    exportCanvasPreview,
    exportIntersectedJSON,
    release,
    warmUpPreviewRoute,
  ]);

  usePreviewShortcut({
    onOpen: open,
    enabled: Boolean(canvas) && preview !== 'preparing',
  });

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={!canvas}
        aria-haspopup="dialog"
        aria-keyshortcuts={PREVIEW_SHORTCUT_ARIA_KEYS}
        title="미리보기 (Ctrl+Enter)"
        onClick={open}
        onPointerEnter={warmUpPreviewRoute}
        onFocus={warmUpPreviewRoute}
        className="w-full h-11 bg-white rounded-lg shadow-edit flex-center text-sm font-semibold transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:cursor-not-allowed"
      >
        미리보기
      </button>
      <EditorHelpCallout calloutId="preview-button" targetRef={triggerRef} />
      {preview !== 'closed' && (
        <InvitationPreviewModal
          snapshot={typeof preview === 'object' ? preview : null}
          source="draft"
          loadError={
            preview === 'error'
              ? { message: '미리보기를 준비하지 못했어요.', onRetry: open }
              : undefined
          }
          onClose={close}
          onEdit={id => {
            const editor = useEditorStore.getState();
            if (
              id !== 'mainPoster' &&
              !editor.block.some(item => item.id === id)
            )
              return;
            close();
            editor.selectedBlock(id);
            editor.setIsEdit(false);
            compact?.open('edit');
          }}
        />
      )}
    </>
  );
}
