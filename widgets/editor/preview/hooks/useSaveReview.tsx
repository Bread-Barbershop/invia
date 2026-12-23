import { useEffect, useRef, useState } from 'react';

import { useCompactEditor } from '@/features/editor/CompactEditorContext';
import { useToast } from '@/shared/hooks/useToast';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import {
  hasPendingPhotoReplacement,
  PENDING_PHOTO_REPLACEMENT_MESSAGE,
} from '@/shared/utils/pendingPhotoReplacement';

import {
  applyCoverChanges,
  collectSaveReview,
  type SaveReview,
} from '../components/saveReview';
import { SaveReviewDialog } from '../components/SaveReviewDialog';

import type { Canvas } from 'fabric';

export function useSaveReview(
  canvas: Canvas | null | undefined,
  onEdit?: () => void
) {
  const [review, setReview] = useState<SaveReview | null>(null);
  const pending = useRef<((save: boolean) => void) | null>(null);
  const { info } = useToast();
  const compact = useCompactEditor();

  useEffect(
    () => () => {
      pending.current?.(false);
      pending.current = null;
    },
    []
  );

  async function reviewBeforeSave(confirmClean?: () => Promise<boolean>) {
    if (pending.current) return false;
    if (hasPendingPhotoReplacement()) {
      info(PENDING_PHOTO_REPLACEMENT_MESSAGE);
      return false;
    }
    const state = useEditorStore.getState();
    if (
      state.isApplyingPosterTemplate ||
      state.isLoadingPoster ||
      canvas === null
    ) {
      info('표지를 불러온 뒤 다시 저장해 주세요.');
      return false;
    }
    // 표지 편집기가 없는 하객 그룹 화면은 자체 저장 확인을 사용한다.
    if (!canvas) return true;

    const result = collectSaveReview(canvas, state.block, state.shareUrl);
    if (
      !result.changes.length &&
      !result.manual.length &&
      !result.notices.length &&
      !result.hiddenBlocks.length
    ) {
      const confirmed = confirmClean ? await confirmClean() : true;
      if (confirmed && hasPendingPhotoReplacement()) {
        info(PENDING_PHOTO_REPLACEMENT_MESSAGE);
        return false;
      }
      return confirmed;
    }
    return new Promise<boolean>(resolve => {
      pending.current = resolve;
      setReview(result);
    });
  }

  function finish(save: boolean) {
    pending.current?.(save);
    pending.current = null;
    setReview(null);
  }

  const reviewDialog = review && canvas && (
    <SaveReviewDialog
      review={review}
      onCancel={() => finish(false)}
      onEdit={target => {
        finish(false);
        onEdit?.();
        const editor = useEditorStore.getState();
        editor.setIsEdit(false);
        editor.selectedBlock(target);
        compact?.open('edit');
      }}
      onSave={changes => {
        if (!pending.current) return;
        if (hasPendingPhotoReplacement()) {
          finish(false);
          info(PENDING_PHOTO_REPLACEMENT_MESSAGE);
          return;
        }
        if (applyCoverChanges(canvas, changes) === false) {
          finish(false);
          info('표지가 변경됐어요. 다시 확인한 뒤 저장해 주세요.');
          return;
        }
        finish(true);
      }}
    />
  );
  return { reviewBeforeSave, reviewDialog };
}
