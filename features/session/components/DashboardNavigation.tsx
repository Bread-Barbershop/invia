'use client';

import { Menu, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { cn } from '@/shared/utils/cn';

import styles from './DashboardNavigation.module.css';
import FooterPolicyLink from './FooterPolicyLink';
import HeaderAuthControl from './HeaderAuthControl';
import NavMenu from './NavMenu';

type DashboardNavigationProps = {
  initialIsLoggedIn?: boolean;
  responsive: boolean;
};

export default function DashboardNavigation({
  initialIsLoggedIn,
  responsive,
}: DashboardNavigationProps) {
  const navId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const wideViewport = window.matchMedia('(min-width: 64rem)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setIsOpen(false);
    };
    const dismissOnOutsidePress = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !wrapperRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const dismissOnScroll = () => setIsOpen(false);
    window.addEventListener('scroll', dismissOnScroll, { passive: true });
    wideViewport.addEventListener('change', closeOnDesktop);
    document.addEventListener('pointerdown', dismissOnOutsidePress);

    return () => {
      window.removeEventListener('scroll', dismissOnScroll);
      wideViewport.removeEventListener('change', closeOnDesktop);
      document.removeEventListener('pointerdown', dismissOnOutsidePress);
    };
  }, [isOpen]);

  const closeAndFocusToggle = () => {
    setIsOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={wrapperRef}
      className={cn(
        'flex h-full items-center',
        responsive && 'max-lg:order-last'
      )}
      onBlur={event => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setIsOpen(false);
        }
      }}
      onKeyDown={event => {
        if (!isOpen || event.key !== 'Escape') return;
        if (
          event.target instanceof Element &&
          event.target.closest('dialog, [role="dialog"]')
        )
          return;

        event.preventDefault();
        closeAndFocusToggle();
      }}
    >
      {responsive && (
        <button
          ref={toggleRef}
          type="button"
          aria-label="메뉴"
          aria-controls={navId}
          aria-expanded={isOpen}
          onClick={event => {
            // 터치가 버튼에 포커스를 주지 않는 브라우저에서도 Escape와 Tab을 이어 쓴다.
            event.currentTarget.focus({ preventScroll: true });
            setIsOpen(open => !open);
          }}
          className={cn(
            styles.toggle,
            'size-11 shrink-0 cursor-pointer rounded-full text-text-plain transition-colors hover:bg-black/5 aria-expanded:bg-black/5 focus-visible:outline-2 focus-visible:outline-black motion-reduce:transition-none lg:hidden'
          )}
        >
          <Menu className="size-5" aria-hidden="true" />
          <X className="size-5" aria-hidden="true" />
        </button>
      )}
      {responsive && (
        <div
          aria-hidden="true"
          className={cn(
            'fixed inset-x-0 top-14 bottom-0 bg-black/10 transition-opacity duration-(--duration-default) motion-reduce:transition-none lg:hidden',
            !isOpen && 'pointer-events-none opacity-0'
          )}
          onClick={closeAndFocusToggle}
        />
      )}
      <nav
        id={navId}
        aria-label="주 메뉴"
        data-open={isOpen}
        className={cn(
          'flex h-full items-center gap-6',
          responsive && styles.panel
        )}
      >
        <NavMenu
          responsive={responsive}
          onNavigate={isOpen ? closeAndFocusToggle : undefined}
        />
        <HeaderAuthControl
          onAction={isOpen ? closeAndFocusToggle : undefined}
          responsive={responsive}
          initialIsLoggedIn={initialIsLoggedIn}
        />
        {responsive && (
          <div className="mx-3 mt-1 flex shrink-0 items-center justify-between border-t border-black/8 text-xs text-text-secondary lg:hidden">
            <FooterPolicyLink
              className="flex min-h-11 items-center underline-offset-4 hover:underline"
              onNavigate={closeAndFocusToggle}
            />
            <span>© Invia</span>
          </div>
        )}
      </nav>
    </div>
  );
}
