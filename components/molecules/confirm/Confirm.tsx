'use client';

import { forwardRef, useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import { useBackdropHandoff } from '@/shared/hooks/useBackdropHandoff';
import { cn } from '@/shared/utils/cn';
import {
  trapFocus,
  disableBodyScroll,
  getHiddenRoot,
  removeHiddenRoot,
} from '@/shared/utils/focusTrap';

import { confirmPositionVariants, confirmVariants } from './Confirm.style';

type ConfirmProps = {
  message: string;
  description?: string;
  confirmText: string;
  confirmDisabled?: boolean;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  onClose: () => void;
  variant?: 'white' | 'glass';
  xPosition?: 'left' | 'center' | 'right';
  yPosition?: 'top' | 'center' | 'bottom';
  confirmTone?: 'danger' | 'neutral';
  actionButtonClassName?: string;
  initialFocus?: 'dialog' | 'cancel';
  isBusy?: boolean;
  errorMessage?: string | null;
  footer?: ReactNode;
};

const Confirm = forwardRef<HTMLDivElement, ConfirmProps>(
  (
    {
      message,
      description,
      confirmText = '예',
      confirmDisabled = false,
      cancelText = '아니오',
      onConfirm,
      onCancel,
      onClose,
      variant = 'glass',
      xPosition = 'center',
      yPosition = 'top',
      confirmTone = 'neutral',
      actionButtonClassName,
      initialFocus = 'dialog',
      isBusy = false,
      errorMessage,
      footer,
    }: ConfirmProps,
    ref
  ) => {
    const backdropDismiss = useBackdropDismiss<HTMLDivElement>(
      isBusy ? undefined : onClose
    );
    const overlayRef = useRef<HTMLDivElement>(null);
    useBackdropHandoff(overlayRef);
    const messageId = useId();
    const descriptionId = useId();
    const errorId = useId();
    const confirmButtonRef = useRef<HTMLButtonElement>(null);
    const cancelButtonRef = useRef<HTMLButtonElement>(null);
    // 두 버튼 모두 면을 두어 누를 수 있는 곳이 한눈에 보이게 한다.
    const buttonClassName = cn(
      'h-9 min-w-[72px] cursor-pointer whitespace-nowrap rounded-lg px-3 text-[13px] font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-wait aria-disabled:opacity-60',
      actionButtonClassName
    );

    useEffect(() => {
      if (errorMessage) confirmButtonRef.current?.focus();
    }, [errorMessage]);

    useEffect(() => {
      const previouslyFocused =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const enableRestore = disableBodyScroll();
      getHiddenRoot();

      // 포커스를 모달로 이동
      const timer = setTimeout(() => {
        if (initialFocus === 'cancel') {
          cancelButtonRef.current?.focus();
        } else if (ref && 'current' in ref) {
          ref.current?.focus();
        }
      }, 0);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
        if (ref && 'current' in ref && ref.current) {
          trapFocus(e, ref.current);
        }
      };

      document.addEventListener('keydown', handleKeyDown);

      return () => {
        clearTimeout(timer);
        document.removeEventListener('keydown', handleKeyDown);
        enableRestore();
        removeHiddenRoot();
        if (previouslyFocused?.isConnected) previouslyFocused.focus();
      };
    }, [initialFocus, onClose, ref]);

    return createPortal(
      <div
        ref={overlayRef}
        className={confirmPositionVariants({ xPosition, yPosition })}
        {...backdropDismiss}
      >
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={messageId}
          aria-describedby={
            [description && descriptionId, errorMessage && errorId]
              .filter(Boolean)
              .join(' ') || undefined
          }
          tabIndex={-1}
          onClick={e => e.stopPropagation()}
          className={cn(
            confirmVariants({ variant }),
            'max-w-[calc(100%_-_2rem)]'
          )}
        >
          <div>
            <p
              id={messageId}
              className="whitespace-pre-wrap break-words text-center text-sm font-semibold text-text-primary font-pretendard"
            >
              {message}
            </p>
            {description && (
              <p
                id={descriptionId}
                aria-live="polite"
                className="mx-auto mt-2 max-h-[40dvh] max-w-md overflow-y-auto break-words text-center text-sm text-text-primary font-pretendard"
              >
                {description}
              </p>
            )}
          </div>
          {errorMessage && (
            <p
              id={errorId}
              role="alert"
              className="text-center text-sm text-status-error font-pretendard"
            >
              {errorMessage}
            </p>
          )}
          <div className="flex items-center justify-center gap-2">
            <button
              ref={confirmButtonRef}
              type="button"
              disabled={confirmDisabled}
              aria-disabled={isBusy || undefined}
              className={cn(
                buttonClassName,
                // 삭제처럼 되돌릴 수 없는 동작만 붉게, 나머지는 서비스 기본 버튼 색으로 둔다.
                confirmTone === 'danger'
                  ? 'bg-status-error-bg text-status-error enabled:hover:bg-[#ffd9d9]'
                  : 'bg-bg-plain text-white enabled:hover:bg-black'
              )}
              onClick={isBusy ? undefined : onConfirm}
            >
              {confirmText}
            </button>
            <button
              ref={cancelButtonRef}
              type="button"
              aria-disabled={isBusy || undefined}
              className={cn(
                buttonClassName,
                'border border-border-neutral bg-white text-text-primary hover:bg-btn-hover'
              )}
              onClick={isBusy ? undefined : onCancel}
            >
              {cancelText}
            </button>
          </div>
          {footer}
        </div>
      </div>,
      document.body
    );
  }
);

Confirm.displayName = 'Confirm';

export default Confirm;
