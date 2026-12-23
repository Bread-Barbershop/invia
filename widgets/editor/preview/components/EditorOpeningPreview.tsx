'use client';

import { useEffect, useState } from 'react';

import { InvitationVisualEffects } from '@/components/organisms/visualEffects/VisualEffectsPreview';
import {
  getActivePrivacyFields,
  hideOpeningPosterArtwork,
  normalizeInvitationPrivacy,
} from '@/features/invitation/privacy/settings';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorState } from '@/shared/types/block';
import type { ResolvedInvitationEffects } from '@/shared/utils/invitationEffects';
import { useFabricActionsContext } from '@/widgets/mainPoster/context/FabricContext';

import type { RefObject } from 'react';

/** 편집기의 표지는 이미지가 아니라 캔버스라서, 봉투에 넣을 표지를 따로 그려 전달한다. */
export function EditorOpeningPreview({
  effects,
  backgroundColor,
  blocks,
  contentRef,
}: {
  effects: ResolvedInvitationEffects;
  backgroundColor?: string;
  blocks: EditorState['block'];
  contentRef: RefObject<HTMLDivElement | null>;
}) {
  const { exportCanvasPreview } = useFabricActionsContext();
  const privacy = useEditorStore(state => state.invitationPrivacy);
  const [posterUrl, setPosterUrl] = useState<string>();
  const usesPoster = effects.opening === 'envelope';

  useEffect(() => {
    if (!usesPoster) return;
    const frame = window.requestAnimationFrame(() => {
      const hidden = hideOpeningPosterArtwork(
        getActivePrivacyFields(
          normalizeInvitationPrivacy(privacy, blocks),
          Date.now()
        )
      );
      setPosterUrl(hidden ? undefined : exportCanvasPreview()?.dataUrl);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [blocks, exportCanvasPreview, privacy, usesPoster]);

  return (
    <InvitationVisualEffects
      scope="editor"
      effects={effects}
      backgroundColor={backgroundColor}
      contentRef={contentRef}
      posterUrl={posterUrl}
    />
  );
}
