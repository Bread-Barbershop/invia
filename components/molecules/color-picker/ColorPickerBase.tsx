'use client';

import {
  hexToHsva,
  hsvaToHex,
  rgbaStringToHsva,
  validHex,
} from '@uiw/color-convert';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';

import { ColorPreviewContext } from './ColorPreviewContext';
import { ColorConverterSection } from './components/ColorConverterSection';
import { ColorHistorySection } from './components/ColorHistorySection';
import { ColorPaletteSection } from './components/ColorPaletteSection';
import {
  COLOR_HISTORY_COLUMN_COUNT,
  MAX_COLOR_HISTORY_COUNT,
} from './components/colorPicker.constants';
import { ColorSlideSection } from './components/ColorSlideSection';
import { ToneControlSection } from './components/ToneControlSection';
import { useColorHistoryStore } from './store/useColorHistoryStore';

import type {
  ColorPickerChange,
  ColorPickerValue,
  InputMode,
  PickerHsva,
} from './components/colorPicker.types';
import type { GlassPointerSize } from './components/GlassPointer';
import type { PointerEvent as ReactPointerEvent } from 'react';

export type ColorPickerBaseProps = {
  value?: ColorPickerValue;
  defaultValue?: ColorPickerValue;
  onChange?: (nextColor: ColorPickerChange) => void;
  preserveAlpha?: boolean;
  paletteClassName?: string;
  pointerSize?: GlassPointerSize;
  historyColumnCount?: number;
  maxHistoryCount?: number;
};

function ColorPickerBase({
  value,
  defaultValue,
  onChange,
  preserveAlpha = false,
  paletteClassName,
  pointerSize,
  historyColumnCount = COLOR_HISTORY_COLUMN_COUNT,
  maxHistoryCount = MAX_COLOR_HISTORY_COUNT,
}: ColorPickerBaseProps) {
  const preview = useContext(ColorPreviewContext);
  const resolvedDefaultValue = resolveColorValue(defaultValue);
  const resolvedControlledValue = resolveColorValue(value);
  const initialHsva = resolvedControlledValue ??
    resolvedDefaultValue ?? { h: 0, s: 0, v: 68, a: 1 };
  const [internalHsva, setInternalHsva] = useState<PickerHsva>(initialHsva);
  const [inputMode, setInputMode] = useState<InputMode>('hex');
  const hsvaRef = useRef<PickerHsva>(initialHsva);
  const removePointerEndListenersRef = useRef<(() => void) | null>(null);
  const colorHistory = useColorHistoryStore(state => state.colorHistory);
  const addColorHistory = useColorHistoryStore(state => state.addColorHistory);
  const controlledHsva = resolvedControlledValue;
  const hsva = controlledHsva ?? internalHsva;
  const transparencyPercent = Math.round((1 - hsva.a) * 100);
  const hex = hsvaToHex(hsva).toUpperCase();

  const applyHsva = (nextHsva: PickerHsva) => {
    hsvaRef.current = nextHsva;

    if (!controlledHsva) {
      setInternalHsva(nextHsva);
    }

    const color = {
      hsva: nextHsva,
      hex: hsvaToHex(nextHsva).toUpperCase(),
    };
    onChange?.(color);
    preview?.show(color, Boolean(removePointerEndListenersRef.current));
  };

  const mergeHsva = (nextColor: Partial<PickerHsva>) => {
    applyHsva({ ...hsva, ...nextColor });
  };

  const selectColor = (color: PickerHsva) => {
    applyHsva(preserveAlpha ? { ...color, a: hsva.a } : color);
  };

  useEffect(() => {
    hsvaRef.current = hsva;
  }, [hsva]);

  const commitColorHistory = useCallback(() => {
    addColorHistory(hsvaToHex(hsvaRef.current).toUpperCase(), maxHistoryCount);
  }, [addColorHistory, maxHistoryCount]);

  const clearPointerEndListeners = useCallback(() => {
    removePointerEndListenersRef.current?.();
    removePointerEndListenersRef.current = null;
  }, []);

  const handleColorControlPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      event.stopPropagation();

      if (typeof window === 'undefined' || event.isPrimary === false) return;

      clearPointerEndListeners();

      const { currentTarget, pointerId } = event;
      const bounds = preview && currentTarget.getBoundingClientRect();
      const track = (move: PointerEvent) => {
        if (!bounds || move.pointerId !== pointerId) return;
        preview?.pointAt(
          Math.max(bounds.left, Math.min(move.clientX, bounds.right)),
          Math.max(bounds.top, Math.min(move.clientY, bounds.bottom))
        );
      };
      if (preview) {
        currentTarget.setAttribute('data-adjusting-color', '');
        track(event.nativeEvent);
        window.addEventListener('pointermove', track, true);
      }
      const handlePointerEnd = (end: PointerEvent | FocusEvent) => {
        if ('pointerId' in end && end.pointerId !== pointerId) return;
        if (end.type === 'pointerup') preview?.release();
        else preview?.hide();
        commitColorHistory();
        clearPointerEndListeners();
      };

      window.addEventListener('blur', handlePointerEnd);
      window.addEventListener('pointerup', handlePointerEnd);
      window.addEventListener('pointercancel', handlePointerEnd);
      removePointerEndListenersRef.current = () => {
        if (preview) {
          currentTarget.removeAttribute('data-adjusting-color');
          window.removeEventListener('pointermove', track, true);
        }
        window.removeEventListener('blur', handlePointerEnd);
        window.removeEventListener('pointerup', handlePointerEnd);
        window.removeEventListener('pointercancel', handlePointerEnd);
      };
    },
    [clearPointerEndListeners, commitColorHistory, preview]
  );

  useEffect(
    () => () => {
      clearPointerEndListeners();
      preview?.hide();
    },
    [clearPointerEndListeners, preview]
  );

  return (
    <>
      <ColorPaletteSection
        hsva={hsva}
        className={paletteClassName}
        pointerSize={pointerSize}
        onPointerDown={handleColorControlPointerDown}
        onChange={nextColor => {
          mergeHsva(nextColor);
        }}
      />

      <ColorSlideSection
        hue={hsva.h}
        pointerSize={pointerSize}
        onPointerDown={handleColorControlPointerDown}
        onChange={hue => {
          mergeHsva({ h: hue });
        }}
      />

      <ToneControlSection
        hsva={hsva}
        transparencyPercent={transparencyPercent}
        pointerSize={pointerSize}
        onPointerDown={handleColorControlPointerDown}
        onChange={alpha => {
          mergeHsva({ a: alpha });
        }}
      />

      <ColorConverterSection
        hsva={hsva}
        hex={hex}
        inputMode={inputMode}
        onInputModeChange={setInputMode}
        onHexChange={nextHex => selectColor(hexToHsva(nextHex))}
        onRgbChange={nextColor => {
          applyHsva(nextColor);
        }}
      />

      <ColorHistorySection
        colorHistory={colorHistory}
        columnCount={historyColumnCount}
        maxCount={maxHistoryCount}
        onChange={selectColor}
      />
    </>
  );
}

function resolveColorValue(value?: ColorPickerValue): PickerHsva | undefined {
  if (!value) return undefined;

  if (typeof value === 'string') {
    if (validHex(value)) return hexToHsva(value);
    if (/^rgba?\(/i.test(value.trim())) return rgbaStringToHsva(value);
    return undefined;
  }

  return value;
}

export default ColorPickerBase;
