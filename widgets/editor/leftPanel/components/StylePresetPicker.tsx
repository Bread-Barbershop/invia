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
  const activePreset = selected ? getStylePreset(selected) : undefined;

  useEffect(() => {
    if (!activePreset) return;
    [activePreset.titleData, activePreset.bodyData].forEach(
      ({ font, fontWeight }) => {
        if (hasCustomFontFace(font, fontWeight))
          void loadCustomFont(font, fontWeight).catch(() => {});
      }
    );
  }, [activePreset]);

  const choose = (id: StylePresetId | undefined, label: string) => {
    setSelected(id);
    setAnnouncement(`${label} 선택`);
  };

  return (
    <div className="w-full">
      <NavigationBar>분위기 프리셋</NavigationBar>
      <div>
        <p className="mb-3 text-xs leading-[1.45] text-text-secondary">
          글꼴·글자색·배경·카드 스타일이 함께 바뀌어요.
        </p>
        <div
          role="group"
          aria-label="분위기 프리셋"
          className="grid grid-cols-3 gap-2"
        >
          <button
            type="button"
            aria-pressed={!selected}
            aria-label="프리셋 없음"
            onClick={() => choose(undefined, '프리셋 없음')}
            className={cn(
              'flex min-w-0 cursor-pointer flex-col items-center gap-[5px] rounded-[10px] border p-[5px] transition-colors focus-visible:outline-2 focus-visible:outline-primary',
              !selected
                ? 'border-primary bg-primary/5 font-semibold'
                : 'border-border-divider bg-white hover:border-black/25'
            )}
          >
            <span
              aria-hidden="true"
              className="flex h-[50px] w-full items-center justify-center rounded-[7px] border border-black/6 bg-white text-[21px] leading-none text-[#838383]"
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
                'flex min-w-0 cursor-pointer flex-col items-center gap-[5px] rounded-[10px] border p-[5px] transition-colors focus-visible:outline-2 focus-visible:outline-primary',
                selected === preset.id
                  ? 'border-primary bg-primary/5 font-semibold'
                  : 'border-border-divider bg-white hover:border-black/25'
              )}
            >
              <span
                aria-hidden="true"
                className="flex h-[50px] w-full items-center justify-center rounded-[7px] border border-black/6"
                style={{ backgroundColor: preset.backgroundColor }}
              >
                <span
                  className="text-[21px] leading-none"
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
        {activePreset && (
          <p className="mt-3.5 rounded-lg border border-border-neutral bg-[#FAFAFB] px-3 py-[11px] text-xs leading-normal text-text-secondary">
            <strong className="block text-text-primary">
              {activePreset.label}
            </strong>
            {activePreset.description}
          </p>
        )}
        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </div>
  );
}

export default StylePresetPicker;
