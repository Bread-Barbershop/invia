'use client';

import { ChevronDown, Crop, Play, RotateCcw } from 'lucide-react';
import { useId, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { CollapsiblePanel } from '@/components/atoms/collapsible-panel/CollapsiblePanel';
import {
  navigationBarClassName,
  navigationBarHeadingClassName,
} from '@/components/molecules/navigation-bar/NavigationBar.style';
import { FormSelector } from '@/components/molecules/selector/FormSelector';
import { AmbientMotionControls } from '@/components/organisms/visualEffects/AmbientMotionControls';
import { AmbientScopeSelect } from '@/components/organisms/visualEffects/AmbientScopeSelect';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import {
  AMBIENT_EFFECT_OPTIONS,
  resolveInvitationEffects,
} from '@/shared/utils/invitationEffects';
import {
  applyInvitationMotionPreset,
  INVITATION_MOTION_PRESETS,
} from '@/shared/utils/invitationMotionPresets';
import { openingPosterPhotoCrop } from '@/shared/utils/invitationOpeningPoster';
import {
  DEFAULT_OPENING_SPEED,
  INVITATION_OPENING_OPTIONS,
  INVITATION_OPENINGS,
  isAdvancedOpening,
  normalizeOpeningEventType,
  OPENING_MESSAGE_MAX_LENGTH,
  OPENING_GROUPS,
  OPENING_SPEED_MAX,
  OPENING_SPEED_MIN,
  type InvitationOpening,
  type OpeningPosterCrop,
} from '@/shared/utils/invitationOpenings';
import { useOptionalFabricActionsContext } from '@/widgets/mainPoster/context/FabricContext';

import {
  OpeningCustomizationControls,
  OpeningPhraseSelect,
} from './OpeningCustomizationControls';
import { OpeningScenePicker } from './OpeningScenePicker';
import { OpeningStampCropDialog } from './OpeningStampCropDialog';
import { ScrollAnimationControls } from './ScrollAnimationControls';

const LEGACY_AMBIENT_OPTIONS = [
  { value: 'blocks', label: '기존 효과 조합', disabled: true },
  ...AMBIENT_EFFECT_OPTIONS,
] as const;

const SIGNATURE_OPTIONS = [
  { value: '', label: '직접 설정' },
  ...INVITATION_MOTION_PRESETS.map(({ id, label }) => ({ value: id, label })),
];

export function InvitationEffectsControls() {
  const fabric = useOptionalFabricActionsContext();
  const panelId = useId();
  const [expanded, setExpanded] = useState(true);
  const [openingGroup, setOpeningGroup] = useState('all');
  const [stampEditor, setStampEditor] = useState<{
    src?: string;
    photoArea?: OpeningPosterCrop;
  } | null>(null);
  const { blocks, settings, updateInvitationEffects, replayInvitationEffects } =
    useEditorStore(
      useShallow(state => ({
        blocks: state.block,
        settings: state.invitationEffects,
        updateInvitationEffects: state.updateInvitationEffects,
        replayInvitationEffects: state.replayInvitationEffects,
      }))
    );
  const {
    opening: activeOpening,
    advancedOpening,
    ambient,
    ambientScope,
    ambientPhase,
  } = resolveInvitationEffects(settings, blocks);
  const opening = settings?.opening ?? activeOpening;
  const selectedOpening = INVITATION_OPENINGS[opening];
  const group = OPENING_GROUPS.find(item => item.id === openingGroup);
  const openingChoices = group
    ? INVITATION_OPENING_OPTIONS.filter(
        option =>
          option.value === opening ||
          (isAdvancedOpening(option.value) &&
            group.openings.includes(option.value))
      )
    : INVITATION_OPENING_OPTIONS;
  const speed =
    advancedOpening?.speed ?? settings?.openingSpeed ?? DEFAULT_OPENING_SPEED;
  const ambientValue =
    settings?.ambientEffect === 'blocks' || ambient.length > 1
      ? 'blocks'
      : (settings?.ambientEffect ?? ambient[0]?.effect ?? 'none');

  function editStamp() {
    const src = fabric?.exportCanvasPreview()?.dataUrl;
    const objects = src ? fabric?.exportIntersectedJSON()?.objects : undefined;
    setStampEditor({
      src,
      photoArea: objects && openingPosterPhotoCrop(objects),
    });
  }

  function chooseOpening(nextOpening: InvitationOpening, replay = false) {
    const changed = nextOpening !== opening;
    const customization = settings?.openingCustomization;
    if (changed || (replay && customization?.enabled === false)) {
      updateInvitationEffects({
        opening: nextOpening,
        ...(customization?.enabled === false && {
          openingCustomization: { ...customization, enabled: true },
        }),
        ...(changed &&
          settings?.openingColor !== undefined && { openingColor: undefined }),
      });
    }
    if (replay) replayInvitationEffects();
  }

  return (
    <div className="w-full border-b border-border-divider">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded(open => !open)}
        className={cn(
          navigationBarClassName,
          'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2'
        )}
      >
        <span className={navigationBarHeadingClassName}>초대장 연출</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn(
            'absolute right-0 transition-transform duration-(--duration-accordion) ease-(--ease-accordion) motion-reduce:transition-none',
            expanded && 'rotate-180'
          )}
        />
      </button>
      <CollapsiblePanel id={panelId} open={expanded}>
        <div className="flex flex-col gap-4 pb-4">
          <FormSelector
            label="시그니처 조합"
            className="flex flex-col gap-1.5 text-xs font-medium text-text-secondary"
            options={SIGNATURE_OPTIONS}
            value={settings?.motionPreset ?? ''}
            onChange={value => {
              if (!value) {
                updateInvitationEffects({ motionPreset: undefined });
                return;
              }
              const eventType = blocks
                .map(block => normalizeOpeningEventType(block.type))
                .find(Boolean);
              const preset = applyInvitationMotionPreset(
                value,
                settings,
                eventType
              );
              if (preset) updateInvitationEffects(preset);
            }}
          />
          <FormSelector
            label="오프닝 카테고리"
            className="flex flex-col gap-1.5 text-xs font-medium text-text-secondary"
            options={[
              { value: 'all', label: '전체' },
              ...OPENING_GROUPS.map(item => ({
                value: item.id,
                label: item.label,
              })),
            ]}
            value={openingGroup}
            onChange={setOpeningGroup}
          />
          <FormSelector
            label="오프닝"
            className="flex flex-col gap-1.5 text-xs font-medium text-text-secondary"
            options={openingChoices}
            value={opening}
            onChange={chooseOpening}
          />
          <OpeningScenePicker
            selected={opening}
            openings={group?.openings}
            onChoose={nextOpening => chooseOpening(nextOpening, true)}
          />
          {isAdvancedOpening(opening) && (
            <div className="flex flex-col gap-3">
              <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-border-divider bg-bg-sub p-2.5">
                <button
                  type="button"
                  aria-label={`${selectedOpening.label} 재생`}
                  className="grid size-10 shrink-0 place-items-center rounded-md bg-white text-text-primary disabled:opacity-40"
                  disabled={activeOpening === 'direct'}
                  onClick={replayInvitationEffects}
                >
                  <Play size={15} aria-hidden />
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-text-primary">
                    {selectedOpening.label}
                  </p>
                  {'description' in selectedOpening && (
                    <p className="mt-1 text-[11px] leading-relaxed text-text-secondary">
                      {selectedOpening.description}
                    </p>
                  )}
                </div>
              </div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                <input
                  type="checkbox"
                  className="accent-text-primary"
                  checked={settings?.openingCustomization?.enabled !== false}
                  onChange={event =>
                    updateInvitationEffects({
                      openingCustomization: {
                        ...settings?.openingCustomization,
                        enabled: event.target.checked,
                      },
                    })
                  }
                />
                오프닝 사용
              </label>
              <fieldset className="min-w-0">
                <legend className="mb-1.5 text-xs font-medium text-text-secondary">
                  {INVITATION_OPENINGS[opening].colorLabel}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {INVITATION_OPENINGS[opening].colors.map(
                    ({ label, value }) => (
                      <button
                        key={value}
                        type="button"
                        aria-label={label}
                        aria-pressed={
                          value ===
                          (advancedOpening?.color ??
                            settings?.openingColor ??
                            INVITATION_OPENINGS[opening].colors[0].value)
                        }
                        title={label}
                        className="size-8 rounded-full border border-black/15 aria-pressed:ring-1 aria-pressed:ring-neutral-900 aria-pressed:ring-offset-2"
                        style={{ backgroundColor: value }}
                        onClick={() =>
                          updateInvitationEffects({ openingColor: value })
                        }
                      />
                    )
                  )}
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
                  <span aria-hidden="true">{speed}×</span>
                </span>
                <input
                  type="range"
                  min={OPENING_SPEED_MIN}
                  max={OPENING_SPEED_MAX}
                  step={0.05}
                  value={speed}
                  aria-valuetext={`${speed}배속`}
                  onChange={event =>
                    updateInvitationEffects({
                      openingSpeed: Number(event.target.value),
                    })
                  }
                />
              </label>
              {opening === 'birthdayPost' && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-medium text-text-secondary">
                    우표 사진 영역
                    <span className="ml-2 font-normal">
                      {settings?.openingStampCrop ? '직접 설정' : '자동'}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={editStamp}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border-divider px-2.5 text-xs font-medium text-text-primary hover:bg-bg-sub focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <Crop size={14} aria-hidden />
                    영역 조정
                  </button>
                </div>
              )}
              <OpeningPhraseSelect
                blocks={blocks}
                onApply={openingMessage =>
                  updateInvitationEffects({ openingMessage })
                }
              />
              <OpeningCustomizationControls
                opening={opening}
                blocks={blocks}
                configuration={settings?.openingCustomization}
                onChange={openingCustomization =>
                  updateInvitationEffects({ openingCustomization })
                }
              />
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
            onChange={ambientEffect => {
              if (ambientValue !== ambientEffect) {
                updateInvitationEffects({
                  ambientEffect,
                  ambientScope,
                  ambientEnabled: undefined,
                  ambientMotion: undefined,
                });
              }
            }}
          />
          {ambientValue !== 'none' && (
            <AmbientScopeSelect
              value={ambientScope}
              onChange={ambientScope =>
                updateInvitationEffects({ ambientScope })
              }
            />
          )}
          {ambientValue !== 'none' && ambientValue !== 'blocks' && (
            <AmbientMotionControls
              key={ambientValue}
              effect={ambientValue}
              settings={settings}
              phase={ambientPhase}
              onChange={updateInvitationEffects}
            />
          )}
          <ScrollAnimationControls embedded />
          <button
            type="button"
            className="inline-flex min-h-8 w-fit items-center gap-1.5 self-end rounded-md px-1 text-xs text-text-secondary enabled:hover:text-text-primary disabled:opacity-40"
            onClick={replayInvitationEffects}
            disabled={activeOpening === 'direct' && !ambient.length}
          >
            <RotateCcw size={14} aria-hidden="true" />
            처음부터 보기
          </button>
        </div>
      </CollapsiblePanel>
      {opening === 'birthdayPost' && stampEditor && (
        <OpeningStampCropDialog
          {...stampEditor}
          initialCrop={settings?.openingStampCrop}
          onClose={() => setStampEditor(null)}
          onApply={crop => {
            if (crop || settings?.openingStampCrop)
              updateInvitationEffects({ openingStampCrop: crop });
            setStampEditor(null);
          }}
        />
      )}
    </div>
  );
}
