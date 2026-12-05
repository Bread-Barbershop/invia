import { cn } from '@/shared/utils/cn';

import type { ReactNode } from 'react';

export function CollapsiblePanel({
  id,
  open,
  children,
}: {
  id: string;
  open: boolean;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      aria-hidden={!open}
      inert={!open}
      className={cn(
        'accordion-motion',
        open ? 'accordion-motion-open' : 'accordion-motion-close'
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
