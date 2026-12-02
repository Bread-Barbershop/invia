import { create } from 'zustand';

export interface ConfirmOptions {
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'white' | 'glass';
  xPosition?: 'left' | 'center' | 'right';
  yPosition?: 'top' | 'center' | 'bottom';
}

export type ConfirmOutcome = 'confirm' | 'cancel' | 'close';

interface ConfirmState {
  isOpen: boolean;
  message: string;
  confirmText: string;
  cancelText: string;
  variant: 'white' | 'glass';
  xPosition: 'left' | 'center' | 'right';
  yPosition: 'top' | 'center' | 'bottom';
  resolveRef: ((outcome: ConfirmOutcome) => void) | null;

  openConfirm: (options: ConfirmOptions) => Promise<boolean>;
  openConfirmWithOutcome: (options: ConfirmOptions) => Promise<ConfirmOutcome>;
  handleConfirm: () => void;
  handleCancel: () => void;
  handleClose: () => void;
}

export const useConfirmStore = create<ConfirmState>((set, get) => ({
  isOpen: false,
  message: '',
  confirmText: '예',
  cancelText: '아니오',
  variant: 'glass',
  xPosition: 'center',
  yPosition: 'top',
  resolveRef: null,

  openConfirmWithOutcome: options => {
    return new Promise<ConfirmOutcome>(resolve => {
      set({
        isOpen: true,
        message: options.message,
        confirmText: options.confirmText ?? '예',
        cancelText: options.cancelText ?? '아니오',
        variant: options.variant ?? 'glass',
        xPosition: options.xPosition ?? 'center',
        yPosition: options.yPosition ?? 'top',
        resolveRef: resolve,
      });
    });
  },

  openConfirm: options =>
    get()
      .openConfirmWithOutcome(options)
      .then(outcome => outcome === 'confirm'),

  handleConfirm: () => {
    const { resolveRef } = get();
    if (resolveRef) resolveRef('confirm');
    set({ isOpen: false, resolveRef: null });
  },

  handleCancel: () => {
    const { resolveRef } = get();
    if (resolveRef) resolveRef('cancel');
    set({ isOpen: false, resolveRef: null });
  },

  handleClose: () => {
    const { resolveRef } = get();
    if (resolveRef) resolveRef('close');
    set({ isOpen: false, resolveRef: null });
  },
}));
