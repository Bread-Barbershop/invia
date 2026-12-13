import { rgbaToHex, rgbaToHsva } from '@uiw/color-convert';
import { useId, useRef } from 'react';
import { useShallow } from 'zustand/shallow';

import BulkColorPicker from '@/components/molecules/preview-text-editor/components/ColorPicker';
import type { BulkColorPickerId } from '@/components/molecules/preview-text-editor/types';
import { BACKGROUND_COLORS } from '@/shared/data/backgroundColors';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import { parseInvitationBackgroundColor } from '@/shared/utils/invitationBackgroundColor';

const swatchButtonClass =
  'group flex min-h-[50px] min-w-0 cursor-pointer flex-col items-center justify-start gap-1.5 rounded-md py-0.5 text-center text-[11.5px] leading-[1.2] text-text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-default';
const swatchClass =
  'size-8 shrink-0 rounded-full border border-black/12 motion-safe:transition-[box-shadow,scale] motion-safe:duration-200 motion-safe:group-hover:scale-[1.04]';
const selectedSwatchClass = 'ring-2 ring-primary ring-offset-2';

interface BackGroundColorEditProps {
  activeColorPickerId: BulkColorPickerId | null;
  onActiveColorPickerChange: (id: BulkColorPickerId | null) => void;
  colorOverride?: string;
}

function BackGroundColorEdit({
  activeColorPickerId,
  onActiveColorPickerChange,
  colorOverride,
}: BackGroundColorEditProps) {
  const { backgroundColor, selectBackgroundColor } = useEditorStore(
    useShallow(state => ({
      backgroundColor: state.backgroundColor,
      selectBackgroundColor: state.selectBackgroundColor,
    }))
  );
  const pickerId = useId();
  const customColorButton = useRef<HTMLButtonElement>(null);
  const colorPickerOpen = activeColorPickerId === 'background';
  const visibleColor = colorOverride ?? backgroundColor;
  const currentColor = parseInvitationBackgroundColor(visibleColor);
  const currentHex =
    currentColor?.a === 1 ? rgbaToHex(currentColor).toUpperCase() : undefined;
  const paletteColor = BACKGROUND_COLORS.find(
    ({ value }) => value === currentHex
  );

  return (
    <section className="w-full" aria-label="배경 색상">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-text-primary">색상</h4>
        <span
          className="text-right text-xs text-text-secondary"
          aria-live="polite"
        >
          {paletteColor?.label ?? `직접 선택 (${currentHex ?? visibleColor})`}
        </span>
      </div>
      <div className="grid w-full grid-cols-6 gap-x-1 gap-y-3">
        {BACKGROUND_COLORS.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === currentHex && !colorPickerOpen}
            className={swatchButtonClass}
            onClick={() => {
              selectBackgroundColor(value);
              onActiveColorPickerChange(null);
            }}
          >
            <span
              aria-hidden="true"
              className={cn(
                swatchClass,
                value === currentHex && !colorPickerOpen && selectedSwatchClass
              )}
              style={{ backgroundColor: value }}
            />
            {label}
          </button>
        ))}
        <button
          ref={customColorButton}
          type="button"
          aria-haspopup="dialog"
          aria-current={paletteColor ? undefined : 'true'}
          aria-expanded={colorPickerOpen}
          aria-controls={colorPickerOpen ? pickerId : undefined}
          className={swatchButtonClass}
          onClick={() =>
            onActiveColorPickerChange(colorPickerOpen ? null : 'background')
          }
        >
          <span
            aria-hidden="true"
            className={cn(
              swatchClass,
              (!paletteColor || colorPickerOpen) && selectedSwatchClass
            )}
            style={{
              backgroundImage:
                'conic-gradient(#F77989, #F4B16E, #F8DB76, #98CE9A, #70BAE8, #A798E6, #F77989)',
            }}
          />
          직접 선택
        </button>
      </div>
      {colorPickerOpen && (
        <BulkColorPicker
          initialValue={rgbaToHsva(
            currentColor ?? { r: 255, g: 255, b: 255, a: 1 }
          )}
          containerRef={customColorButton}
          dialog={{ id: pickerId, label: '배경색 직접 선택' }}
          preserveAlpha
          onChange={selectBackgroundColor}
          onClose={reason => {
            onActiveColorPickerChange(null);
            if (reason !== 'outside') customColorButton.current?.focus();
          }}
        />
      )}
    </section>
  );
}
export default BackGroundColorEdit;
