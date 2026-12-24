import { hsvaToHex, rgbaToHex } from '@uiw/color-convert';
import { useId, useState } from 'react';

import LargeColorPicker from '@/components/molecules/color-picker/LargeColorPicker';
import { BACKGROUND_COLORS } from '@/shared/data/backgroundColors';
import { cn } from '@/shared/utils/cn';
import { parseInvitationBackgroundColor } from '@/shared/utils/invitationBackgroundColor';
import { useFabricContext } from '@/widgets/mainPoster/context/FabricContext';

// 본문 배경색(BackGroundColorEdit)과 같은 모양의 색 단추를 쓴다.
const swatchButtonClass =
  'group flex min-h-[50px] min-w-0 cursor-pointer flex-col items-center justify-start gap-1.5 rounded-md py-0.5 text-center text-[11.5px] leading-[1.2] text-text-primary focus-visible:outline-2 focus-visible:outline-primary';
const swatchClass =
  'size-8 shrink-0 rounded-full border border-black/12 motion-safe:transition-[box-shadow,scale] motion-safe:duration-200 motion-safe:group-hover:scale-[1.04]';
const selectedSwatchClass = 'ring-2 ring-primary ring-offset-2';

type BackgroundColorValue = ReturnType<
  typeof useFabricContext
>['backgroundColor'];

/** 불투명한 색이면 '#RRGGBB'로, 반투명하거나 읽을 수 없으면 undefined로 돌려준다. */
const toOpaqueHex = (color: BackgroundColorValue) => {
  if (typeof color === 'string') {
    const rgba = parseInvitationBackgroundColor(color);
    return rgba?.a === 1 ? rgbaToHex(rgba).toUpperCase() : undefined;
  }
  return color.a >= 1 ? hsvaToHex(color).toUpperCase() : undefined;
};

export const BackgroundColor = () => {
  const { backgroundColor, updateBackgroundColor } = useFabricContext();
  const pickerId = useId();
  const currentHex = toOpaqueHex(backgroundColor);
  const paletteColor = BACKGROUND_COLORS.find(
    ({ value }) => value === currentHex
  );
  // 색상표를 다루기 전에 바로 고를 수 있는 색을 먼저 보여 준다.
  // 이미 직접 고른 색을 쓰고 있으면 색상표를 펼친 채로 시작한다.
  const [pickerOpen, setPickerOpen] = useState(!paletteColor);

  return (
    <div className="flex w-full flex-col gap-4 pb-4">
      <section className="w-full" aria-label="표지 배경색">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-text-primary">색상</h4>
          <span
            className="text-right text-xs text-text-secondary"
            aria-live="polite"
          >
            {paletteColor?.label ?? '직접 선택'}
          </span>
        </div>
        <div className="grid w-full grid-cols-6 gap-x-1 gap-y-3">
          {BACKGROUND_COLORS.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === currentHex}
              className={swatchButtonClass}
              onClick={() => updateBackgroundColor(value)}
            >
              <span
                aria-hidden="true"
                className={cn(
                  swatchClass,
                  value === currentHex && selectedSwatchClass
                )}
                style={{ backgroundColor: value }}
              />
              {label}
            </button>
          ))}
          <button
            type="button"
            aria-expanded={pickerOpen}
            aria-controls={pickerOpen ? pickerId : undefined}
            className={swatchButtonClass}
            onClick={() => setPickerOpen(open => !open)}
          >
            <span
              aria-hidden="true"
              className={cn(swatchClass, !paletteColor && selectedSwatchClass)}
              style={{
                backgroundImage:
                  'conic-gradient(#F77989, #F4B16E, #F8DB76, #98CE9A, #70BAE8, #A798E6, #F77989)',
              }}
            />
            직접 선택
          </button>
        </div>
      </section>
      {pickerOpen && (
        <div id={pickerId}>
          <LargeColorPicker
            value={backgroundColor}
            preserveAlpha
            className="border-none pl-1 pr-0.5 pt-0"
            showHeader={false}
            onChange={e => {
              updateBackgroundColor(e);
            }}
          />
        </div>
      )}
    </div>
  );
};
