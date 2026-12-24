'use client';

import React, {
  HTMLAttributes,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import { cn } from '@/shared/utils/cn';
import {
  boundedMotionNumber,
  MOTION_EASINGS,
  resolveMotionEasing,
  type MotionEasing,
} from '@/shared/utils/motionSettings';

import {
  DEFAULT_SCROLL_ANIMATION,
  type BlockEntrance,
  type ScrollTriggerMode,
} from './animationConfig';
import styles from './scrollFadeIn.module.css';

const hiddenEffect: Record<BlockEntrance, string> = {
  none: '',
  fade: '',
  'fade-up': 'translate-y-6',
  'fade-down': '-translate-y-6',
  'zoom-in': 'scale-95',
  'from-left': '-translate-x-6',
  'from-right': 'translate-x-6',
  'focus-in': 'blur-sm',
  paired: '',
};

export interface ScrollFadeInProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  threshold?: number;
  rootMargin?: string;
  delayMs?: number;
  animationType?: BlockEntrance;
  triggerMode?: ScrollTriggerMode;
  animationDurationMs?: number;
  animationEasing?: MotionEasing;
  /**
   * 블록을 끌어 옮기는 동안처럼 잠시 효과 없이 모두 보여 준다.
   * 끝난 뒤 이미 나온 내용은 다시 등장하지 않고, 아직 안 본 내용만 스크롤할 때 등장한다.
   */
  paused?: boolean;
}

const emptySubscribe = () => () => {};

/** 서버 렌더링에서는 useLayoutEffect 경고 없이 useEffect로 대체한다. */
const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

function getObserverSupported(): boolean {
  return typeof window !== 'undefined' && 'IntersectionObserver' in window;
}

