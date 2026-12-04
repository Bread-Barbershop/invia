'use client';

import { useEffect, useState } from 'react';

import { InvitationVisualEffects } from '@/components/organisms/visualEffects/VisualEffectsPreview';
import {
  getActivePrivacyFields,
  hideCustomShareText,
  hideOpeningPosterArtwork,
  type InvitationPrivacyField,
} from '@/features/invitation/privacy/settings';
import { useResolvedImageSource } from '@/shared/hooks/useResolvedImageSource';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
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
  const privacy = useEditorStore(state => state.invitationPrivacy);
  const photoSource = openingPhotoSource({ blocks }, kind);
  const photoUrl = useResolvedImageSource(photoSource);
  const [poster, setPoster] = useState<{
    url?: string;
    design: OpeningPosterDesign;
    activePrivacyFields: ReadonlySet<InvitationPrivacyField>;
  }>();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const activePrivacyFields = getActivePrivacyFields(
        kind === 'birthdayPost' ? privacy : undefined,
        Date.now()
      );
      const url = hideOpeningPosterArtwork(activePrivacyFields)
        ? undefined
        : exportCanvasPreview()?.dataUrl;
      const poster = exportIntersectedJSON();
      setPoster({
        url,
        activePrivacyFields,
        design: projectOpeningPosterDesign(
          poster?.objects ?? [],
          kind,
          poster?.openingTemplateType
        ),
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [exportCanvasPreview, exportIntersectedJSON, kind, privacy]);

  if (!poster) return null;
  const hideMessage =
    poster.activePrivacyFields.has('poster') ||
    hideCustomShareText(poster.activePrivacyFields);
  const previewEffects =
    hideMessage && effects.advancedOpening
      ? {
          ...effects,
          advancedOpening: { ...effects.advancedOpening, message: undefined },
        }
      : effects;

  return (
    <InvitationVisualEffects
      scope="editor"
      effects={previewEffects}
      contentRef={contentRef}
      posterUrl={poster.url}
      posterPhotoCrop={poster.url ? poster.design.posterPhotoCrop : undefined}
      stampCrop={
        kind === 'birthdayPost' && poster.url
          ? effects.openingStampCrop
          : undefined
      }
      photoUrl={
        poster.url && poster.design.posterPhotoCrop
          ? undefined
          : (photoUrl ?? undefined)
      }
      {...openingPosterMetadata(
        { blocks, activePrivacyFields: [...poster.activePrivacyFields] },
        kind,
        poster.design
      )}
    />
  );
}
