'use client';

import { Minus, Plus, X } from 'lucide-react';

import { FormSelector } from '@/components/molecules/selector/FormSelector';
import {
  AMBIENT_MOTION_RANGES,
  AMBIENT_ORIGINS,
  type ActiveAmbientEffect,
  type AmbientMotion,
  type AmbientMotionSetting,
} from '@/shared/utils/invitationAmbient';
import type { InvitationEffectsSettings } from '@/shared/utils/invitationEffects';

import { ambientPreset } from './ambientPresets';

const base =
  'flex w-full min-w-0 flex-col gap-1.5 text-xs font-medium text-text-secondary';
const basic = [
  ['speed', '속도'],
  ['density', '밀도'],
] as const;
const advanced = [
  ['size', '크기'],
  ['opacity', '투명도'],
  ['rotation', '회전'],
  ['sway', '좌우 흔들림'],
] as const;
const directions = [
  { value: 'auto', label: '효과 기본 방향' },
  { value: '-90', label: '위로' },
  { value: '90', label: '아래로' },
  { value: '180', label: '왼쪽으로' },
  { value: '0', label: '오른쪽으로' },
  { value: '-45', label: '오른쪽 위로' },
  { value: '45', label: '오른쪽 아래로' },
  { value: '-135', label: '왼쪽 위로' },
  { value: '135', label: '왼쪽 아래로' },
] as const;
const origins = [
  { value: 'auto', label: '효과 기본 위치' },
  ...AMBIENT_ORIGINS,
] as const;

function MotionSlider({
  setting,
  label,
  tuning,
  onChange,
}: {
  setting: AmbientMotionSetting;
  label: string;
  tuning?: AmbientMotion;
  onChange: (motion: AmbientMotion) => void;
}) {
  const { min, max, step, initial } = AMBIENT_MOTION_RANGES[setting];
  const value = tuning?.[setting] ?? initial;
  const display =
    setting === 'speed' ? `${value}배` : `${Math.round(value * 100)}%`;
  return (
    <label className={base}>
      <span className="flex justify-between gap-2">
        {label}
        <span aria-hidden="true" className="tabular-nums">
          {display}
        </span>
      </span>
      <input
        type="range"
        className="h-6 w-full cursor-pointer accent-primary"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={event =>
          onChange({ [setting]: event.currentTarget.valueAsNumber })
        }
      />
    </label>
  );
}

export function AmbientMotionControls({
  effect,
  settings,
  onChange,
}: {
  effect: ActiveAmbientEffect;
  settings?: InvitationEffectsSettings;
  onChange: (settings: Partial<InvitationEffectsSettings>) => void;
}) {
  const tuning = settings?.ambientMotion;
  const preset = ambientPreset(effect);
  const palette = tuning?.palette ?? preset.palette;
  const customPalette = tuning?.palette;
  const change = (value: AmbientMotion) =>
    onChange({ ambientMotion: { ...tuning, ...value } });

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        {basic.map(([setting, label]) => (
          <MotionSlider
            key={setting}
            setting={setting}
            label={label}
            tuning={tuning}
            onChange={change}
          />
        ))}
      </div>
      <div
        className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-text-secondary"
        role="group"
        aria-label="입자 색상"
      >
        <span className="mr-1 font-medium" aria-hidden="true">
          입자 색상
        </span>
        {palette.map((color, index) => (
          <div key={index} className="flex items-center gap-0.5">
            <input
              type="color"
              aria-label={`입자 색상 ${index + 1}`}
              className="size-8 cursor-pointer rounded-md border border-border-divider bg-white p-0.5"
              value={color}
              onChange={event => {
                const next = [...palette];
                next[index] = event.currentTarget.value;
                change({ palette: next });
              }}
            />
            {customPalette && palette.length > 1 && (
              <button
                type="button"
                aria-label={`색상 ${index + 1} 삭제`}
                className="rounded p-1 hover:bg-bg-sub"
                onClick={() =>
                  change({
                    palette: palette.filter((_, item) => item !== index),
                  })
                }
              >
                <X size={11} aria-hidden />
              </button>
            )}
          </div>
        ))}
        {palette.length < 4 && (
          <button
            type="button"
            aria-label="색상 추가"
            className="grid size-8 place-items-center rounded-md border border-border-divider hover:bg-bg-sub"
            onClick={() => change({ palette: [...palette, '#e3b9ad'] })}
          >
            <Plus size={14} aria-hidden />
          </button>
        )}
        {customPalette && (
          <button
            type="button"
            className="min-h-8 px-1 underline underline-offset-2"
            onClick={() => change({ palette: undefined })}
          >
            기본 색상
          </button>
        )}
      </div>
      <details className="group rounded-md border border-border-divider">
        <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-2 rounded-md px-3 text-xs font-semibold text-text-primary focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
          배경 효과 고급 설정
          <Plus size={14} className="group-open:hidden" aria-hidden />
          <Minus size={14} className="hidden group-open:block" aria-hidden />
        </summary>
        <div className="grid grid-cols-2 gap-3 px-3 pt-2 pb-3">
          {advanced.map(([setting, label]) => (
            <MotionSlider
              key={setting}
              setting={setting}
              label={label}
              tuning={tuning}
              onChange={change}
            />
          ))}
          <FormSelector
            label="이동 방향"
            className={base}
            options={directions}
            value={
              tuning?.direction === undefined
                ? 'auto'
                : String(tuning.direction)
            }
            onChange={direction =>
              change({
                direction: direction === 'auto' ? undefined : Number(direction),
              })
            }
          />
          <FormSelector
            label="발생 위치"
            className={base}
            options={origins}
            value={tuning?.origin ?? 'auto'}
            onChange={origin =>
              change({ origin: origin === 'auto' ? undefined : origin })
            }
          />
        </div>
        {tuning && (
          <button
            type="button"
            className="mx-3 mb-2 min-h-8 text-xs text-text-secondary underline underline-offset-2"
            onClick={() => onChange({ ambientMotion: undefined })}
          >
            기본값으로 되돌리기
          </button>
        )}
      </details>
    </div>
  );
}
