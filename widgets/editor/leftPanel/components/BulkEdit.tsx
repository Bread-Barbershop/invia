'use client';

import { useState } from 'react';

import type { BulkColorPickerId } from '@/components/molecules/preview-text-editor/types';
import { SectionStyleSelect } from '@/components/molecules/section-style-select/SectionStyleSelect';
import { LeftEditorWrapper } from '@/components/organisms/wrapper/LeftEditorWrapper';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

import BackGroundColorEdit from './BackGroundColorEdit';
import BackgroundTextureEdit from './BackgroundTextureEdit';
import BodyEdit from './BodyEdit';
import { InvitationEffectsControls } from './InvitationEffectsControls';
import { StylePresetPicker } from './StylePresetPicker';
import TitleEdit from './TitleEdit';

function BulkEdit() {
  const sectionStyle = useEditorStore(state => state.sectionStyle);
  const stylePresetId = useEditorStore(state => state.stylePresetId);
  const setSectionStyle = useEditorStore(state => state.setSectionStyle);
  const [activeColorPickerId, setActiveColorPickerId] =
    useState<BulkColorPickerId | null>(null);

  return (
    <div className="w-full bg-white rounded-b-lg shadow-edit border border-t-0 border-black/5 transition-default">
      <LeftEditorWrapper
        ariaLabel="전체 스타일 편집"
        className="overflow-x-hidden max-h-158 pb-0"
      >
        <StylePresetPicker />
        {stylePresetId ? (
          <p className="py-3 text-xs leading-5 text-text-secondary">
            기본 스타일을 직접 편집하려면 프리셋 없음을 선택해 주세요.
          </p>
        ) : (
          <>
            <TitleEdit
              activeColorPickerId={activeColorPickerId}
              onActiveColorPickerChange={setActiveColorPickerId}
            />
            <BodyEdit
              activeColorPickerId={activeColorPickerId}
              onActiveColorPickerChange={setActiveColorPickerId}
            />
            <section
              className="w-full border-b border-border-divider pb-1"
              aria-label="배경 편집"
            >
              <BackGroundColorEdit
                activeColorPickerId={activeColorPickerId}
                onActiveColorPickerChange={setActiveColorPickerId}
              />
              <BackgroundTextureEdit />
            </section>
            <div className="w-full pb-2">
              <SectionStyleSelect
                label="기본 카드 스타일"
                sectionHeading
                value={sectionStyle}
                onChange={setSectionStyle}
              />
            </div>
          </>
        )}
        <InvitationEffectsControls />
      </LeftEditorWrapper>
    </div>
  );
}

export default BulkEdit;
