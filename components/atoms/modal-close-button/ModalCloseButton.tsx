'use client';

import { X } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

interface ModalCloseButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  'aria-label': string;
  appearance?: 'light' | 'dark';
}

export const ModalCloseButton = forwardRef<
  HTMLButtonElement,
  ModalCloseButtonProps
>(function ModalCloseButton(
  { appearance = 'light', className, type = 'button', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors',
        appearance === 'dark'
          ? 'bg-black/40 text-white/90 hover:bg-black/70 hover:text-white'
          : 'text-text-secondary hover:bg-black/5 active:bg-black/10',
        className
      )}
      {...props}
    >
      <X className="size-5" aria-hidden="true" />
    </button>
  );
});
