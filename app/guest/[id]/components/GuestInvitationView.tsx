'use client';

import { useEffect, useMemo, useRef } from 'react';

import { InvitationBackgroundTexture } from '@/components/molecules/invitation-background-texture/InvitationBackgroundTexture';
import { AmbientParticles } from '@/components/organisms/visualEffects/ParticleLayer';
import { GuestSurfaceProvider } from '@/components/organisms/wrapper/GuestSurfaceContext';
import { hideCustomShareText } from '@/features/invitation/privacy/settings';
import { ReadingModeToggle } from '@/features/invitation/reading/InvitationReadingMode';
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
const ZOOM_GESTURE_EVENTS = ['gesturestart', 'gesturechange', 'gestureend'];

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
}: GuestInvitationViewProps) {
  const allowLargeText = payload.bulkData.allowLargeText !== false;
  // 공유 화면은 서버가 해시한 초대장 범위로 큰 글씨 선택을 기억한다.
  // 범위가 없는 대시보드·초안 미리보기는 기억하지 않는다.
  const { largeText, toggleReadingMode, bodyRef } = useReadingMode(
    allowLargeText,
    checklistStorageScope
  );
  const rootRef = useRef<HTMLElement>(null);
  const preventZoom = payload.bulkData.isZoom;
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !preventZoom) return;

    const target = mode === 'guest' ? root.ownerDocument : root;
    const preventGesture = (event: Event) => event.preventDefault();
    ZOOM_GESTURE_EVENTS.forEach(type => {
      target.addEventListener(type, preventGesture, { passive: false });
    });
    return () => {
      ZOOM_GESTURE_EVENTS.forEach(type => {
        target.removeEventListener(type, preventGesture);
      });
    };
  }, [mode, preventZoom]);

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
        ref={(node: HTMLElement | null) => {
          rootRef.current = node;
        }}
        className={cn(
          rootClassName,
          preventZoom && '[touch-action:pan-x_pan-y]'
        )}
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
                allowLargeText && (
                  <ReadingModeToggle
                    large={largeText}
                    onToggle={toggleReadingMode}
                  />
                )
              }
            />
          </div>
          {payload.activePrivacyFields?.includes('poster') ? (
            <GuestPrivacyNotice kind="poster" />
          ) : (
            <div className="relative">
              <GuestMainPoster
                onReady={onMainPosterReady}
                thumbnailFileId={payload.mainPoster.thumbnailFileId ?? ''}
                title={invitationTitle}
                fitToViewport={fitPosterToViewport}
              />
              <AmbientParticles effects={effects} placement="poster" />
            </div>
          )}
          <div className="mx-auto w-full">
            <GuestSurfaceProvider>
              <GuestRenderer
                blocks={payload.blocks}
                {...(mode === 'dashboard-preview' && {
                  markPreviewSections: true,
                })}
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
