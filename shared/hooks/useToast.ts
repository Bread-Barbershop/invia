import { useStore } from 'zustand';

import { type ToastOptions, useToastStore } from '../store/useToastStore';

export const useToast = (store: typeof useToastStore = useToastStore) => {
  const showToast = useStore(store, state => state.showToast);
  const hideToast = useStore(store, state => state.hideToast);

  const success = (message: string, options?: ToastOptions) =>
    showToast(message, 'success', options);
  const error = (message: string, options?: ToastOptions) =>
    showToast(message, 'error', options);
  const warning = (message: string, options?: ToastOptions) =>
    showToast(message, 'warning', options);
  const info = (message: string, options?: ToastOptions) =>
    showToast(message, 'info', options);

  return { showToast, hideToast, success, error, warning, info };
};
