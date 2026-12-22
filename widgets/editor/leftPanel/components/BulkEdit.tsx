'use client';

import { rgbaToHex } from '@uiw/color-convert';
import { ChevronRight } from 'lucide-react';
import { useId } from 'react';
import { useShallow } from 'zustand/shallow';

import { SCROLL_ANIMATION_OPTIONS } from '@/components/molecules/scroll-fade-in/animationConfig';
import { BGM_LIST } from '@/components/organisms/bgm/data/bgmList';
import { USER_BGM_ID } from '@/components/organisms/bgm/hooks/useUserBgmUpload';
import { useBgmStore } from '@/components/organisms/bgm/store/useBgmStore';
import { BACKGROUND_COLORS } from '@/shared/data/backgroundColors';
import { BACKGROUND_TEXTURE_OPTIONS } from '@/shared/data/backgroundTextures';
import { BODY_BULK_DATA, TITLE_BULK_DATA } from '@/shared/data/sample/bulkData';
import { getGlobalSectionStyleOption } from '@/shared/data/sectionStyles';
import { getStylePreset } from '@/shared/data/stylePresets';
import { getFontFamily, resolveFontFamily } from '@/shared/fonts/fontRegistry';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import type { GlobalStyleCategory } from '@/shared/types/block';
import { cn } from '@/shared/utils/cn';
import { effectiveStylePreset } from '@/shared/utils/effectiveStylePreset';
import { AMBIENT_EFFECT_OPTIONS } from '@/shared/utils/invitationAmbient';
import { parseInvitationBackgroundColor } from '@/shared/utils/invitationBackgroundColor';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';
import { INVITATION_OPENINGS } from '@/shared/utils/invitationOpenings';

