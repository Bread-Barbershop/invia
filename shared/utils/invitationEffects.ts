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
import {
  boundedMotionNumber,
  MOTION_EASINGS,
  resolveMotionEasing,
} from './motionSettings';

export const AMBIENT_EFFECT_OPTIONS = [
  { value: 'none', label: '없음' },
  { value: 'petals', label: '벚꽃 날림' },
  { value: 'snow', label: '눈 내림' },
  { value: 'confetti', label: '종이 컨페티' },
  { value: 'bokeh', label: '빛망울' },
] as const;

export type AmbientEffect = (typeof AMBIENT_EFFECT_OPTIONS)[number]['value'];
export type AmbientScope = 'poster' | 'screen';

export type InvitationEffectsSettings = {
  opening?: InvitationOpening;
  openingColor?: string;
  openingMessage?: string;
  openingSpeed?: number;
  openingStampCrop?: OpeningPosterCrop;
  confetti?: boolean;
  ambientEffect?: AmbientEffect | 'blocks';
  ambientScope?: AmbientScope;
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
  effect?: unknown;
  effectSpeed?: unknown;
  motionEasing?: unknown;
  showEnvelopeIntro?: unknown;
};

export function normalizeInvitationEffects(
  value: unknown
): InvitationEffectsSettings | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const {
    opening,
    openingColor,
    openingMessage,
    openingSpeed,
    openingStampCrop,
    confetti,
    ambientEffect,
    ambientScope,
  } = value as Record<string, unknown>;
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
  const validConfetti = typeof confetti === 'boolean';
  const preset = AMBIENT_EFFECT_OPTIONS.find(
    item => item.value === ambientEffect
  );
  const validScope = ambientScope === 'poster' || ambientScope === 'screen';
  const selection = ambientEffect === 'blocks' ? 'blocks' : preset?.value;
  if (!validOpening && !validConfetti && !selection && !validScope)
    return undefined;
  return {
    ...(validOpening && { opening }),
    ...(advanced &&
      typeof openingColor === 'string' &&
      /^#[0-9a-f]{6}$/i.test(openingColor) && {
        openingColor: openingColor.toLowerCase(),
      }),
    ...(message && { openingMessage: message }),
    ...(stampCrop && { openingStampCrop: stampCrop }),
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
  };
}

export function resolveBlockAmbientEffect(
  settings: InvitationEffectsSettings | undefined,
  effect: string
) {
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
  const legacyBlocks = blocks.flatMap(({ component, props }) =>
    component === 'visualEffects' && props && typeof props === 'object'
      ? [props as LegacyEffects]
      : []
  );
  const legacyOpening = legacyBlocks.find(
    block => block.showEnvelopeIntro === true
  );
  const savedOpening = normalizeInvitationEffects(settings);
  const opening =
    savedOpening?.opening ?? (legacyOpening ? 'envelope' : 'direct');
  const preset = settings?.ambientEffect;
  const useBlocks = preset === undefined || preset === 'blocks';
  const ambient = AMBIENT_EFFECT_OPTIONS.flatMap(({ value: effect }) => {
    if (effect === 'none') return [];
    const source = legacyBlocks.find(block => block.effect === effect);
    const enabled = useBlocks
      ? source && resolveBlockAmbientEffect(settings, effect) === effect
      : preset === effect;
    return enabled
      ? [{ effect, ...resolveEffectMotion(source ?? legacyBlocks[0]) }]
      : [];
  });
  const ambientScope: AmbientScope =
    settings?.ambientScope ??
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
        }
      : undefined,
    ambientScope,
    ambient,
  };
}

export type ResolvedInvitationEffects = ReturnType<
  typeof resolveInvitationEffects
>;
