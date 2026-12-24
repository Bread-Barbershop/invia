'use client';

import { useRef, useState } from 'react';

import SmallColorPicker from '@/components/molecules/color-picker/SmallColorPicker';
import {
  getBlockEntrance,
  PAIRED_ENTRANCE,
  SCROLL_ANIMATION_OPTIONS,
  supportsPairedEntrance,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import { SectionStyleSelect } from '@/components/molecules/section-style-select/SectionStyleSelect';
import { FormSelector } from '@/components/molecules/selector/FormSelector';
import { resolveSectionTitleColor } from '@/components/organisms/invitation-chapter/SectionTitleColorContext';
import { resolveSectionStyle } from '@/shared/data/sectionStyles';
import { useTitleFontInfo } from '@/shared/hooks/useTitleFontInfo';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { EditorBlock } from '@/shared/types/block';

const FIELD_LABEL_CLASS = 'text-sm font-normal text-text-secondary';

// These blocks render their section heading through PreviewTitle.
const TITLED_BLOCKS = new Set([
  'afterParty',
  'account',
  'checklist',
  'countdown',
  'calendar',
  'greeting',
  'gallery',
  'faq',
  'interview',
  'organizerInformation',
  'picture',
  'eventGuide',
  'notice',
  'wreath',
  'dressCode',
  'myFamily',
  'video',
  'coupleIntroduction',
  'timeline',
  'transportation',
  'myChild',
  'rsvp',
  'speakerInformation',
  'place',
  'sponsorshipInfomation',
]);

export function SectionStyleControls({ block }: { block: EditorBlock }) {
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const colorButton = useRef<HTMLButtonElement>(null);
  const updateAppearance = useEditorStore(state => state.updateBlockAppearance);
  const { mainStyle } = useTitleFontInfo();
  const defaultTitleColor = mainStyle.color ?? '#000000';
  const commonEffect = useEditorStore(
    state => state.scrollAnimation.animationType
  );
  const { id, component, props } = block;
  const titleColor = resolveSectionTitleColor(props.titleColor);
  const inheritLabel =
    component === 'spacer'
      ? '기본 여백 유지'
      : component === 'divider'
        ? '기본 구분선 유지'
        : '초대장 스타일 따르기';

  return (
    <div className="grid w-full shrink-0 gap-3 py-2">
      <SectionStyleSelect
        label="페이지 카드 스타일"
        labelClassName={FIELD_LABEL_CLASS}
        value={resolveSectionStyle(props.sectionStyle)}
        inheritLabel={inheritLabel}
        onChange={sectionStyle => updateAppearance(id, { sectionStyle })}
      />
      <FormSelector
        label="페이지 등장 효과"
        labelClassName={FIELD_LABEL_CLASS}
        className="flex flex-col gap-1.5 text-xs font-medium text-text-secondary"
        options={[
          {
            value: 'inherit' as const,
            label: `전체 설정 따르기 (${SCROLL_ANIMATION_OPTIONS.find(option => option.value === commonEffect)?.label})`,
          },
          ...SCROLL_ANIMATION_OPTIONS,
          ...(supportsPairedEntrance(component) ? [PAIRED_ENTRANCE] : []),
        ]}
        value={getBlockEntrance(component, props) ?? 'inherit'}
        onChange={value =>
          updateAppearance(id, {
            entranceEffect: value === 'inherit' ? undefined : value,
          })
        }
      />
      {TITLED_BLOCKS.has(component) && (
        <div className="grid gap-2">
          <div className="flex items-center justify-between text-sm text-text-secondary">
            <span>페이지 제목 색상</span>
            <div className="flex items-center gap-2">
              <button
                ref={colorButton}
                type="button"
                aria-label="페이지 제목 색상 선택"
                aria-expanded={colorPickerOpen}
                onClick={() => setColorPickerOpen(open => !open)}
                className="flex items-center gap-2 rounded-md border border-border-divider px-3 py-1.5"
              >
                <span
                  aria-hidden="true"
                  className="size-5 rounded border border-border-neutral"
                  style={{ backgroundColor: titleColor ?? defaultTitleColor }}
                />
                {titleColor?.toUpperCase() ?? '전체 설정 따르기'}
              </button>
              {titleColor && (
                <button
                  type="button"
                  onClick={() =>
                    updateAppearance(id, { titleColor: undefined })
                  }
                  className="underline"
                >
                  초기화
                </button>
              )}
            </div>
          </div>
          {colorPickerOpen && (
            <SmallColorPicker
              title="페이지 제목 색상"
              triggerRef={colorButton}
              value={titleColor ?? defaultTitleColor}
              onChange={({ hex }) => updateAppearance(id, { titleColor: hex })}
              onClose={() => setColorPickerOpen(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}