function BulkEdit({ onSelect }: { onSelect?: () => void }) {
  const summaryId = useId();
  const musicLabel = useBgmStore(state => {
    if (state.selectedBgmId === USER_BGM_ID) {
      return state.userFileSrc && state.userFileName
        ? state.userFileName
        : '없음';
    }

    return (
      BGM_LIST.find(({ id }) => id === state.selectedBgmId)?.title ?? '없음'
    );
  });
  const {
    category,
    setCategory,
    stylePresetId,
    blocks,
    effects,
    scroll,
    ...baseStyle
  } = useEditorStore(
    useShallow(state => ({
      category: state.globalStyleCategory,
      setCategory: state.setGlobalStyleCategory,
      stylePresetId: state.stylePresetId,
      titleData: state.titleData,
      bodyData: state.bodyData,
      backgroundColor: state.backgroundColor,
      backgroundTexture: state.backgroundTexture,
      sectionStyle: state.sectionStyle,
      blocks: state.block,
      effects: state.invitationEffects,
      scroll: state.scrollAnimation,
    }))
  );
  const preset = stylePresetId ? getStylePreset(stylePresetId) : undefined;
  const {
    titleData,
    bodyData,
    backgroundColor,
    backgroundTexture,
    sectionStyle,
  } = effectiveStylePreset(baseStyle, stylePresetId);
  const titleFont = resolveFontFamily(
    titleData.isDefault ? TITLE_BULK_DATA.font : titleData.font
  );
  const bodyFont = resolveFontFamily(
    bodyData.isDefault ? BODY_BULK_DATA.font : bodyData.font
  );
  const rgba = parseInvitationBackgroundColor(backgroundColor);
  const hex = rgba?.a === 1 ? rgbaToHex(rgba).toUpperCase() : undefined;
  const colorLabel =
    BACKGROUND_COLORS.find(({ value }) => value === hex)?.label ??
    hex ??
    backgroundColor;
  const textureLabel = BACKGROUND_TEXTURE_OPTIONS.find(
    ({ id }) => id === backgroundTexture.material
  )?.label;
  const { opening, ambient } = resolveInvitationEffects(effects, blocks);
  const ambientLabel =
    effects?.ambientEnabled !== false &&
    (effects?.ambientEffect === 'blocks' || ambient.length > 1)
      ? '기존 효과 조합'
      : (AMBIENT_EFFECT_OPTIONS.find(
          ({ value }) => value === ambient[0]?.effect
        )?.label ?? '없음');
  const rows: {
    id: GlobalStyleCategory;
    label: string;
    summary: string;
    dotColor?: string;
  }[] = [
    {
      id: 'preset',
      label: '분위기 프리셋',
      summary: preset?.label ?? '프리셋 없음',
      dotColor: preset?.backgroundColor,
    },
    {
      id: 'font',
      label: '글꼴',
      summary: `${getFontFamily(titleFont)?.label ?? titleFont} · ${getFontFamily(bodyFont)?.label ?? bodyFont}`,
    },
    {
      id: 'background',
      label: '배경 편집',
      summary:
        textureLabel && backgroundTexture.material !== 'none'
          ? `${colorLabel} · ${textureLabel}`
          : colorLabel,
      dotColor: backgroundColor,
    },
    {
      id: 'cardStyle',
      label: '카드 스타일',
      summary: getGlobalSectionStyleOption(sectionStyle, blocks).label,
    },
    {
      id: 'opening',
      label: '초대장 연출',
      summary: INVITATION_OPENINGS[opening].label,
    },
    { id: 'ambient', label: '배경 효과', summary: ambientLabel },
    { id: 'music', label: '배경 음악', summary: musicLabel },
    {
      id: 'scroll',
      label: '스크롤 애니메이션',
      summary:
        SCROLL_ANIMATION_OPTIONS.find(
          ({ value }) => value === scroll.animationType
        )?.label ?? '없음',
    },
  ];

  return (
    <nav
      aria-label="전체 스타일 항목"
      className="flex w-full flex-col gap-2 rounded-b-lg border border-stroke-neutral border-t-border-divider bg-white px-5 pt-3.5 pb-[18px] shadow-edit"
    >
      <p className="mb-1 text-xs leading-[1.4] text-text-secondary">
        {onSelect
          ? '초대장 전체에 적용할 스타일을 골라 보세요.'
          : '항목을 선택하면 우측 패널에서 상세 설정을 편집해요.'}
      </p>
      {rows.map(({ id, label, summary, dotColor }) => {
        const active = id === category;

        return (
          <button
            key={id}
            type="button"
            aria-label={label}
            aria-describedby={`${summaryId}-${id}`}
            aria-controls="editor-global-style-inspector"
            aria-current={active}
            onClick={() => {
              setCategory(id);
              onSelect?.();
            }}
            className={cn(
              'flex min-h-12 w-full cursor-pointer items-center justify-between gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-[border-color,background-color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none',
              active
                ? 'border-primary bg-bg-sub shadow-[0_0_0_1px_#1f72ef1f]'
                : 'border-border-divider bg-white hover:border-black/24 hover:bg-btn-hover'
            )}
          >
            <span
              className={cn(
                'shrink-0 text-[13px] font-semibold',
                active ? 'text-primary' : 'text-text-plain'
              )}
            >
              {label}
            </span>
            <span className="flex min-w-0 max-w-[175px] items-center gap-1.5">
              {dotColor && (
                <span
                  aria-hidden="true"
                  className="size-3.5 shrink-0 rounded-full border border-black/14"
                  style={{ backgroundColor: dotColor }}
                />
              )}
              <span
                id={`${summaryId}-${id}`}
                title={summary}
                className={cn(
                  'truncate text-xs',
                  active ? 'font-medium text-[#1963D6]' : 'text-text-secondary'
                )}
              >
                {summary}
              </span>
              <ChevronRight
                size={14}
                aria-hidden="true"
                className={cn(
                  'shrink-0',
                  active ? 'translate-x-px text-primary' : 'text-gray-400'
                )}
              />
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export default BulkEdit;
