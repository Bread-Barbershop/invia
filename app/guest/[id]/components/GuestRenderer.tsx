'use client';

import { usePathname } from 'next/navigation';
import React, { useEffect, useMemo, type Ref } from 'react';

import {
  getBlockEntrance,
  resolveScrollAnimation,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import { ScrollFadeIn } from '@/components/molecules/scroll-fade-in/ScrollFadeIn';
import InvitationChapter, {
  getCollectionStyle,
  getBlockSectionStyle,
  getBlockTitleColor,
} from '@/components/organisms/invitation-chapter/InvitationChapter';
import {
  InvitationVisualEffects,
  type InvitationOpeningPoster,
} from '@/components/organisms/visualEffects/VisualEffectsPreview';
import readingStyles from '@/features/invitation/reading/InvitationReadingMode.module.css';
import { readingFontSize } from '@/features/invitation/reading/readingFontSize';
import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';
import { blockRegistry } from '@/shared/data/registry/registry';
import { getFontFaces } from '@/shared/fonts/fontRegistry';
import { InvitationStyleProvider } from '@/shared/hooks/InvitationStyleContext';
import { cn } from '@/shared/utils/cn';
import { usesDarkInvitationCards } from '@/shared/utils/invitationBackgroundColor';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';

import { resolveGuestFontFamiliesToPreload } from './guestFontPreload';
import { GuestPrivacyNotice } from './GuestPrivacyNotice';
import { hasGuestBlockContent } from './hasGuestBlockContent';

import type { NormalizedGuestPayload } from '../validation/parseGuestPayload';

type GuestRendererBlock = NormalizedGuestPayload['blocks'][number];
type GuestRendererBulkData = NormalizedGuestPayload['bulkData'];
type GuestRendererRenderHints = NormalizedGuestPayload['renderHints'];

const GUEST_PAGE_PROP_COMPONENTS = new Set<GuestRendererBlock['component']>([
  'checklist',
  'coupleIntroduction',
  'countdown',
  'calendar',
  'divider',
  'eventGuide',
  'faq',
  'guestbook',
  'afterParty',
  'dressCode',
  'gallery',
  'mealMenu',
  'myChild',
  'myFamily',
  'organizerInformation',
  'picture',
  'spacer',
  'speakerInformation',
  'sponsorshipInfomation',
  'timeline',
  'transportation',
  'video',
]);

function GuestRenderer({
  blocks,
  bulkData,
  renderHints,
  activePrivacyFields,
  checklistStorageScope,
  isGuestPage: isGuestPageOverride,
  showVisualEffects = true,
  openingPoster,
  largeText = false,
  readingBodyRef,
  renderBlock,
}: {
  blocks: NormalizedGuestPayload['blocks'];
  bulkData: GuestRendererBulkData;
  renderHints?: GuestRendererRenderHints;
  activePrivacyFields?: NormalizedGuestPayload['activePrivacyFields'];
  checklistStorageScope?: string;
  isGuestPage?: boolean;
  showVisualEffects?: boolean;
  openingPoster?: InvitationOpeningPoster;
  largeText?: boolean;
  readingBodyRef?: Ref<HTMLDivElement>;
  renderBlock?: (
    block: GuestRendererBlock,
    view: React.ReactNode
  ) => React.ReactNode;
}) {
  const { titleData, bodyData } = bulkData;
  const darkCards = usesDarkInvitationCards(
    bulkData.backgroundColor,
    titleData,
    bodyData
  );
  const scrollAnimation = resolveScrollAnimation(bulkData.scrollAnimation);
  const effects = showVisualEffects
    ? resolveInvitationEffects(bulkData.invitationEffects, blocks)
    : null;
  const pathname = usePathname();
  const isGuestPage =
    isGuestPageOverride ??
    (pathname.startsWith('/guest/') || pathname.startsWith('/i/'));
  // 글꼴을 선언하면 브라우저가 실제 본문에 쓰인 굵기와 스타일만 요청한다.
  const fontFaceStyles = useMemo(
    () =>
      resolveGuestFontFamiliesToPreload({
        blocks,
        bulkData,
        renderHints,
      })
        .flatMap(getFontFaces)
        .map(
          face =>
            `@font-face { font-family: "${face.family}"; src: ${face.url}; font-weight: ${face.weight}; font-style: ${face.style}; font-display: swap; }`
        )
        .join('\n'),
    [blocks, bulkData, renderHints]
  );

  useEffect(() => {
    if (bulkData.isZoom) {
      document.addEventListener(
        'gesturestart',
        e => {
          e.preventDefault();
        },
        { passive: false }
      );

      document.addEventListener(
        'gesturechange',
        e => {
          e.preventDefault();
        },
        { passive: false }
      );

      document.addEventListener(
        'gestureend',
        e => {
          e.preventDefault();
        },
        { passive: false }
      );
    }
  }, [bulkData.isZoom]);
  const readingTitle = largeText
    ? { ...titleData, fontSize: readingFontSize(titleData.fontSize, 26) }
    : titleData;
  const readingBody = largeText
    ? { ...bodyData, fontSize: readingFontSize(bodyData.fontSize, 20) }
    : bodyData;
  return (
    <InvitationStyleProvider
      titleData={readingTitle}
      bodyData={readingBody}
      largeText={largeText}
    >
      <div
        ref={readingBodyRef}
        className={cn('flex flex-col', largeText && readingStyles.largeBody)}
        data-invia-large-text={largeText || undefined}
        data-invitation-dark={darkCards || undefined}
      >
        {fontFaceStyles && <style>{fontFaceStyles}</style>}
        {effects && (
          <InvitationVisualEffects
            effects={effects}
            backgroundColor={bulkData.backgroundColor}
            openingVisitKey={checklistStorageScope}
            {...openingPoster}
          />
        )}
        {blocks.map(block => {
          if (
            block.component === 'visualEffects' ||
            !isBlockEnabled(block.component)
          )
            return null;
          if (isGuestPage && !hasGuestBlockContent(block)) return null;
          const registryItem =
            blockRegistry[block.component as keyof typeof blockRegistry];

          if (!registryItem || !registryItem.viewComponent) return null;

          const View = registryItem.viewComponent as React.ComponentType<{
            blockInfo: GuestRendererBlock;
            className?: string;
            isGuestPage?: boolean;
            hideActions?: boolean;
            checklistStorageScope?: string;
          }>;

          const hideActions =
            block.component === 'account'
              ? activePrivacyFields?.includes('account')
              : ['phone', 'place'].includes(block.component) &&
                activePrivacyFields?.includes('phone');
          const view = block.privacyPlaceholder ? (
            <GuestPrivacyNotice kind={block.privacyPlaceholder} />
          ) : (
            <>
              {block.privacyMediaHidden && <GuestPrivacyNotice kind="photo" />}
              <View
                blockInfo={block}
                className=""
                {...(hideActions ? { hideActions: true } : {})}
                {...(isGuestPage &&
                block.component === 'checklist' &&
                checklistStorageScope
                  ? { checklistStorageScope }
                  : {})}
                {...(isGuestPage &&
                GUEST_PAGE_PROP_COMPONENTS.has(block.component)
                  ? { isGuestPage: true }
                  : {})}
              />
            </>
          );
          return (
            <ScrollFadeIn
              key={block.id}
              className="w-full"
              {...scrollAnimation}
              animationType={
                getBlockEntrance(block.component, block.props) ??
                scrollAnimation.animationType
              }
            >
              {renderBlock ? (
                renderBlock(block, view)
              ) : (
                <InvitationChapter
                  component={block.component}
                  collectionStyle={getCollectionStyle(block.props)}
                  sectionStyle={getBlockSectionStyle(block.props)}
                  defaultStyle={bulkData.sectionStyle}
                  titleColor={getBlockTitleColor(block.props)}
                >
                  {view}
                </InvitationChapter>
              )}
            </ScrollFadeIn>
          );
        })}
      </div>
    </InvitationStyleProvider>
  );
}

export default GuestRenderer;
