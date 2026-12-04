'use client';

import { useEffect, useState } from 'react';

import { InvitationVisualEffects } from '@/components/organisms/visualEffects/VisualEffectsPreview';
import { useResolvedImageSource } from '@/shared/hooks/useResolvedImageSource';
import type { EditorState } from '@/shared/types/block';
import type { ResolvedInvitationEffects } from '@/shared/utils/invitationEffects';
import {
  openingPhotoSource,
  openingPosterMetadata,
  projectOpeningPosterDesign,
  type OpeningPosterDesign,
} from '@/shared/utils/invitationOpeningPoster';
import type { AdvancedOpening } from '@/shared/utils/invitationOpenings';
import { useFabricActionsContext } from '@/widgets/mainPoster/context/FabricContext';

import type { RefObject } from 'react';

export function EditorCanvasOpeningPreview({
  effects,
  kind,
  blocks,
  contentRef,
}: {
  effects: ResolvedInvitationEffects;
  kind: AdvancedOpening;
  blocks: EditorState['block'];
  contentRef: RefObject<HTMLDivElement | null>;
}) {
  const { exportCanvasPreview, exportIntersectedJSON } =
    useFabricActionsContext();
  const photoSource = openingPhotoSource({ blocks }, kind);
  const photoUrl = useResolvedImageSource(photoSource);
  const [poster, setPoster] = useState<{
    url?: string;
    design: OpeningPosterDesign;
  }>();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const url = exportCanvasPreview()?.dataUrl;
      const objects = exportIntersectedJSON()?.objects ?? [];
      setPoster({ url, design: projectOpeningPosterDesign(objects, kind) });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [exportCanvasPreview, exportIntersectedJSON, kind]);

  if (!poster) return null;

  return (
    <InvitationVisualEffects
      scope="editor"
      effects={effects}
      contentRef={contentRef}
      posterUrl={poster.url}
      posterPhotoCrop={poster.url ? poster.design.posterPhotoCrop : undefined}
      photoUrl={
        poster.url && poster.design.posterPhotoCrop
          ? undefined
          : (photoUrl ?? undefined)
      }
      {...openingPosterMetadata({ blocks }, kind, poster.design)}
    />
  );
}
