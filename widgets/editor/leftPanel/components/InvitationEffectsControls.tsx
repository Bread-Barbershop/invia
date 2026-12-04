'use client';

import { ChevronDown, RotateCcw } from 'lucide-react';
import { useShallow } from 'zustand/shallow';

import {
  navigationBarClassName,
  navigationBarHeadingClassName,
} from '@/components/molecules/navigation-bar/NavigationBar.style';
import { FormSelector } from '@/components/molecules/selector/FormSelector';
import { AmbientScopeSelect } from '@/components/organisms/visualEffects/AmbientScopeSelect';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import {
  AMBIENT_EFFECT_OPTIONS,
  resolveInvitationEffects,
} from '@/shared/utils/invitationEffects';
import {
  INVITATION_OPENING_OPTIONS,
  INVITATION_OPENINGS,
  isAdvancedOpening,
  OPENING_MESSAGE_MAX_LENGTH,
  OPENING_SPEED_MAX,
  OPENING_SPEED_MIN,
} from '@/shared/utils/invitationOpenings';

import { ScrollAnimationControls } from './ScrollAnimationControls';

const LEGACY_AMBIENT_OPTIONS = [
  { value: 'blocks', label: '기존 효과 조합', disabled: true },
  ...AMBIENT_EFFECT_OPTIONS,
] as const;

export function InvitationEffectsControls() {
  const { blocks, settings, updateInvitationEffects, replayInvitationEffects } =
    useEditorStore(
      useShallow(state => ({
        blocks: state.block,
        settings: state.invitationEffects,
        updateInvitationEffects: state.updateInvitationEffects,
        replayInvitationEffects: state.replayInvitationEffects,
      }))
    );
  const { opening, advancedOpening, ambient, ambientScope } =
    resolveInvitationEffects(settings, blocks);
  const ambientValue =
    ambient.length > 1 ? 'blocks' : (ambient[0]?.effect ?? 'none');

  return (
    <details open className="group w-full border-b border-border-divider">
      <summary
        className={cn(
          navigationBarClassName,
          'cursor-pointer list-none [&::-webkit-details-marker]:hidden'
        )}
      >
        <span className={navigationBarHeadingClassName}>초대장 연출</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="absolute right-0 group-open:rotate-180"
        />
      </summary>
      <div className="flex flex-col gap-4 pb-4">
        <FormSelector
          label="오프닝"
          className="flex flex-col gap-1.5 text-xs font-medium text-text-secondary"
          options={INVITATION_OPENING_OPTIONS}
          value={opening}
          onChange={nextOpening => {
            if (nextOpening === opening) return;
            updateInvitationEffects({
              opening: nextOpening,
              ...(settings?.openingColor !== undefined && {
                openingColor: undefined,
              }),
            });
          }}
        />
        {isAdvancedOpening(opening) && advancedOpening && (
          <div className="flex flex-col gap-3">
            <fieldset className="min-w-0">
              <legend className="mb-1.5 text-xs font-medium text-text-secondary">
                {INVITATION_OPENINGS[opening].colorLabel}
              </legend>
              <div className="flex flex-wrap gap-2">
                {INVITATION_OPENINGS[opening].colors.map(({ label, value }) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={label}
                    aria-pressed={value === advancedOpening.color}
                    title={label}
                    className="size-8 rounded-full border border-black/15 aria-pressed:ring-1 aria-pressed:ring-neutral-900 aria-pressed:ring-offset-2"
                    style={{ backgroundColor: value }}
                    onClick={() =>
                      updateInvitationEffects({ openingColor: value })
                    }
                  />
                ))}
              </div>
            </fieldset>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-text-secondary">
              오프닝 문구
              <input
                type="text"
                maxLength={OPENING_MESSAGE_MAX_LENGTH}
                value={settings?.openingMessage ?? ''}
                onChange={event =>
                  updateInvitationEffects({
                    openingMessage: event.target.value,
                  })
                }
                className="h-9 min-w-0 rounded-lg border border-border-divider bg-white px-3 text-sm text-text-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-text-secondary">
              <span className="flex justify-between">
                오프닝 속도
                <span aria-hidden="true">{advancedOpening.speed}×</span>
              </span>
              <input
                type="range"
                min={OPENING_SPEED_MIN}
                max={OPENING_SPEED_MAX}
                step={0.05}
                value={advancedOpening.speed}
                aria-valuetext={`${advancedOpening.speed}배속`}
                onChange={event =>
                  updateInvitationEffects({
                    openingSpeed: Number(event.target.value),
                  })
                }
              />
            </label>
          </div>
        )}
        <FormSelector
          label="배경 효과"
          className="flex flex-col gap-1.5 text-xs font-medium text-text-secondary"
          options={
            ambientValue === 'blocks'
              ? LEGACY_AMBIENT_OPTIONS
              : AMBIENT_EFFECT_OPTIONS
          }
          value={ambientValue}
          onChange={ambientEffect =>
            updateInvitationEffects({ ambientEffect, ambientScope })
          }
        />
        {ambient.length > 0 && (
          <AmbientScopeSelect
            value={ambientScope}
            onChange={ambientScope => updateInvitationEffects({ ambientScope })}
          />
        )}
        <ScrollAnimationControls embedded />
        <button
          type="button"
          className="inline-flex min-h-8 w-fit items-center gap-1.5 self-end rounded-md px-1 text-xs text-text-secondary enabled:hover:text-text-primary disabled:opacity-40"
          onClick={replayInvitationEffects}
          disabled={opening === 'direct' && !ambient.length}
        >
          <RotateCcw size={14} aria-hidden="true" />
          처음부터 보기
        </button>
      </div>
    </details>
  );
}
