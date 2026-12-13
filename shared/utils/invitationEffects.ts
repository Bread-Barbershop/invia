import {
  AMBIENT_EFFECT_OPTIONS,
  isAmbientEffect,
  normalizeAmbientMotion,
  normalizeAmbientPhase,
  type AmbientEffect,
  type AmbientMotion,
  type AmbientPhase,
} from './invitationAmbient';
import {
  normalizeInvitationMotionPreset,
  type InvitationMotionPresetId,
} from './invitationMotionPresets';
import {
  DEFAULT_OPENING_SPEED,
  INVITATION_OPENINGS,
  isInvitationOpening,
  isAdvancedOpening,
  normalizeOpeningPosterCrop,
  OPENING_MESSAGE_MAX_LENGTH,
  OPENING_SPEED_MAX,
  OPENING_SPEED_MIN,
  type InvitationOpening,
  type OpeningPosterCrop,
} from './invitationOpenings';
import { isJsonRecord } from './json';
import {
  boundedMotionNumber,
  MOTION_EASINGS,
  resolveMotionEasing,
  type MotionEasing,
} from './motionSettings';
import {
  normalizeOpeningCustomization,
  type OpeningCustomization,
} from './openingCustomization';

export { AMBIENT_EFFECT_OPTIONS } from './invitationAmbient';
export type { AmbientEffect } from './invitationAmbient';
export type AmbientScope = 'poster' | 'screen';

export type InvitationEffectsSettings = {
  motionPreset?: InvitationMotionPresetId;
  opening?: InvitationOpening;
  openingColor?: string;
  openingMessage?: string;
  openingSpeed?: number;
  openingStampCrop?: OpeningPosterCrop;
  openingCustomization?: OpeningCustomization;
  confetti?: boolean;
  ambientEffect?: AmbientEffect | 'blocks';
  ambientScope?: AmbientScope;
  ambientPhase?: AmbientPhase;
  ambientMotion?: AmbientMotion;
  ambientEnabled?: boolean;
  legacyEffects?: readonly LegacyEffects[];
};

type EffectMotion = {
  speed: number;
  easing: string;
};

type EffectsBlock = {
  component: string;
  props: unknown;
};

type LegacyEffects = {
  effect: AmbientEffect;
  effectSpeed: number;
  motionEasing: MotionEasing;
  showEnvelopeIntro: boolean;
};

export function isLegacyVisualEffectsBlock(
  value: unknown
): value is Record<string, unknown> & { component: 'visualEffects' } {
  return isJsonRecord(value) && value.component === 'visualEffects';
}

function normalizeLegacyEffects(value: unknown): LegacyEffects[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): LegacyEffects[] => {
    if (!isJsonRecord(item)) return [];
    return [
      {
        effect: isAmbientEffect(item.effect) ? item.effect : 'none',
        effectSpeed: boundedMotionNumber(item.effectSpeed, 0.5, 2, 1),
        motionEasing: resolveMotionEasing(item.motionEasing),
        showEnvelopeIntro: item.showEnvelopeIntro === true,
      },
    ];
  });
}

