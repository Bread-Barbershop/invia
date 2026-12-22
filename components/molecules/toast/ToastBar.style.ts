import { cva } from 'class-variance-authority';

import styles from './Toast.module.css';

export const toastBarVariants = cva(styles.bar, {
  variants: {
    variant: {
      success: styles.success,
      error: styles.error,
      warning: styles.warning,
      info: styles.info,
    },
  },
});
