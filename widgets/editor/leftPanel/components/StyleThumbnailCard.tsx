import { Check } from 'lucide-react';

import { cn } from '@/shared/utils/cn';

import type { ComponentProps, CSSProperties } from 'react';

export function StyleThumbnailCard({
  label,
  pressed,
  thumbnailClassName,
  thumbnailStyle,
  labelClassName,
  children,
  ...events
}: Pick<
  ComponentProps<'button'>,
  'children' | 'disabled' | 'onClick' | 'onFocus' | 'onMouseEnter'
> & {
  label: string;
  pressed: boolean;
  thumbnailClassName?: string;
  thumbnailStyle?: CSSProperties;
  labelClassName?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className="group flex min-w-0 cursor-pointer flex-col items-center gap-[5px] rounded-md text-text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary aria-pressed:font-semibold disabled:cursor-default"
      {...events}
    >
      <span
        aria-hidden="true"
        className={cn(
          'relative grid h-12 w-full place-items-center overflow-hidden rounded-[7px] border border-black/10 group-hover:border-black/25 motion-safe:transition-[border-color,box-shadow] motion-safe:duration-200',
          pressed && 'ring-2 ring-primary ring-offset-[1.5px]',
          thumbnailClassName
        )}
        style={thumbnailStyle}
      >
        {children}
        {pressed && (
          <span className="absolute right-[3px] bottom-[3px] z-1 grid size-4 place-items-center rounded-full bg-primary text-white">
            <Check size={11} strokeWidth={3} />
          </span>
        )}
      </span>
      <span
        className={cn(
          'w-full px-0.5 text-center text-[11px] leading-tight break-keep',
          labelClassName
        )}
      >
        {label}
      </span>
    </button>
  );
}
