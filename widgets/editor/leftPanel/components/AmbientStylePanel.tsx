'use client';

import { useLayoutEffect, useRef, type MouseEventHandler } from 'react';
import { useShallow } from 'zustand/shallow';

import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import { FormSelector } from '@/components/molecules/selector/FormSelector';
import { ambientGlyph } from '@/components/organisms/visualEffects/ambientGlyphs';
import { AmbientMotionControls } from '@/components/organisms/visualEffects/AmbientMotionControls';
import { ambientPreset } from '@/components/organisms/visualEffects/ambientPresets';
import { AmbientScopeSelect } from '@/components/organisms/visualEffects/AmbientScopeSelect';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import {
  AMBIENT_EFFECT_OPTIONS,
  type ActiveAmbientEffect,
  type AmbientEffect,
} from '@/shared/utils/invitationAmbient';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';

import { StyleThumbnailCard } from './StyleThumbnailCard';

const AMBIENT_GROUPS = [
  ...new Set(
    AMBIENT_EFFECT_OPTIONS.flatMap(option =>
      'group' in option ? [option.group] : []
    )
  ),
];
const AMBIENT_PHASES = [
  { value: 'body', label: '본문에서만' },
  { value: 'opening', label: '오프닝에서만' },
  { value: 'both', label: '오프닝과 본문 모두' },
] as const;
const THUMBNAIL_BACKGROUNDS: Partial<
  Record<(typeof AMBIENT_GROUPS)[number], string>
> = {
  '빛·몽환': '#424450',
  계절: '#e1e7e8',
};
const THUMBNAIL_PARTICLES = [
  { x: 19, y: 13, size: 14 },
  { x: 49, y: 46, size: 18 },
  { x: 76, y: 17, size: 12 },
  { x: 35, y: 71, size: 9 },
  { x: 62, y: 76, size: 7 },
];

type AmbientChoice = AmbientEffect | 'blocks';

function AmbientEffectCard({
  label,
  pressed,
  effects = [],
  background,
  onClick,
}: {
  label: string;
  pressed: boolean;
  effects?: readonly ActiveAmbientEffect[];
  background?: string;
  onClick: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <StyleThumbnailCard
      label={label}
      pressed={pressed}
      thumbnailStyle={{ backgroundColor: background ?? '#f3ede8' }}
      onClick={onClick}
    >
      {effects.length ? (
        THUMBNAIL_PARTICLES.map(({ x, y, size }, index) => {
          const { glyph, palette } = ambientPreset(
            effects[index % effects.length]
          );
          return (
            <span
              key={x}
              className="absolute bg-contain bg-no-repeat"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: size,
                height: size,
                transform: `rotate(${index * 23 - 20}deg)`,
                backgroundImage: ambientGlyph(
                  glyph,
                  palette[index % palette.length]
                ),
              }}
            />
          );
        })
      ) : (
        <span className="text-text-tertiary">—</span>
      )}
    </StyleThumbnailCard>
  );
}

export function AmbientStylePanel() {
  const galleryRef = useRef<HTMLDivElement>(null);
  const pickedCardRef = useRef<HTMLButtonElement>(null);
  const { blocks, settings, updateInvitationEffects } = useEditorStore(
    useShallow(state => ({
      blocks: state.block,
      settings: state.invitationEffects,
      updateInvitationEffects: state.updateInvitationEffects,
    }))
  );
  const disabled = settings?.ambientEnabled === false;
  const { ambient, ambientScope, ambientPhase } = resolveInvitationEffects(
    disabled ? { ...settings, ambientEnabled: undefined } : settings,
    blocks
  );
  const previous =
    settings?.ambientEffect === 'blocks' || ambient.length > 1
      ? 'blocks'
      : (settings?.ambientEffect ?? ambient[0]?.effect ?? 'none');
  const selected = disabled ? 'none' : previous;
  const blockEffects =
    previous === 'blocks'
      ? ambient
      : resolveInvitationEffects(
          { ...settings, ambientEffect: 'blocks', ambientEnabled: undefined },
          blocks
        ).ambient;

  useLayoutEffect(() => {
    const gallery = galleryRef.current;
    const card = pickedCardRef.current;
    pickedCardRef.current = null;
    if (!gallery || !card) return;

    const galleryBounds = gallery.getBoundingClientRect();
    const cardBounds = card.getBoundingClientRect();
    const focusOutlineSpace = 6;
    const topOverflow = cardBounds.top - galleryBounds.top - focusOutlineSpace;
    const bottomOverflow =
      cardBounds.bottom - galleryBounds.bottom + focusOutlineSpace;
    if (topOverflow < 0) gallery.scrollTop += topOverflow;
    else if (bottomOverflow > 0) gallery.scrollTop += bottomOverflow;
  }, [selected]);

  function choose(effect: AmbientChoice, card: HTMLButtonElement) {
    if (!disabled && effect === selected) return;
    if (effect !== selected) pickedCardRef.current = card;
    if (effect !== 'none' && effect === previous) {
      updateInvitationEffects({ ambientEnabled: undefined });
    } else {
      updateInvitationEffects({
        ambientEffect: effect,
        ambientEnabled: undefined,
        ambientMotion: undefined,
        ambientScope,
      });
    }
  }

  return (
    <div className="flex h-full min-w-0 flex-col">
      <NavigationBar className="shrink-0">배경 효과</NavigationBar>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
        <div
          ref={galleryRef}
          className="flex min-h-40 min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-1 [scrollbar-gutter:stable] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-primary"
          role="group"
          aria-label="배경 효과 카드"
          tabIndex={0}
        >
          <div className="grid grid-cols-4 gap-2">
            <AmbientEffectCard
              label="없음"
              pressed={selected === 'none'}
              onClick={event => choose('none', event.currentTarget)}
            />
            {(previous === 'blocks' || blockEffects.length > 1) && (
              <AmbientEffectCard
                label="기존 효과 조합"
                pressed={selected === 'blocks'}
                effects={blockEffects.map(({ effect }) => effect)}
                onClick={event => choose('blocks', event.currentTarget)}
              />
            )}
          </div>
          {AMBIENT_GROUPS.map(group => (
            <section key={group} aria-label={group}>
              <h4 className="mb-1.5 text-xs font-semibold text-text-primary">
                {group}
              </h4>
              <div className="grid grid-cols-4 gap-2">
                {AMBIENT_EFFECT_OPTIONS.map(option =>
                  'group' in option && option.group === group ? (
                    <AmbientEffectCard
                      key={option.value}
                      label={option.label}
                      pressed={selected === option.value}
                      effects={[option.value]}
                      background={THUMBNAIL_BACKGROUNDS[group]}
                      onClick={event =>
                        choose(option.value, event.currentTarget)
                      }
                    />
                  ) : null
                )}
              </div>
            </section>
          ))}
        </div>
        {selected !== 'none' && (
          <div className="flex min-w-0 shrink-0 flex-col gap-3 border-t border-border-divider pt-3">
            <div className="grid grid-cols-2 gap-2">
              <AmbientScopeSelect
                value={ambientScope}
                onChange={ambientScope =>
                  updateInvitationEffects({ ambientScope })
                }
              />
              <FormSelector
                label="표시 시점"
                className="flex w-full min-w-0 flex-col gap-1.5 text-xs font-medium text-text-secondary"
                options={AMBIENT_PHASES}
                value={ambientPhase}
                onChange={ambientPhase =>
                  updateInvitationEffects({ ambientPhase })
                }
              />
            </div>
            {selected !== 'blocks' && (
              <AmbientMotionControls
                key={selected}
                effect={selected}
                settings={settings}
                onChange={updateInvitationEffects}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
