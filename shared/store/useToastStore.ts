import { create } from 'zustand';

import { REVEAL_DURATION_MS } from '@/shared/utils/motionSettings';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';
export type ToastAnimation = 'slide' | 'fade';

export interface ToastOptions {
  animation?: ToastAnimation;
  id?: string;
}

const defaultToastOptions: Required<ToastOptions> = {
  animation: 'slide',
  id: '',
};

interface ToastState {
  message: string | null;
  variant: ToastVariant;
  isVisible: boolean;
  options: Required<ToastOptions>;
  showToast: (
    message: string,
    variant?: ToastVariant,
    options?: ToastOptions
  ) => void;
  hideToast: (id?: string) => void;
}

export function createToastStore() {
  let toastTimer: ReturnType<typeof setTimeout>;

  return create<ToastState>((set, get) => ({
    message: null,
    variant: 'success',
    isVisible: false,
    options: defaultToastOptions,
    showToast: (message, variant = 'success', options = {}) => {
      clearTimeout(toastTimer);
      set({
        message,
        variant,
        options: { ...defaultToastOptions, ...options },
        isVisible: true,
      });

      // 여러 줄 안내는 읽을 시간을 늘리되 짧은 메시지는 기존 3초를 지킨다.
      const duration = Math.min(
        6000,
        Math.max(3000, message.trim().length * 100)
      );
      toastTimer = setTimeout(() => {
        set({ isVisible: false });
        toastTimer = setTimeout(
          () => set({ message: null }),
          REVEAL_DURATION_MS
        );
      }, duration);
    },
    hideToast: id => {
      if (id !== undefined && id !== get().options.id) return;
      clearTimeout(toastTimer);
      set({ isVisible: false, message: null });
    },
  }));
}

export const useToastStore = createToastStore();
