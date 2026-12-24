'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';

import { DESKTOP_CONTENT_MIN_WIDTH } from '@/shared/config/layout';
import { cn } from '@/shared/utils/cn';
import { REVEAL_DURATION_SECONDS } from '@/shared/utils/motionSettings';

export type EditorCalloutArrowSide = 'top' | 'right' | 'bottom' | 'left';
export type EditorCalloutAlign = 'start' | 'center' | 'end';
export type EditorCalloutAnchor = {
  x?: number;
  y?: number;
};
export type EditorCalloutArrowOffset = EditorCalloutAlign | number;

type EditorCalloutOffset = {
  mainAxis?: number;
  crossAxis?: number;
};

type EditorCalloutProps = {
  targetRef: RefObject<HTMLElement | null>;
  avoidRef?: RefObject<HTMLElement | null>;
  children?: ReactNode;
  text?: string;
  open?: boolean;
  arrowSide?: EditorCalloutArrowSide;
  arrowOffset?: EditorCalloutArrowOffset;
  targetAnchor?: EditorCalloutAnchor;
  offset?: number | EditorCalloutOffset;
  className?: string;
  zIndex?: number;
  /**
   * 말풍선 안의 버튼(도움말 이전/다음 등)을 누를 수 있게 한다.
   * 기본값은 클릭을 통과시키는 순수 안내 문구다.
   */
  interactive?: boolean;
  /** `interactive`일 때 말풍선의 접근성 이름 */
  ariaLabel?: string;
};

const VIEWPORT_GAP = 12;
const DEFAULT_MAIN_AXIS_OFFSET = 10;
const ARROW_LENGTH = 10;
const ARROW_BASE = 10;
const ARROW_OVERLAP = 1;
// 위·아래에 자리가 없어 옆으로 옮길 때, 대상의 위쪽 모서리에서 이만큼 내려온 곳을 가리킨다.
const SIDE_FALLBACK_ANCHOR_Y = 28;

const getOffset = (offset: EditorCalloutProps['offset']) => {
  if (typeof offset === 'number') {
    return { mainAxis: offset, crossAxis: 0 };
  }

  return {
    mainAxis: offset?.mainAxis ?? DEFAULT_MAIN_AXIS_OFFSET,
    crossAxis: offset?.crossAxis ?? 0,
  };
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

const resolveArrowOffset = (
  bubbleSize: number,
  arrowOffset: EditorCalloutArrowOffset = 0
) => {
  if (typeof arrowOffset === 'number') {
    return clamp(arrowOffset, ARROW_BASE, bubbleSize - ARROW_BASE);
  }

  if (arrowOffset === 'start') return 12;
  if (arrowOffset === 'end') return bubbleSize - 12;

  return bubbleSize / 2;
};

const defaultAnchorBySide: Record<
  EditorCalloutArrowSide,
  Required<EditorCalloutAnchor>
> = {
  top: { x: 0.5, y: 1 },
  right: { x: 0, y: 0.5 },
  bottom: { x: 0.5, y: 0 },
  left: { x: 1, y: 0.5 },
};

const emptySubscribe = () => () => {};

const subscribeResize = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
};

