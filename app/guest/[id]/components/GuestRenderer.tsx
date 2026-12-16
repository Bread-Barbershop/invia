'use client';

import { usePathname } from 'next/navigation';
import React, { useMemo, type Ref } from 'react';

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
  resolveVenueMapSearch,
  type VenueMapSearch,
} from '@/components/organisms/transportation/navigationUrl';
import {
  InvitationVisualEffects,
  type InvitationOpeningPoster,
} from '@/components/organisms/visualEffects/VisualEffectsPreview';
import { InvitationReadingBody } from '@/features/invitation/reading/InvitationReadingMode';
import { isBlockEnabled } from '@/shared/data/registry/blockAvailability';
import { blockRegistry } from '@/shared/data/registry/registry';
import { getFontFaces } from '@/shared/fonts/fontRegistry';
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
  // 장소 블록 지도·내비가 뜨지 않으면 교통 블록에서 예식장 주소 검색을 함께 제공합니다.
  // 비공개(privacyPlaceholder) 장소 블록의 주소는 넘기지 않습니다.
  const venueMapSearch: VenueMapSearch | null = resolveVenueMapSearch(
    blocks.find(
      block => block.component === 'place' && !block.privacyPlaceholder
    )?.props
  );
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

  return (
    <InvitationReadingBody
      titleData={titleData}
      bodyData={bodyData}
      largeText={largeText}
      ref={readingBodyRef}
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
        if (!isBlockEnabled(block.component)) return null;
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
          venueMapSearch?: VenueMapSearch | null;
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
              {...(block.component === 'transportation' && venueMapSearch
                ? { venueMapSearch }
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
    </InvitationReadingBody>
  );
}

export default GuestRenderer;
