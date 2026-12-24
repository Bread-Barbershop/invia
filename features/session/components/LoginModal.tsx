'use client';

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { useBackdropDismiss } from '@/shared/hooks/useBackdropDismiss';
import {
  trapFocus,
  disableBodyScroll,
  getHiddenRoot,
  removeHiddenRoot,
} from '@/shared/utils/focusTrap';
import { REVEAL_DURATION_MS } from '@/shared/utils/motionSettings';

import GoogleLoginButton from './GoogleLoginButton';
import LoginIntro from './LoginIntro';

interface LoginModalProps {
  open: boolean;
  isLoading: boolean;
  onClose: () => void;
  onGoogleLogin: () => void;
}

function LoginModal({
  open,
  isLoading,
  onClose,
  onGoogleLogin,
}: LoginModalProps) {
  const [isClosing, setIsClosing] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const googleButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const closeWithFade = useCallback(() => {
    if (isClosing) return;

    setIsClosing(true);
    const reducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    window.setTimeout(
      () => {
        onClose();
        setIsClosing(false);
      },
      reducedMotion ? 0 : REVEAL_DURATION_MS
    );
  }, [isClosing, onClose]);

  const backdropDismiss = useBackdropDismiss<HTMLDivElement>(closeWithFade);
  const onEscape = useEffectEvent(closeWithFade);

  useEffect(() => {
    const dialog = modalRef.current;
    if (!open || !dialog) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const enableRestore = disableBodyScroll();
    getHiddenRoot();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onEscape();
        return;
      }
      trapFocus(event, dialog);
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      enableRestore();
      removeHiddenRoot();
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const initialFocus = isLoading ? modalRef.current : googleButtonRef.current;
    initialFocus?.focus();
  }, [isLoading, open]);

  if (!open && !isClosing) return null;

  return createPortal(
    <div
      ref={modalRef}
      className={`fixed inset-0 z-[45000] flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity duration-(--duration-fade) motion-reduce:transition-none ${
        isClosing ? 'opacity-0' : 'motion-safe:animate-fade-in opacity-100'
      }`}
      {...backdropDismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <div
        className={`relative flex w-[min(392px,calc(100vw-40px))] flex-col items-center gap-6 rounded-[12px] bg-white p-6 ring-1 ring-white/22 ring-inset transition-all duration-(--duration-fade) motion-reduce:transition-none ${
          isClosing
            ? 'scale-[0.98] opacity-0'
            : 'motion-safe:animate-fade-in scale-100 opacity-100'
        }`}
        onClick={e => e.stopPropagation()}
      >
        <button
          type="button"
          className="absolute right-1 top-1 grid size-11 place-items-center rounded-full text-2xl text-text-secondary focus-visible:outline-2"
          aria-label="로그인 닫기"
          onClick={closeWithFade}
        >
          ×
        </button>
        {/* 로그인 화면(/login)과 같은 로고·제목·안내·버튼을 쓴다. */}
        <LoginIntro titleId={titleId} />

        <GoogleLoginButton
          ref={googleButtonRef}
          onClick={onGoogleLogin}
          isLoading={isLoading}
        />
      </div>
    </div>,
    document.body
  );
}

export default LoginModal;
