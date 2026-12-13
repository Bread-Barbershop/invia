'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';

import { cn } from '@/shared/utils/cn';

import ColorPickerBase from './ColorPickerBase';
import ColorPickerNavigation from './ColorPickerNavigation';

import type { ColorPickerBaseProps } from './ColorPickerBase';

type SmallColorPickerProps = Omit<
  ColorPickerBaseProps,
  'paletteClassName' | 'pointerSize' | 'historyColumnCount' | 'maxHistoryCount'
> & {
  showHeader?: boolean;
  title?: ReactNode;
  triggerRef?: RefObject<HTMLElement | null>;
  onClose?: (reason: 'button' | 'outside') => void;
};

function SmallColorPicker({
  showHeader = true,
  title,
  triggerRef,
  onClose,
  ...pickerProps
}: SmallColorPickerProps) {
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!onClose || !triggerRef) return;

    function handleOutsideClick(event: MouseEvent) {
      const path = event.composedPath();
      if (pickerRef.current && path.includes(pickerRef.current)) return;
      if (triggerRef?.current && path.includes(triggerRef.current)) return;
      onClose?.('outside');
    }

    // Wait for the click target so dismissing an inline picker cannot shift it mid-gesture.
    document.addEventListener('click', handleOutsideClick, true);
    return () =>
      document.removeEventListener('click', handleOutsideClick, true);
  }, [onClose, triggerRef]);

  return (
    <div
      ref={pickerRef}
      className={cn(
        'box-border flex w-70 flex-col gap-4 rounded-lg bg-white px-5 pb-[14px] pt-0'
      )}
    >
      {showHeader && (
        <ColorPickerNavigation
          title={title}
          onClose={onClose ? () => onClose('button') : undefined}
        />
      )}
      <ColorPickerBase
        {...pickerProps}
        pointerSize={{ outer: 26, inner: 13 }}
        historyColumnCount={6}
        maxHistoryCount={12}
      />
    </div>
  );
}

export default SmallColorPicker;
