'use client';

import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/shallow';

import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import {
  matchesStylePreset,
  STYLE_PRESETS,
  type StylePreset,
  type StylePresetState,
} from '@/shared/data/stylePresets';
import { hasCustomFontFace, loadCustomFont } from '@/shared/fonts/fontLoader';
import { getFontFallbackStack } from '@/shared/fonts/fontRegistry';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';
import { buildStylePresetState } from '@/shared/utils/applyStylePreset';
import { cn } from '@/shared/utils/cn';

type StyleSnapshot = StylePresetState & { block: EditorBlock[] };

type StylePresetUndo = {
  label: string;
  previous: StyleSnapshot;
};

const PRESET_HINT = '글꼴·글자색·배경·카드 스타일이 함께 바뀌어요.';

function getSnapshot(): StyleSnapshot {
  const state = useEditorStore.getState();
  return {
    titleData: state.titleData,
    bodyData: state.bodyData,
    backgroundColor: state.backgroundColor,
    backgroundTexture: state.backgroundTexture,
    sectionStyle: state.sectionStyle,
    block: state.block,
  };
}

function loadPresetTitleFont(preset: StylePreset) {
  const family = preset.titleData.font;
  const weight = preset.titleData.fontWeight;

  if (!hasCustomFontFace(family, weight)) return;

  void loadCustomFont(family, weight).catch(() => {});
}

export function StylePresetPicker() {
  const state = useEditorStore(
    useShallow(state => ({
      titleData: state.titleData,
      bodyData: state.bodyData,
      backgroundColor: state.backgroundColor,
      backgroundTexture: state.backgroundTexture,
      sectionStyle: state.sectionStyle,
    }))
  );
  const [undoState, setUndoState] = useState<StylePresetUndo | null>(null);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    STYLE_PRESETS.forEach(loadPresetTitleFont);
  }, []);

  const selectedPreset = STYLE_PRESETS.find(preset =>
    matchesStylePreset(state, preset)
  );

  const applyPreset = (preset: StylePreset) => {
    const store = useEditorStore.getState();
    const previous = getSnapshot();
    const next = buildStylePresetState(preset, store.block);

    useEditorStore.setState(next);
    loadPresetTitleFont(preset);
    setUndoState({ label: preset.label, previous });
    setAnnouncement(`${preset.label} 분위기를 적용했어요.`);
  };

  const undo = () => {
    if (!undoState) return;

    useEditorStore.setState(undoState.previous);
    setAnnouncement('적용하기 전 스타일로 되돌렸어요.');
    setUndoState(null);
  };

  return (
    <div className="w-full border-b border-border-divider pb-3">
      <NavigationBar>분위기 프리셋</NavigationBar>
      <div className="flex flex-col gap-2">
        <p className="text-xs leading-4 text-text-secondary">
          {PRESET_HINT}
        </p>
        <div
          role="group"
          aria-label="분위기 프리셋"
          className="grid grid-cols-3 gap-1.5"
        >
          {STYLE_PRESETS.map(preset => {
            const isSelected = selectedPreset?.id === preset.id;

            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${preset.label} 분위기 적용`}
                title={preset.description}
                onClick={() => applyPreset(preset)}
                className={cn(
                  'group flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-1 transition-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                  isSelected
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
                <span
                  className={cn(
                    'w-full truncate text-center text-[11px] leading-4',
                    isSelected
                      ? 'font-semibold text-text-primary'
                      : 'text-text-secondary'
                  )}
                >
                  {preset.label}
                </span>
              </button>
            );
          })}
        </div>
        {undoState && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] leading-4 text-text-secondary">
              {undoState.label} 분위기로 바꿨어요.
            </span>
            <button
              type="button"
              onClick={undo}
              className="inline-flex min-h-7 shrink-0 cursor-pointer items-center rounded-md px-1.5 text-[11px] font-semibold text-text-secondary underline underline-offset-2 hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              되돌리기
            </button>
          </div>
        )}
        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
    </div>
  );
}

export default StylePresetPicker;
