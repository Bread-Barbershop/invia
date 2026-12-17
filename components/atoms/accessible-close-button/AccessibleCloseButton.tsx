import { cn } from '@/shared/utils/cn';

import type { ButtonHTMLAttributes } from 'react';

interface AccessibleCloseButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> {
  'aria-label': string;
}

export function AccessibleCloseButton({
  className,
  type = 'button',
  ...props
}: AccessibleCloseButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'sr-only focus-visible:not-sr-only focus-visible:rounded focus-visible:px-3 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        className
      )}
      {...props}
    >
      닫기
    </button>
  );
}
