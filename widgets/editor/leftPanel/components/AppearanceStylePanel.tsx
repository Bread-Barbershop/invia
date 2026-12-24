'use client';

import { useState } from 'react';

import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import type { BulkColorPickerId } from '@/components/molecules/preview-text-editor/types';
import chapterStyles from '@/components/organisms/invitation-chapter/invitationChapter.module.css';
import {
  getGlobalSectionStyleOption,
  SECTION_STYLE_OPTIONS,
} from '@/shared/data/sectionStyles';
import { getStylePreset, type StylePreset } from '@/shared/data/stylePresets';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import { resolvePresetText } from '@/shared/utils/effectiveStylePreset';
import { isDarkInvitationBackground } from '@/shared/utils/invitationBackgroundColor';

import BackGroundColorEdit from './BackGroundColorEdit';
import BackgroundTextureEdit from './BackgroundTextureEdit';
import BodyEdit from './BodyEdit';
import { StylePresetPicker } from './StylePresetPicker';
import { StyleThumbnailCard } from './StyleThumbnailCard';
import TitleEdit from './TitleEdit';

type AppearanceCategory = 'preset' | 'font' | 'background' | 'cardStyle';

export function AppearanceStylePanel({
  category,
}: {
  category: AppearanceCategory;
}) {
  const presetId = useEditorStore(state => state.stylePresetId);
  const setPresetId = useEditorStore(state => state.setStylePresetId);
  const preset = presetId ? getStylePreset(presetId) : undefined;

  if (category === 'preset') return <StylePresetPicker />;

  return (
    <>
      {preset && (
        <div className="mb-3 flex flex-col gap-2 rounded-lg border border-primary/20 bg-bg-sub px-3 py-2.5">
          <p className="text-xs leading-[1.45] text-[#374151]">
            현재 <strong>‘{preset.label}’</strong> 프리셋이 적용되어 있어요.
            기본 스타일을 직접 편집하려면 프리셋 없음을 선택해 주세요.
          </p>
          <button
            type="button"
            onClick={() => setPresetId(undefined)}
            className="h-7 cursor-pointer self-end rounded-md border border-primary bg-white px-2.5 text-[11px] font-semibold text-primary hover:bg-btn-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            프리셋 없음으로 전환
          </button>
        </div>
      )}
      <fieldset
        key={`${category}:${presetId ?? ''}`}
        disabled={Boolean(preset)}
        className="min-w-0 border-0 p-0 disabled:pointer-events-none disabled:opacity-[0.52]"
      >
        <AppearanceControls category={category} preset={preset} />
      </fieldset>
    </>
  );
}

function AppearanceControls({
  category,
  preset,
}: {
  category: Exclude<AppearanceCategory, 'preset'>;
  preset?: StylePreset;
}) {
  const [activeColorPickerId, setActiveColorPickerId] =
    useState<BulkColorPickerId | null>(null);

  switch (category) {
    case 'font': {
      const presetText = preset && resolvePresetText(preset);
      return (
        <>
          <TitleEdit
            activeColorPickerId={activeColorPickerId}
            onActiveColorPickerChange={setActiveColorPickerId}
            presetValue={presetText?.titleData}
            backgroundOverride={preset?.backgroundColor}
          />
          <hr className="mt-4 mb-1.5 border-t border-border-divider" />
          <BodyEdit
            activeColorPickerId={activeColorPickerId}
            onActiveColorPickerChange={setActiveColorPickerId}
            presetValue={presetText?.bodyData}
            backgroundOverride={preset?.backgroundColor}
          />
        </>
      );
    }
    case 'background':
      return (
        <>
          <NavigationBar>배경 편집</NavigationBar>
          <BackGroundColorEdit
            activeColorPickerId={activeColorPickerId}
            onActiveColorPickerChange={setActiveColorPickerId}
            colorOverride={preset?.backgroundColor}
          />
          <hr className="mt-4 mb-3.5 border-t border-dashed border-border-divider" />
          <BackgroundTextureEdit
            colorOverride={preset?.backgroundColor}
            textureOverride={preset?.backgroundTexture}
          />
        </>
      );
    case 'cardStyle':
      return <CardStyleGrid preset={preset} />;
  }
}

function CardStyleGrid({ preset }: { preset?: StylePreset }) {
  const backgroundColor = useEditorStore(state => state.backgroundColor);
  const selectedStyle = useEditorStore(state =>
    getGlobalSectionStyleOption(
      preset ? preset.sectionStyle : state.sectionStyle,
      state.block
    )
  );
  const setSectionStyle = useEditorStore(state => state.setSectionStyle);
  const effectiveColor = preset?.backgroundColor ?? backgroundColor;
  const stageColor =
    effectiveColor.toUpperCase() === '#FFFFFF' ? '#F3F4F6' : effectiveColor;

  return (
    <>
      <NavigationBar>카드 스타일</NavigationBar>
      <div className="mb-2.5 flex items-center justify-between gap-2 text-xs text-text-secondary">
        <span>초대장 페이지를 감싸는 기본 카드 형태예요.</span>
        <span
          className="shrink-0 font-semibold text-text-primary"
          aria-live="polite"
        >
          {selectedStyle.label}
        </span>
      </div>
      <div
        role="group"
        aria-label="카드 스타일"
        className="grid grid-cols-3 gap-x-2 gap-y-3"
        data-invitation-dark={
          isDarkInvitationBackground(effectiveColor) || undefined
        }
      >
        {SECTION_STYLE_OPTIONS.map(({ value, label }) => (
          <StyleThumbnailCard
            key={value}
            label={label}
            pressed={value === selectedStyle.value}
            thumbnailStyle={{ backgroundColor: stageColor }}
            thumbnailClassName="h-16 px-2.5 py-2"
            labelClassName="px-0 text-xs leading-normal"
            onClick={() => setSectionStyle(value)}
          >
            <span
              className={cn(chapterStyles.surface, chapterStyles.cardSample)}
              data-section-style={value}
            >
              <span className="h-[3px] w-[44%] rounded-full bg-current opacity-[0.62]" />
              <span className="h-0.5 w-[68%] rounded-full bg-current opacity-[0.34]" />
              <span className="h-0.5 w-[52%] rounded-full bg-current opacity-[0.34]" />
            </span>
          </StyleThumbnailCard>
        ))}
      </div>
      <p className="mt-3.5 rounded-lg border border-border-neutral bg-[#FAFAFB] px-3 py-2.5 text-xs leading-[1.45] text-text-secondary">
        <strong className="text-text-primary">{selectedStyle.label}</strong> —{' '}
        {selectedStyle.description}
      </p>
    </>
  );
}
