import { useLayoutEffect, useRef } from 'react';

import type { RefObject } from 'react';

export function useOpeningDialog(
  contained: boolean,
  contentRef?: RefObject<HTMLElement | null>
) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const previousFocus = document.activeElement;
    const restoreFocus = () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };

    if (contained) {
      const content = contentRef?.current;
      const wasInert = content?.hasAttribute('inert') ?? false;
      content?.setAttribute('inert', '');
      frameRef.current?.focus({ preventScroll: true });
      return () => {
        content?.toggleAttribute('inert', wasInert);
        restoreFocus();
      };
    }

    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
      restoreFocus();
    };
  }, [contained, contentRef]);

  return { dialogRef, frameRef };
}
