'use client';

import { useStore } from 'zustand';

import { useToastStore } from '@/shared/store/useToastStore';

import styles from './Toast.module.css';
import { ToastBar } from './ToastBar';

export const ToastContainer = ({
  store = useToastStore,
}: {
  store?: typeof useToastStore;
}) => {
  const { message, variant, isVisible, options } = useStore(store);

  const isAssertive = variant === 'error' || variant === 'warning';
  const region = {
    className: styles.region,
    'data-visible': isVisible,
    'data-animation': options.animation,
    'aria-atomic': true,
  } as const;

  return (
    <>
      {/*
        live region은 비어 있어도 화면에서 지우지 않아야 새 메시지를 스크린 리더가 읽는다.
        보통 안내(성공·정보)는 polite, 실패 안내(오류·경고)는 assertive로 나눠 둔다.
      */}
      <div role="status" aria-live="polite" {...region}>
        {!isAssertive && message ? (
          <ToastBar message={message} variant={variant} />
        ) : null}
      </div>
      <div role="alert" {...region}>
        {isAssertive && message ? (
          <ToastBar message={message} variant={variant} />
        ) : null}
      </div>
    </>
  );
};
