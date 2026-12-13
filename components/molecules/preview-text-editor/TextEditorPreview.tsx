'use client';

import { ChevronDown } from 'lucide-react';
import {
  CSSProperties,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import FontColorIcon from '@/shared/assets/icons/color.svg';
import {
  hasCustomFontFace,
  loadCustomFont,
  loadFontPreview,
} from '@/shared/fonts/fontLoader';
import {
  FontFamilyOption,
  FontWeightOption,
  getDefaultFontFamilyOption,
  getFallbackWeight,
} from '@/shared/fonts/fontOptions';
import { resolveFontFamily } from '@/shared/fonts/fontRegistry';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { BulkData } from '@/shared/types/block';
import { cn } from '@/shared/utils/cn';

import { Selector } from '../selector';
import {
  createFontWeightOptions,
  findFontWeightOption,
  FONT_FAMILY_OPTIONS,
  FONT_SIZE_OPTIONS,
  type FontSizeOption,
} from '../text-editor/utils/textEditorOptions';

import BulkColorPicker from './components/ColorPicker';
import { useBulkEditor } from './hooks/useBulkEditor';

import type { BulkColorPickerId } from './types';

const DEFAULT_FONT_SIZE_OPTION =
  FONT_SIZE_OPTIONS.find(option => option.value === '14px') ??
  FONT_SIZE_OPTIONS[0];

interface TextEditorPreviewProps {
  children: ReactNode;
  value: BulkData;
  onChange: (bulkData: BulkData) => void;
  colorPickerId: BulkColorPickerId;
  activeColorPickerId: BulkColorPickerId | null;
  onActiveColorPickerChange: (id: BulkColorPickerId | null) => void;
  backgroundOverride?: string;
}

const DEFAULT_FONT_FAMILY_OPTION = getDefaultFontFamilyOption();

export function TextEditorPreview({
  children,
  value,
  onChange,
  colorPickerId,
  activeColorPickerId,
  onActiveColorPickerChange,
  backgroundOverride,
}: TextEditorPreviewProps) {
  const textLabel = colorPickerId === 'title' ? '제목' : '본문';
  const colorLabel = `${textLabel} 글자 색`;
  const colorDialogId = useId();
  const colorButton = useRef<HTMLButtonElement>(null);
  const colorPickerOpen = activeColorPickerId === colorPickerId;
  const backgroundColor = useEditorStore(state => state.backgroundColor);
  const [customFontSizeInput, setCustomFontSizeInput] = useState<string | null>(
    null
  );

  const fontSizeSelected: FontSizeOption =
    customFontSizeInput !== null
      ? {
          label: customFontSizeInput,
          value: customFontSizeInput ? `${customFontSizeInput}px` : '',
        }
      : (FONT_SIZE_OPTIONS.find(option => option.value === value.fontSize) ??
        (value.fontSize
          ? {
              label: value.fontSize.replace('px', ''),
              value: value.fontSize,
            }
          : DEFAULT_FONT_SIZE_OPTION));

  const fontFamilySelected =
    FONT_FAMILY_OPTIONS.find(
      option => option.value === resolveFontFamily(value.font)
    ) ?? DEFAULT_FONT_FAMILY_OPTION;

  const fontWeightOptions = useMemo(
    () =>
      createFontWeightOptions(fontFamilySelected).map(({ label, value }) => ({
        label,
        value,
        style: { fontWeight: value },
      })),
    [fontFamilySelected]
  );

  const fontWeightSelected = useMemo(
    () =>
      fontWeightOptions.find(option => option.value === value.fontWeight) ??
      findFontWeightOption(
        fontWeightOptions,
        getFallbackWeight(fontFamilySelected.value)
      ),
    [fontWeightOptions, fontFamilySelected, value.fontWeight]
  );

  const {
    selectedFontFamily,
    handleFontSizeSelect,
    handleFontFamilySelect,
    handleTextColorSelect,
    handleFontWeightSelect,
  } = useBulkEditor(value, onChange);

  const handleFontSizeSelectWithCustom = (
    option: FontSizeOption | { label: string; value: string }
  ) => {
    if (!option.value) {
      setCustomFontSizeInput('');
      return;
    }
    setCustomFontSizeInput(null);
    handleFontSizeSelect(option);
  };

  const handleFontSizeInputChange = (input: string) => {
    const digits = input.replace(/[^0-9]/g, '');
    const numericValue = Number(digits);
    setCustomFontSizeInput(digits);
    if (digits && Number.isSafeInteger(numericValue) && numericValue > 0) {
      onChange({ ...value, fontSize: `${numericValue}px` });
    }
  };

  const handleFontSizeInputBlur = () => {
    setCustomFontSizeInput(null);
  };

  const currentSize = Number.parseInt(value.fontSize, 10);
  const selectedFamilyIndex = FONT_FAMILY_OPTIONS.findIndex(
    option => option.value === fontFamilySelected.value
  );
  const selectedWeightIndex = fontWeightOptions.findIndex(
    option => option.value === fontWeightSelected.value
  );

  const stepFontSize = (direction: 1 | -1) => {
    const size = Number.isFinite(currentSize)
      ? currentSize
      : Number.parseInt(DEFAULT_FONT_SIZE_OPTION.value, 10);
    const nextSize = Math.max(1, size + direction);
    setCustomFontSizeInput(null);
    handleFontSizeSelect({ label: String(nextSize), value: `${nextSize}px` });
  };

  const stepFontFamily = (direction: 1 | -1) => {
    const nextIndex = selectedFamilyIndex + direction;
    if (nextIndex < 0 || nextIndex >= FONT_FAMILY_OPTIONS.length) return;
    handleFontFamilySelect(FONT_FAMILY_OPTIONS[nextIndex]);
  };

  const stepFontWeight = (direction: 1 | -1) => {
    const nextIndex = selectedWeightIndex + direction;
    if (nextIndex < 0 || nextIndex >= fontWeightOptions.length) return;
    handleFontWeightSelect(fontWeightOptions[nextIndex]);
  };

  useEffect(() => {
    if (
      !hasCustomFontFace(selectedFontFamily.value, fontWeightSelected.value)
    ) {
      return;
    }

    void loadCustomFont(selectedFontFamily.value, fontWeightSelected.value);
  }, [selectedFontFamily.value, fontWeightSelected.value]);

  const handleColorPickerToggle = () => {
    onActiveColorPickerChange(colorPickerOpen ? null : colorPickerId);
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-col gap-2">
        <div className="w-full">
          <Selector<FontFamilyOption>
            options={FONT_FAMILY_OPTIONS}
            selected={fontFamilySelected}
            onSelect={handleFontFamilySelect}
            ariaLabel={`${textLabel} 글꼴`}
            placeholder="글꼴"
            variant="fontFamily"
            onOptionVisible={loadFontPreview}
            className="w-full"
            stepControls={{
              onUp: () => stepFontFamily(-1),
              onDown: () => stepFontFamily(1),
              upDisabled: selectedFamilyIndex <= 0,
              downDisabled:
                selectedFamilyIndex < 0 ||
                selectedFamilyIndex >= FONT_FAMILY_OPTIONS.length - 1,
            }}
          />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(64px,92px)_52px] items-center gap-2">
          <Selector<FontWeightOption>
            options={fontWeightOptions}
            selected={fontWeightSelected}
            onSelect={handleFontWeightSelect}
            ariaLabel={`${textLabel} 글자 굵기`}
            placeholder="글자 굵기"
            variant="fontWeight"
            className="w-full min-w-0"
            stepControls={{
              onUp: () => stepFontWeight(1),
              onDown: () => stepFontWeight(-1),
              upDisabled:
                selectedWeightIndex < 0 ||
                selectedWeightIndex >= fontWeightOptions.length - 1,
              downDisabled: selectedWeightIndex <= 0,
            }}
          />
          <Selector<FontSizeOption>
            options={FONT_SIZE_OPTIONS}
            selected={fontSizeSelected}
            onSelect={handleFontSizeSelectWithCustom}
            onInputChange={handleFontSizeInputChange}
            onInputBlur={handleFontSizeInputBlur}
            ariaLabel={`${textLabel} 글자 크기`}
            placeholder="글자 크기"
            variant="fontSize"
            className="w-full min-w-0"
            stepControls={{
              onUp: () => stepFontSize(1),
              onDown: () => stepFontSize(-1),
              downDisabled: Number.isFinite(currentSize) && currentSize <= 1,
            }}
          />
          <div className="relative">
            <button
              ref={colorButton}
              type="button"
              aria-label={colorLabel}
              aria-haspopup="dialog"
              aria-expanded={colorPickerOpen}
              aria-controls={colorPickerOpen ? colorDialogId : undefined}
              onClick={handleColorPickerToggle}
              className={cn(
                'flex h-9 w-[52px] items-center justify-between rounded-lg border border-border-neutral bg-white py-1 pl-2 text-text-primary transition-colors hover:bg-[#FAFAFB] focus-visible:outline-2 focus-visible:outline-primary active:bg-[#F5F8FF]',
                colorPickerOpen && 'bg-[#F5F8FF]'
              )}
            >
              <FontColorIcon
                style={
                  {
                    '--text-editor-color-indicator': value.color,
                  } as CSSProperties
                }
              />
              <div
                className={cn(
                  'flex-center size-6 shrink-0 transition-transform duration-200',
                  colorPickerOpen && 'rotate-180'
                )}
              >
                <ChevronDown size={12} />
              </div>
            </button>

            {colorPickerOpen && (
              <BulkColorPicker
                initialHex={value.color}
                containerRef={colorButton}
                dialog={{ id: colorDialogId, label: colorLabel }}
                placementMode="sticky"
                onClose={reason => {
                  onActiveColorPickerChange(null);
                  if (reason !== 'outside') colorButton.current?.focus();
                }}
                onChange={handleTextColorSelect}
              />
            )}
          </div>
        </div>
      </div>

      <figure
        className="rounded-lg border border-border-neutral px-3 py-4 transition-colors motion-reduce:transition-none"
        style={{ backgroundColor: backgroundOverride ?? backgroundColor }}
      >
        {children}
      </figure>
    </div>
  );
}
