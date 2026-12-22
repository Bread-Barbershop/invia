import { VariantProps } from 'class-variance-authority';
import { Check, Info, TriangleAlert, X } from 'lucide-react';

import styles from './Toast.module.css';
import { toastBarVariants } from './ToastBar.style';

interface ToastBarProps extends VariantProps<typeof toastBarVariants> {
  message: string;
}

const icons = { success: Check, error: X, warning: TriangleAlert, info: Info };

export const ToastBar = ({ variant, message }: ToastBarProps) => {
  const current = variant ?? 'success';
  const Icon = icons[current];
  return (
    <div className={toastBarVariants({ variant: current })}>
      <span className={styles.icon} aria-hidden="true">
        <Icon size={16} strokeWidth={2.4} />
      </span>
      <span className={styles.message}>{message}</span>
    </div>
  );
};
