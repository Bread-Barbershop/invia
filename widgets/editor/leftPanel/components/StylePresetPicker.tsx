'use client';

import { useEffect, useState } from 'react';

import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import {
  getStylePreset,
  STYLE_PRESETS,
  type StylePresetId,
} from '@/shared/data/stylePresets';
import { hasCustomFontFace, loadCustomFont } from '@/shared/fonts/fontLoader';
import { getFontFallbackStack } from '@/shared/fonts/fontRegistry';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';

export function StylePresetPicker() {
  const selected = useEditorStore(state => state.stylePresetId);
  const setSelected = useEditorStore(state => state.setStylePresetId);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const preset = selected && getStylePreset(selected);
    if (!preset) return;
    [preset.titleData, preset.bodyData].forEach(({ font, fontWeight }) => {
      if (hasCustomFontFace(font, fontWeight))
        void loadCustomFont(font, fontWeight).catch(() => {});
    });
  }, [selected]);

  const choose = (id: StylePresetId | undefined, label: string) => {
    setSelected(id);
    setAnnouncement(`${label} 선택`);
  };

  return (
    <div className="w-full border-b border-border-divider pb-3">
      <NavigationBar>분위기 프리셋</NavigationBar>
      <div className="flex flex-col gap-2">
        <p className="text-xs leading-4 text-text-secondary">
          글꼴·글자색·배경·카드 스타일이 함께 바뀌어요.
        </p>
        <div
          role="group"
          aria-label="분위기 프리셋"
          className="grid grid-cols-3 gap-1.5"
        >
          <button
            type="button"
            aria-pressed={!selected}
            aria-label="프리셋 없음"
            onClick={() => choose(undefined, '프리셋 없음')}
            className={cn(
              'flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-1 focus-visible:outline-2 focus-visible:outline-primary',
              !selected
                ? 'border-primary bg-primary/5'
                : 'border-border-divider bg-white'
            )}
          >
            <span
              aria-hidden="true"
              className="flex h-11 w-full items-center justify-center rounded-md border border-black/5 bg-white text-xl text-text-secondary"
            >
              가
            </span>
            <span className="w-full truncate text-center text-[11px] leading-4">
              프리셋 없음
            </span>
          </button>
          {STYLE_PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              aria-pressed={selected === preset.id}
              aria-label={`${preset.label} 분위기 적용`}
              title={preset.description}
              onClick={() => choose(preset.id, preset.label)}
              className={cn(
                'flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-1 focus-visible:outline-2 focus-visible:outline-primary',
                selected === preset.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border-divider bg-white hover:border-black/20'
              )}
            >
              <span
                aria-hidden="true"
                className="flex h-11 w-full items-center justify-center rounded-md border border-black/5"
                style={{ backgroundColor: preset.backgroundColor }}
              >
                <span
                  className="text-xl leading-none"
                  style={{
                    fontFamily: getFontFallbackStack(preset.titleData.font),
                    fontWeight: preset.titleData.fontWeight,
                    color: preset.titleData.color,
                  }}
                >
                  가
                </span>
              </span>
              <span className="w-full truncate text-center text-[11px] leading-4">
                {preset.label}
              </span>
            </button>
          ))}
        </div>
        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </div>
  );
}

export default StylePresetPicker;
