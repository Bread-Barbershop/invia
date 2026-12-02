import { useCallback } from 'react';

import { useConfirmStore, ConfirmOptions } from '../store/useConfirmStore';

export const useConfirm = () => {
  const openConfirm = useConfirmStore(state => state.openConfirm);
  const openConfirmWithOutcome = useConfirmStore(
    state => state.openConfirmWithOutcome
  );

  const normalizeOptions = useCallback(
    (options: string | ConfirmOptions): ConfirmOptions =>
      typeof options === 'string' ? { message: options } : options,
    []
  );

  const confirm = useCallback(
    (options: string | ConfirmOptions) => openConfirm(normalizeOptions(options)),
    [normalizeOptions, openConfirm]
  );

  const confirmOutcome = useCallback(
    (options: string | ConfirmOptions) =>
      openConfirmWithOutcome(normalizeOptions(options)),
    [normalizeOptions, openConfirmWithOutcome]
  );

  return { confirm, confirmOutcome };
};
