'use client';

import { useMemo } from 'react';

import { InvitationBackgroundTexture } from '@/components/molecules/invitation-background-texture/InvitationBackgroundTexture';
import { AmbientParticles } from '@/components/organisms/visualEffects/ParticleLayer';
import { GuestSurfaceProvider } from '@/components/organisms/wrapper/GuestSurfaceContext';
import {
  hideCustomShareText,
  hideOpeningPosterArtwork,
} from '@/features/invitation/privacy/settings';
import {
  ReadableInvitationPoster,
  ReadingModeToggle,
} from '@/features/invitation/reading/InvitationReadingMode';
import { guestReadingPoster } from '@/features/invitation/reading/readingPoster';
import { useReadingMode } from '@/features/invitation/reading/useReadingMode';
import InviaLogo from '@/shared/assets/logo/invia-logo.svg';
import { DriveImageResolveModeProvider } from '@/shared/hooks/useDriveImageResolveMode';
import { cn } from '@/shared/utils/cn';
import { effectiveStylePreset } from '@/shared/utils/effectiveStylePreset';
import { isDarkInvitationBackground } from '@/shared/utils/invitationBackgroundColor';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';
import {
  resolveSavedOpeningPoster,
  type OpeningPosterDesign,
} from '@/shared/utils/invitationOpeningPoster';
import { isAdvancedOpening } from '@/shared/utils/invitationOpenings';
import { titleFromSavedInvitation } from '@/shared/utils/invitationTitle';

import GuestBgm from './GuestBgm';
import { GuestMainPoster } from './GuestMainPoster';
import { GuestPrivacyNotice } from './GuestPrivacyNotice';
import GuestRenderer from './GuestRenderer';

import type { NormalizedGuestPayload } from '../validation/parseGuestPayload';

type GuestInvitationViewMode = 'guest' | 'dashboard-preview';

type GuestInvitationViewProps = {
  onMainPosterReady?: () => void;
  payload: NormalizedGuestPayload;
  mode?: GuestInvitationViewMode;
  checklistStorageScope?: string;
  previewFolderId?: string;
  localAudioSrc?: string | null;
  showScreenEffects?: boolean;
  fitPosterToViewport?: boolean;
  openingDesign?: OpeningPosterDesign;
  readingDesign?: OpeningPosterDesign;
};

function GuestInvitationView({
  onMainPosterReady,
  payload,
  mode = 'guest',
  checklistStorageScope,
  previewFolderId,
  localAudioSrc,
  showScreenEffects,
  fitPosterToViewport,
  openingDesign,
  readingDesign,
}: GuestInvitationViewProps) {
  const { largeText, toggleReadingMode, posterRef, bodyRef } =
    useReadingMode<HTMLDivElement>();
  const bulkData = useMemo(
    () =>
      effectiveStylePreset(payload.bulkData, payload.bulkData.stylePresetId),
    [payload.bulkData]
  );
  const Root = mode === 'guest' ? 'main' : 'div';
  const rootClassName =
    mode === 'guest'
      ? 'min-h-screen bg-neutral-50'
      : 'min-h-full bg-neutral-50';
  const imageResolveMode =
    mode === 'dashboard-preview' ? 'dashboard-preview' : 'public';
  const containerClassName =
    mode === 'guest'
      ? 'relative isolate mx-auto w-full min-w-0 max-w-[430px] shadow-sm'
      : 'relative isolate mx-auto w-full max-w-[430px] shadow-sm';
  const invitationTitle = hideCustomShareText(
    new Set(payload.activePrivacyFields)
  )
    ? undefined
    : titleFromSavedInvitation(payload);
  const readingPoster = largeText
    ? guestReadingPoster(payload, readingDesign)
    : undefined;
  const readingPhoto = hideOpeningPosterArtwork(
    new Set(payload.activePrivacyFields)
  )
    ? undefined
    : payload.mainPoster.thumbnailFileId;

  const effects = resolveInvitationEffects(
    bulkData.invitationEffects,
    payload.blocks
  );
  const openingPoster =
    showScreenEffects !== false && isAdvancedOpening(effects.opening)
      ? resolveSavedOpeningPoster(
          payload,
          effects.opening,
          { mode: imageResolveMode, folderId: previewFolderId },
          openingDesign
        )
      : undefined;

  return (
    <DriveImageResolveModeProvider
      folderId={previewFolderId}
      mode={imageResolveMode}
    >
      <Root
        className={rootClassName}
        data-invitation-document={mode === 'guest' ? '' : undefined}
      >
        <div id="preview-container" className={containerClassName}>
          <InvitationBackgroundTexture
            color={bulkData.backgroundColor}
            texture={bulkData.backgroundTexture}
          />
          <div className="sticky top-0 z-50 h-0">
            <GuestBgm
              bgm={payload.bgm}
              mode={mode}
              previewFolderId={previewFolderId}
              localAudioSrc={localAudioSrc}
              readingToggle={
                <ReadingModeToggle
                  large={largeText}
                  onToggle={toggleReadingMode}
                />
              }
            />
          </div>
          {payload.activePrivacyFields?.includes('poster') ? (
            <GuestPrivacyNotice kind="poster" />
          ) : (
            <div ref={posterRef} className="relative">
              <ReadableInvitationPoster
                large={largeText}
                source={readingPhoto}
                details={readingPoster}
              >
                <GuestMainPoster
                  onReady={onMainPosterReady}
                  thumbnailFileId={payload.mainPoster.thumbnailFileId ?? ''}
                  title={invitationTitle}
                  fitToViewport={fitPosterToViewport}
                />
              </ReadableInvitationPoster>
              <AmbientParticles effects={effects} placement="poster" />
            </div>
          )}
          <div className="mx-auto w-full">
            <GuestSurfaceProvider>
              <GuestRenderer
                blocks={payload.blocks}
                bulkData={bulkData}
                readingBodyRef={bodyRef}
                renderHints={payload.renderHints}
                checklistStorageScope={checklistStorageScope}
                {...(payload.activePrivacyFields && {
                  activePrivacyFields: payload.activePrivacyFields,
                })}
                {...(openingPoster && { openingPoster })}
                {...(largeText && { largeText })}
                {...(showScreenEffects === false && {
                  showVisualEffects: false,
                })}
                isGuestPage
              />
            </GuestSurfaceProvider>
          </div>
          <GuestInvitationFooter
            darkBackground={isDarkInvitationBackground(
              bulkData.backgroundColor
            )}
          />
        </div>
      </Root>
    </DriveImageResolveModeProvider>
  );
}

function GuestInvitationFooter({
  darkBackground,
}: {
  darkBackground: boolean;
}) {
  return (
    <footer
      className="flex h-[76px] w-full select-none items-center justify-center"
      aria-label="Special moments with INVIA"
    >
      <a
        href="https://invia.co.kr"
        className={cn(
          'flex items-end gap-[5px]',
          darkBackground && 'text-white'
        )}
        aria-label="INVIA 홈페이지로 이동"
      >
        <span
          className={cn(
            "font-['NanumSquare'] text-[11px] font-bold leading-[11px]",
            !darkBackground && 'text-[#4E4E4E]'
          )}
        >
          Special moments with
        </span>
        <InviaLogo
          className={cn(
            'h-[12px] w-auto shrink-0',
            darkBackground && '[&_path]:fill-current'
          )}
          focusable="false"
          aria-hidden="true"
        />
      </a>
    </footer>
  );
}

export default GuestInvitationView;