function EditorCallout({
  targetRef,
  avoidRef,
  children,
  text,
  open = true,
  arrowSide = 'top',
  arrowOffset = 0,
  targetAnchor,
  offset,
  className,
  zIndex = 20000,
  interactive = false,
  ariaLabel,
}: EditorCalloutProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isDesktop = useSyncExternalStore(
    subscribeResize,
    () => window.innerWidth >= DESKTOP_CONTENT_MIN_WIDTH,
    () => false
  );
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [arrowStyle, setArrowStyle] = useState<CSSProperties>({});
  const [style, setStyle] = useState<CSSProperties>({
    position: 'fixed',
    left: 0,
    top: 0,
    visibility: 'hidden',
    zIndex,
  });

  useLayoutEffect(() => {
    if (!open || !mounted || !isDesktop) return;

    const updatePosition = () => {
      const target = targetRef.current;
      const bubble = bubbleRef.current;
      if (!target || !bubble) return;

      const targetRect = target.getBoundingClientRect();
      const bubbleRect = bubble.getBoundingClientRect();
      const { mainAxis, crossAxis } = getOffset(offset);
      const defaultAnchor = defaultAnchorBySide[arrowSide];
      const gap = mainAxis + ARROW_LENGTH - ARROW_OVERLAP;
      const maxLeft = window.innerWidth - bubbleRect.width - VIEWPORT_GAP;
      const maxTop = window.innerHeight - bubbleRect.height - VIEWPORT_GAP;

      const place = (
        side: EditorCalloutArrowSide,
        anchor: Required<EditorCalloutAnchor>,
        sideArrowOffset: EditorCalloutArrowOffset
      ): { left: number; top: number; arrow: CSSProperties } => {
        const targetX = targetRect.left + targetRect.width * anchor.x;
        const targetY = targetRect.top + targetRect.height * anchor.y;

        if (side === 'top' || side === 'bottom') {
          const arrowX = resolveArrowOffset(bubbleRect.width, sideArrowOffset);
          return {
            left: targetX - arrowX + crossAxis,
            top:
              side === 'top'
                ? targetY + gap
                : targetY - bubbleRect.height - gap,
            arrow: {
              width: ARROW_BASE,
              height: ARROW_LENGTH,
              border: 'none',
              outline: 'none',
              backgroundColor: '#1F2937',
              clipPath:
                side === 'top'
                  ? 'polygon(0 0, 0 100%, 100% 100%)'
                  : 'polygon(0 0, 100% 0, 0 100%)',
              left: arrowX,
              [side]: 0,
              transform:
                side === 'top'
                  ? `translateY(calc(-100% + ${ARROW_OVERLAP}px))`
                  : `translateY(calc(100% - ${ARROW_OVERLAP}px))`,
            },
          };
        }

        const arrowY = resolveArrowOffset(bubbleRect.height, sideArrowOffset);
        return {
          left:
            side === 'left' ? targetX + gap : targetX - bubbleRect.width - gap,
          top: targetY - arrowY + crossAxis,
          arrow: {
            width: ARROW_LENGTH,
            height: ARROW_BASE,
            border: 'none',
            outline: 'none',
            backgroundColor: '#1F2937',
            clipPath:
              side === 'left'
                ? 'polygon(0 0, 100% 0, 100% 100%)'
                : 'polygon(0 0, 100% 0, 0 100%)',
            top: arrowY,
            [side]: 0,
            transform:
              side === 'left'
                ? `translateX(calc(-100% + ${ARROW_OVERLAP}px))`
                : `translateX(calc(100% - ${ARROW_OVERLAP}px))`,
          },
        };
      };

      let placement = place(
        arrowSide,
        {
          x: targetAnchor?.x ?? defaultAnchor.x,
          y: targetAnchor?.y ?? defaultAnchor.y,
        },
        arrowOffset
      );

      // 위·아래에 둘 자리가 없으면 화면 안으로 밀려 들어와 대상의 제목이나
      // 머리글을 덮는다. 그럴 때는 대상 옆, 자리가 있는 쪽으로 옮긴다.
      const isVertical = arrowSide === 'top' || arrowSide === 'bottom';
      if (
        isVertical &&
        (placement.top < VIEWPORT_GAP || placement.top > maxTop)
      ) {
        const needed = bubbleRect.width + gap + VIEWPORT_GAP;
        const fallbackSide: EditorCalloutArrowSide | null =
          window.innerWidth - targetRect.right >= needed
            ? 'left'
            : targetRect.left >= needed
              ? 'right'
              : null;
        if (fallbackSide && targetRect.height > 0) {
          placement = place(
            fallbackSide,
            {
              x: fallbackSide === 'left' ? 1 : 0,
              y:
                Math.min(targetRect.height / 2, SIDE_FALLBACK_ANCHOR_Y) /
                targetRect.height,
            },
            'start'
          );
        }
      }

      const nextLeft = placement.left;
      const nextTop = placement.top;
      const nextArrowStyle = placement.arrow;

      let left = clamp(nextLeft, VIEWPORT_GAP, maxLeft);
      let top = clamp(nextTop, VIEWPORT_GAP, maxTop);
      const avoidRect = avoidRef?.current?.getBoundingClientRect();
      if (
        avoidRect &&
        left < avoidRect.right + VIEWPORT_GAP &&
        left + bubbleRect.width > avoidRect.left - VIEWPORT_GAP &&
        top < avoidRect.bottom + VIEWPORT_GAP &&
        top + bubbleRect.height > avoidRect.top - VIEWPORT_GAP
      ) {
        const below = avoidRect.bottom + VIEWPORT_GAP;
        if (below <= maxTop) {
          top = below;
        } else {
          left = clamp(
            avoidRect.left - bubbleRect.width - VIEWPORT_GAP,
            VIEWPORT_GAP,
            maxLeft
          );
        }
      }

      setArrowStyle(nextArrowStyle);
      setStyle({
        position: 'fixed',
        left,
        top,
        visibility: 'visible',
        zIndex,
      });
    };

    updatePosition();

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    const resizeObserver = new ResizeObserver(updatePosition);
    if (targetRef.current) resizeObserver.observe(targetRef.current);
    if (avoidRef?.current) resizeObserver.observe(avoidRef.current);
    if (bubbleRef.current) resizeObserver.observe(bubbleRef.current);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      resizeObserver.disconnect();
    };
  }, [
    arrowOffset,
    arrowSide,
    avoidRef,
    isDesktop,
    mounted,
    offset,
    open,
    targetAnchor,
    targetRef,
    zIndex,
  ]);

  if (!mounted || !isDesktop || typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={bubbleRef}
          role={interactive ? 'dialog' : 'status'}
          aria-label={interactive ? (ariaLabel ?? '도움말') : undefined}
          className={cn(
            'pointer-events-none rounded-[4px] bg-[#1F2937] px-3 py-2 text-[16px] font-medium leading-6 text-white shadow-[0_12px_24px_-12px_rgb(0_0_0_/_45%)]',
            className,
            interactive && 'pointer-events-auto',
            'border-0 outline-none ring-0'
          )}
          style={style}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: REVEAL_DURATION_SECONDS, ease: 'easeOut' }}
        >
          <span aria-hidden="true" className="absolute" style={arrowStyle} />
          {children ?? text}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default EditorCallout;
