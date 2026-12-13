'use client';

import { useEffect, useState } from 'react';

import { InvitationVisualEffects } from '@/components/organisms/visualEffects/VisualEffectsPreview';
import {
  getActivePrivacyFields,
  hideCustomShareText,
  hideOpeningPosterArtwork,
  normalizeInvitationPrivacy,
  redactOpeningCustomization,
  type InvitationPrivacyField,
} from '@/features/invitation/privacy/settings';
import { useResolvedImageSource } from '@/shared/hooks/useResolvedImageSource';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorState } from '@/shared/types/block';
import type { ResolvedInvitationEffects } from '@/shared/utils/invitationEffects';
import {
  openingPosterMetadata,
  projectOpeningPosterDesign,
  resolveOpeningPhotoSources,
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
  const [poster, setPoster] = useState<{
    url?: string;
    design: OpeningPosterDesign;
    activePrivacyFields: ReadonlySet<InvitationPrivacyField>;
  }>();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const activePrivacyFields = getActivePrivacyFields(
        normalizeInvitationPrivacy(privacy, blocks),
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
  }, [blocks, exportCanvasPreview, exportIntersectedJSON, kind, privacy]);

  const customization = effects.advancedOpening?.customization;
  const photoCrop = poster?.url
    ? ((customization?.photoSource !== 'gallery'
        ? customization?.photoCrop
        : undefined) ?? poster.design.posterPhotoCrop)
    : undefined;
  const activePrivacyFields = poster && [...poster.activePrivacyFields];
  const sources =
    poster &&
    resolveOpeningPhotoSources(
      { blocks, activePrivacyFields },
      kind,
      customization,
      photoCrop
    );
  const photoUrl = useResolvedImageSource(sources?.primary);
  const firstExtra = useResolvedImageSource(sources?.extras?.[0]);
  const secondExtra = useResolvedImageSource(sources?.extras?.[1]);
  const thirdExtra = useResolvedImageSource(sources?.extras?.[2]);
  const photoUrls = [firstExtra, secondExtra, thirdExtra].filter(
    (photo): photo is string => Boolean(photo)
  );
  if (!poster) return null;
  const hideMessage =
    poster.activePrivacyFields.has('poster') ||
    hideCustomShareText(poster.activePrivacyFields);
  const previewEffects = effects.advancedOpening
    ? {
        ...effects,
        advancedOpening: {
          ...effects.advancedOpening,
          message: hideMessage ? undefined : effects.advancedOpening.message,
          customization: redactOpeningCustomization(
            customization,
            poster.activePrivacyFields
          ),
        },
      }
    : effects;

  return (
    <InvitationVisualEffects
      scope="editor"
      effects={previewEffects}
      contentRef={contentRef}
      posterUrl={poster.url}
      posterPhotoCrop={photoCrop}
      stampCrop={
        kind === 'birthdayPost' && poster.url
          ? effects.openingStampCrop
          : undefined
      }
      photoUrl={photoUrl ?? undefined}
      photoUrls={photoUrls}
      {...openingPosterMetadata(
        { blocks, activePrivacyFields },
        kind,
        poster.design
      )}
    />
  );
}
