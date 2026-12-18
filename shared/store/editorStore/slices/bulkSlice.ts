import { StateCreator } from 'zustand';

import {
  DEFAULT_SCROLL_ANIMATION,
  resolveScrollAnimation,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import {
  DEFAULT_BACKGROUND_TEXTURE,
  resolveBackgroundTexture,
} from '@/shared/data/backgroundTextures';
import { DEFAULT_INVITATION_SETTINGS } from '@/shared/data/defaultInvitationSettings';
import {
  BODY_BULK_DATA,
  DEFAULT_BACKGROUND_COLOR,
  TITLE_BULK_DATA,
} from '@/shared/data/sample/bulkData';
import { resolveFontFamily } from '@/shared/fonts/fontRegistry';
import { BulkData, BulkSlice, EditorState } from '@/shared/types/block';
import { restoreInheritedLegacyBodyColor } from '@/shared/utils/applyBulkBodyStyle';
import { resolveInvitationTextColors } from '@/shared/utils/invitationBackgroundColor';

export const createBulkSlice: StateCreator<EditorState, [], [], BulkSlice> = (
  set,
  _
) => ({
  stylePresetId: undefined,
  setStylePresetId: stylePresetId => set({ stylePresetId }),
  sectionStyle: undefined,
  setSectionStyle: sectionStyle => set({ sectionStyle }),
  backgroundColor: DEFAULT_BACKGROUND_COLOR,
  backgroundTexture: DEFAULT_BACKGROUND_TEXTURE,
  setBackgroundTexture: settings =>
    set(state => {
      const backgroundTexture = resolveBackgroundTexture(settings);
      return state.backgroundTexture.material === backgroundTexture.material &&
        state.backgroundTexture.strength === backgroundTexture.strength
        ? state
        : { backgroundTexture };
    }),
  titleData: TITLE_BULK_DATA,
  bodyData: BODY_BULK_DATA,
  ...DEFAULT_INVITATION_SETTINGS,
  scrollAnimation: DEFAULT_SCROLL_ANIMATION,
  invitationEffectsReplay: 0,
  hasUnreplayedChanges: false,
  replayInvitationEffects: () =>
    set(state => ({
      invitationEffectsReplay: state.invitationEffectsReplay + 1,
      hasUnreplayedChanges: false,
    })),
  setInvitationEffects: invitationEffects =>
    set({
      invitationEffects,
      invitationEffectsReplay: 0,
      hasUnreplayedChanges: false,
    }),
  updateInvitationEffects: settings =>
    set(state => ({
      invitationEffects: { ...state.invitationEffects, ...settings },
      invitationEffectsReplay: 0,
      hasUnreplayedChanges: true,
    })),
  setBackgroundColor: (color: string) => set({ backgroundColor: color }),
  selectBackgroundColor: backgroundColor =>
    set(({ titleData, bodyData, block }) => {
      const textColors = resolveInvitationTextColors(
        backgroundColor,
        titleData,
        bodyData
      );
      const usesNewLightInk =
        bodyData.color.trim() === BODY_BULK_DATA.color &&
        textColors.bodyData.colorMode === 'automatic' &&
        textColors.bodyData.color !== BODY_BULK_DATA.color;

      return {
        backgroundColor,
        ...textColors,
        ...(usesNewLightInk && {
          block: restoreInheritedLegacyBodyColor(block, {
            color: BODY_BULK_DATA.color,
            fontFamily: resolveFontFamily(bodyData.font),
            fontSize: bodyData.fontSize,
            fontWeight: bodyData.fontWeight,
          }),
        }),
      };
    }),
  setTitleData: (data: BulkData) => set({ titleData: data }),
  setBodyData: (data: BulkData) => set({ bodyData: data }),
  setIsZoom: (isZoom: boolean) => set({ isZoom }),
  setAllowLargeText: allowLargeText => set({ allowLargeText }),
  setInvitationPrivacy: invitationPrivacy => set({ invitationPrivacy }),
  setScrollAnimation: settings =>
    set({ scrollAnimation: resolveScrollAnimation(settings) }),
  updateScrollAnimation: settings =>
    set(state => ({
      scrollAnimation: resolveScrollAnimation({
        ...state.scrollAnimation,
        ...settings,
      }),
      hasUnreplayedChanges: true,
    })),
});
