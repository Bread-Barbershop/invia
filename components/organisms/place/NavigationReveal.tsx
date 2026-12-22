import { AnimatePresence, motion, useIsPresent } from 'framer-motion';

import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import { REVEAL_DURATION_SECONDS } from '@/shared/utils/motionSettings';

import type { ReactNode } from 'react';

function ExpandingSection({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  return (
    <motion.div
      className="w-full min-w-0"
      inert={!present}
      aria-hidden={!present}
      initial={{ height: 0, opacity: 0, overflow: 'hidden' }}
      animate={{
        height: 'auto',
        opacity: 1,
        transitionEnd: { overflow: 'visible' },
      }}
      exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
      transition={{ duration: REVEAL_DURATION_SECONDS, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

export function NavigationReveal({ children }: { children: ReactNode }) {
  const reduceMotion = usePrefersReducedMotion();
  if (reduceMotion) return children;

  return (
    <AnimatePresence initial={false}>
      {children && <ExpandingSection>{children}</ExpandingSection>}
    </AnimatePresence>
  );
}
