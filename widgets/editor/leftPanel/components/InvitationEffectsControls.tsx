'use client';

import { Crop } from 'lucide-react';
import { useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import { FormSelector } from '@/components/molecules/selector/FormSelector';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';
import { openingPosterPhotoCrop } from '@/shared/utils/invitationOpeningPoster';
import {
  INVITATION_OPENINGS,
  isAdvancedOpening,
  OPENING_MESSAGE_MAX_LENGTH,
  OPENING_GROUPS,
  OPENING_SPEED_MAX,
  OPENING_SPEED_MIN,
  type AdvancedOpening,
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

const openingCategoryOptions = [
  { value: 'all', label: '전체' },
  ...OPENING_GROUPS.map(({ id, label }) => ({ value: id, label })),
];

const field =
  'flex w-full min-w-0 flex-col gap-1.5 text-xs font-medium text-text-secondary';
const swatchItem =
  'group flex min-h-[50px] min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-md py-0.5 text-center text-[11px] leading-tight text-text-primary outline-primary';
const swatchCircle =
  'size-8 shrink-0 rounded-full border border-black/15 transition-transform group-hover:scale-105 motion-reduce:transition-none';
const selectedSwatch = 'ring-2 ring-primary ring-offset-2';

function OpeningColorControls({
  opening,
  color,
  onChange,
}: {
  opening: AdvancedOpening;
  color: string;
  onChange: (color: string) => void;
}) {
  const { colorLabel, colors } = INVITATION_OPENINGS[opening];
  const selected = colors.find(preset => preset.value === color);

  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{colorLabel}</legend>
      <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium">
        <span aria-hidden="true" className="text-text-secondary">
          {colorLabel}
        </span>
        <span className="text-text-primary">
          {selected?.label ?? `직접 선택 (${color.toUpperCase()})`}
        </span>
      </div>
      <div className="grid grid-cols-6 gap-1">
        {colors.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === color}
            title={label}
            className={cn(swatchItem, 'focus-visible:outline-2')}
            onClick={() => onChange(value)}
          >
            <span
              aria-hidden="true"
              className={cn(swatchCircle, value === color && selectedSwatch)}
              style={{ backgroundColor: value }}
            />
            <span className="w-full truncate">{label}</span>
          </button>
        ))}
        <label
          className={cn(
            swatchItem,
            'relative focus-within:outline-2 focus-within:outline-offset-2'
          )}
        >
          <input
            type="color"
            aria-label="연출 색상 직접 선택"
            className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
            value={color}
            onChange={event => onChange(event.currentTarget.value)}
          />
          <span
            aria-hidden="true"
            className={cn(swatchCircle, !selected && selectedSwatch)}
            style={{
              backgroundImage:
                'conic-gradient(#f77989, #f4b16e, #f8db76, #98ce9a, #70bae8, #a798e6, #f77989)',
            }}
          />
          <span className="w-full truncate">직접 선택</span>
        </label>
      </div>
    </fieldset>
  );
}

export function InvitationEffectsControls() {
  const fabric = useOptionalFabricActionsContext();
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
  const { opening, advancedOpening } = resolveInvitationEffects(
    settings,
    blocks
  );
  const group = OPENING_GROUPS.find(item => item.id === openingGroup);
  const openingChoices: InvitationOpening[] | undefined = group && [
    'direct',
    ...(group.id === 'letter' ? (['envelope'] as const) : []),
    ...group.openings,
  ];

  function editStamp() {
    const src = fabric?.exportCanvasPreview()?.dataUrl;
    const objects = src ? fabric?.exportIntersectedJSON()?.objects : undefined;
    setStampEditor({
      src,
      photoArea: objects && openingPosterPhotoCrop(objects),
    });
  }

  function chooseOpening(nextOpening: InvitationOpening) {
    const configuredOpening = settings?.opening ?? opening;
    if (nextOpening !== opening || nextOpening !== configuredOpening) {
      const { enabled, ...openingCustomization } =
        settings?.openingCustomization ?? {};
      updateInvitationEffects({
        opening: nextOpening,
        ...(enabled !== undefined && { openingCustomization }),
        ...(nextOpening !== 'direct' &&
          nextOpening !== configuredOpening && {
            openingColor: undefined,
          }),
      });
    }
    if (nextOpening !== 'direct') replayInvitationEffects();
  }

  return (
    <section className="w-full min-w-0">
      <NavigationBar>초대장 연출</NavigationBar>
      <div className="flex w-full min-w-0 flex-col gap-3.5 pb-4">
        <FormSelector
          label="오프닝 카테고리"
          className={field}
          options={openingCategoryOptions}
          value={openingGroup}
          onChange={setOpeningGroup}
        />
        <OpeningScenePicker
          key={openingGroup}
          selected={opening}
          openings={openingChoices}
          onChoose={chooseOpening}
        />
        {isAdvancedOpening(opening) && advancedOpening && (
          <>
            <OpeningColorControls
              opening={opening}
              color={advancedOpening.color}
              onChange={openingColor =>
                updateInvitationEffects({ openingColor })
              }
            />
            <label className={field}>
              오프닝 문구
              <input
                type="text"
                maxLength={OPENING_MESSAGE_MAX_LENGTH}
                value={settings?.openingMessage ?? ''}
                placeholder="오프닝에 표시할 문구를 입력해 주세요"
                onChange={event =>
                  updateInvitationEffects({
                    openingMessage: event.target.value,
                  })
                }
                className="h-9 w-full min-w-0 rounded-lg border border-border-divider bg-bg-base px-3 text-sm text-text-primary"
              />
            </label>
            <label className={field}>
              <span className="flex justify-between">
                오프닝 속도
                <span aria-hidden="true" className="tabular-nums">
                  {advancedOpening.speed}×
                </span>
              </span>
              <input
                type="range"
                min={OPENING_SPEED_MIN}
                max={OPENING_SPEED_MAX}
                step={0.05}
                value={advancedOpening.speed}
                aria-valuetext={`${advancedOpening.speed}배속`}
                className="w-full cursor-pointer accent-primary"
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
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border border-border-divider px-2.5 text-xs font-medium text-text-primary hover:bg-bg-sub focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <Crop size={14} aria-hidden="true" />
                  영역 조정
                </button>
              </div>
            )}
            <OpeningPhraseSelect
              blocks={blocks}
              phrase={settings?.openingMessage}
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
          </>
        )}
      </div>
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
    </section>
  );
}