export function ScrollFadeIn({
  children,
  className,
  threshold = 0,
  rootMargin = '0px 0px -40px 0px',
  delayMs = 0,
  animationType = DEFAULT_SCROLL_ANIMATION.animationType,
  triggerMode = 'down-only',
  animationDurationMs = DEFAULT_SCROLL_ANIMATION.animationDurationMs,
  animationEasing = 'natural',
  paused = false,
  style,
  ...rest
}: ScrollFadeInProps) {
  const ref = useRef<HTMLDivElement>(null);
  // 서버 HTML은 항상 보이는 상태로 내려보낸다. 검색엔진·JS 이전 첫 페인트에서
  // 본문이 opacity-0으로 비어 보이던 문제(NEW-41)를 막고, 숨김은 하이드레이션
  // 직후 첫 페인트 전에 적용해 스크롤 등장 효과는 그대로 유지한다.
  const [phase, setPhase] = useState<'hidden' | 'entering' | 'visible'>(
    'visible'
  );
  const [isArmed, setIsArmed] = useState(false);
  const armedRef = useRef(false);
  const pausedRef = useRef(paused);

  const isObserverSupported = useSyncExternalStore(
    emptySubscribe,
    getObserverSupported,
    () => true
  );
  const prefersReducedMotion = usePrefersReducedMotion();

  const shouldBypassAnimation =
    !isObserverSupported || prefersReducedMotion || animationType === 'none';

  useIsomorphicLayoutEffect(() => {
    if (shouldBypassAnimation) {
      armedRef.current = false;
      return;
    }
    // 순서가 바뀌며 이 효과가 다시 실행돼도 이미 나온 내용을 도로 숨기지 않는다.
    if (armedRef.current) return;

    armedRef.current = true;
    setIsArmed(true);
    setPhase('hidden');
  }, [shouldBypassAnimation]);

  useIsomorphicLayoutEffect(() => {
    pausedRef.current = paused;
    // 멈춘 동안에는 전환이 끝났다는 신호가 오지 않아, 등장하던 내용을 바로 마친다.
    if (paused) setPhase(now => (now === 'entering' ? 'visible' : now));
  }, [paused]);

  useEffect(() => {
    if (shouldBypassAnimation) return;

    const element = ref.current;
    if (!element) return;

    // Editor preview scrolls inside a panel, while guest pages may scroll the window.
    let scrollParent = element.parentElement;
    while (scrollParent) {
      const overflowY = window.getComputedStyle(scrollParent).overflowY;
      if (/(auto|scroll)/.test(overflowY)) break;
      scrollParent = scrollParent.parentElement;
    }

    const scrollTarget = scrollParent ?? window;
    const scrollY = () => scrollParent?.scrollTop ?? window.scrollY;
    let lastY = scrollY();
    let movingUp = false;
    const trackDirection = () => {
      const nextY = scrollY();
      if (nextY !== lastY) movingUp = nextY < lastY;
      lastY = nextY;
    };
    if (triggerMode !== 'both') {
      scrollTarget.addEventListener('scroll', trackDirection, {
        passive: true,
      });
    }
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            // 끌어 옮기느라 잠깐 밀려난 내용은 놓은 뒤 다시 등장시키지 않는다.
            if (!pausedRef.current) setPhase('hidden');
            continue;
          }
          if (movingUp && triggerMode !== 'both') {
            setPhase('visible');
            continue;
          }
          const nextPhase = pausedRef.current ? 'visible' : 'entering';
          setPhase(now => (now === 'hidden' ? nextPhase : now));
          if (triggerMode === 'down-only') {
            observer.unobserve(element);
            scrollTarget.removeEventListener('scroll', trackDirection);
            break;
          }
        }
      },
      {
        root: scrollParent,
        threshold,
        rootMargin,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      scrollTarget.removeEventListener('scroll', trackDirection);
    };
  }, [shouldBypassAnimation, threshold, rootMargin, triggerMode]);

  const showsInstantly = shouldBypassAnimation || paused;
  const isVisible = showsInstantly || !isArmed || phase !== 'hidden';
  const isEntering = !showsInstantly && phase === 'entering';
  const duration = isEntering
    ? `${boundedMotionNumber(
        animationDurationMs,
        200,
        2000,
        DEFAULT_SCROLL_ANIMATION.animationDurationMs
      )}ms`
    : '0ms';
  const easing = MOTION_EASINGS[resolveMotionEasing(animationEasing)];
  const horizontal =
    animationType === 'from-left' ||
    animationType === 'from-right' ||
    animationType === 'paired';

  return (
    // Observe a stationary box so the reveal transform cannot trigger another entry.
    <div
      ref={ref}
      className={cn(
        'w-full',
        horizontal &&
          !showsInstantly &&
          phase !== 'visible' &&
          'overflow-x-clip'
      )}
    >
      <div
        onTransitionEnd={event => {
          // 자식 요소의 transition 버블링 방지 및 opacity/transform 전환 완료 시 will-change 해제
          if (event.target !== event.currentTarget) return;
          if (
            !event.propertyName ||
            event.propertyName === 'opacity' ||
            event.propertyName === 'transform'
          ) {
            if (isEntering) {
              setPhase('visible');
            }
          }
        }}
        className={cn(
          'scroll-fade-in-item w-full transition-all ease-out',
          phase !== 'visible' &&
            !showsInstantly &&
            'will-change-[opacity,transform]',
          isVisible
            ? 'opacity-100'
            : ['opacity-0', hiddenEffect[animationType]],
          animationType === 'paired' && isEntering && styles.paired,
          className
        )}
        style={{
          transitionDuration: duration,
          transitionTimingFunction: easing,
          ...(animationType === 'paired' && {
            '--entrance-duration': duration,
            '--entrance-easing': easing,
            '--entrance-delay': `${delayMs}ms`,
          }),
          ...style,
          ...(delayMs > 0 && isEntering
            ? { transitionDelay: `${delayMs}ms` }
            : {}),
        }}
        {...rest}
      >
        <noscript>
          <style>{`
          .scroll-fade-in-item {
            opacity: 1 !important;
            transform: none !important;
            translate: none !important;
            scale: none !important;
            filter: none !important;
          }
        `}</style>
        </noscript>
        {children}
      </div>
    </div>
  );
}

export default ScrollFadeIn;