export function normalizeInvitationEffects(
  value: unknown,
  blocks: readonly unknown[] = []
): InvitationEffectsSettings | undefined {
  const {
    opening,
    openingColor,
    openingMessage,
    openingSpeed,
    openingStampCrop,
    openingCustomization,
    confetti,
    ambientEffect,
    ambientScope,
    ambientPhase,
    ambientMotion,
    ambientEnabled,
    motionPreset,
    legacyEffects: savedLegacyEffects,
  } = isJsonRecord(value) ? value : {};
  const legacyEffects = normalizeLegacyEffects(
    Array.isArray(savedLegacyEffects)
      ? savedLegacyEffects
      : blocks.filter(isLegacyVisualEffectsBlock).map(block => block.props)
  );
  const validOpening = isInvitationOpening(opening);
  const advanced = isAdvancedOpening(opening);
  const message =
    advanced && typeof openingMessage === 'string'
      ? openingMessage.trim().slice(0, OPENING_MESSAGE_MAX_LENGTH)
      : '';
  const stampCrop =
    opening === 'birthdayPost'
      ? normalizeOpeningPosterCrop(openingStampCrop)
      : undefined;
  const customization = advanced
    ? normalizeOpeningCustomization(openingCustomization, opening)
    : undefined;
  const validConfetti = typeof confetti === 'boolean';
  const validScope = ambientScope === 'poster' || ambientScope === 'screen';
  const selection =
    ambientEffect === 'blocks' || isAmbientEffect(ambientEffect)
      ? ambientEffect
      : undefined;
  const phase = normalizeAmbientPhase(ambientPhase);
  const motion = normalizeAmbientMotion(ambientMotion);
  const validEnabled = typeof ambientEnabled === 'boolean';
  const signature = normalizeInvitationMotionPreset(motionPreset);
  if (
    !validOpening &&
    !validConfetti &&
    !selection &&
    !validScope &&
    !phase &&
    !motion &&
    !validEnabled &&
    legacyEffects.length === 0
  )
    return undefined;
  return {
    ...(signature && { motionPreset: signature }),
    ...(validOpening && { opening }),
    ...(advanced &&
      typeof openingColor === 'string' &&
      /^#[0-9a-f]{6}$/i.test(openingColor) && {
        openingColor: openingColor.toLowerCase(),
      }),
    ...(message && { openingMessage: message }),
    ...(stampCrop && { openingStampCrop: stampCrop }),
    ...(customization && { openingCustomization: customization }),
    ...(advanced &&
      typeof openingSpeed === 'number' &&
      Number.isFinite(openingSpeed) && {
        openingSpeed: boundedMotionNumber(
          openingSpeed,
          OPENING_SPEED_MIN,
          OPENING_SPEED_MAX,
          DEFAULT_OPENING_SPEED
        ),
      }),
    ...(validConfetti && { confetti }),
    ...(selection && { ambientEffect: selection }),
    ...(validScope && { ambientScope }),
    ...(phase && { ambientPhase: phase }),
    ...(motion && { ambientMotion: motion }),
    ...(validEnabled && { ambientEnabled }),
    ...(legacyEffects.length > 0 && { legacyEffects }),
  };
}

function resolveBlockAmbientEffect(
  settings: InvitationEffectsSettings | undefined,
  effect: string
) {
  if (settings?.ambientEnabled === false) return 'none';
  if (settings?.ambientEffect === 'blocks') return effect;
  if (settings?.ambientEffect !== undefined) return settings.ambientEffect;
  // A saved celebration switch overrides a legacy confetti block.
  return effect === 'confetti' && settings?.confetti !== undefined
    ? 'none'
    : effect;
}

function resolveEffectMotion(props?: LegacyEffects): EffectMotion {
  return {
    speed: boundedMotionNumber(props?.effectSpeed, 0.5, 2, 1),
    easing: MOTION_EASINGS[resolveMotionEasing(props?.motionEasing)],
  };
}

export function resolveInvitationEffects(
  settings: InvitationEffectsSettings | undefined,
  blocks: readonly EffectsBlock[]
) {
  const savedOpening = normalizeInvitationEffects(settings, blocks);
  const legacyBlocks = savedOpening?.legacyEffects ?? [];
  const legacyOpening = legacyBlocks.find(block => block.showEnvelopeIntro);
  const opening =
    savedOpening?.openingCustomization?.enabled === false
      ? 'direct'
      : (savedOpening?.opening ?? (legacyOpening ? 'envelope' : 'direct'));
  const preset = savedOpening?.ambientEffect;
  const useBlocks = preset === undefined || preset === 'blocks';
  const ambient = AMBIENT_EFFECT_OPTIONS.flatMap(({ value: effect }) => {
    if (effect === 'none' || savedOpening?.ambientEnabled === false) return [];
    const source = legacyBlocks.find(block => block.effect === effect);
    const enabled = useBlocks
      ? source && resolveBlockAmbientEffect(savedOpening, effect) === effect
      : preset === effect;
    return enabled
      ? [
          {
            effect,
            ...resolveEffectMotion(source ?? legacyBlocks[0]),
            ...(savedOpening?.ambientMotion && {
              tuning: savedOpening.ambientMotion,
            }),
          },
        ]
      : [];
  });
  const ambientScope: AmbientScope =
    savedOpening?.ambientScope ??
    (useBlocks && ambient.length ? 'screen' : 'poster');
  return {
    opening,
    openingMotion: resolveEffectMotion(legacyOpening ?? legacyBlocks[0]),
    openingStampCrop: savedOpening?.openingStampCrop,
    advancedOpening: isAdvancedOpening(opening)
      ? {
          color:
            savedOpening?.openingColor ??
            INVITATION_OPENINGS[opening].colors[0].value,
          message: savedOpening?.openingMessage,
          speed: savedOpening?.openingSpeed ?? DEFAULT_OPENING_SPEED,
          customization: savedOpening?.openingCustomization,
        }
      : undefined,
    ambientScope,
    ambientPhase: savedOpening?.ambientPhase ?? 'body',
    ambient,
  };
}

export type ResolvedInvitationEffects = ReturnType<
  typeof resolveInvitationEffects
>;
