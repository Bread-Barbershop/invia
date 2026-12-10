'use client';

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CircleOff,
  Contrast,
  Focus,
  Scan,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useShallow } from 'zustand/shallow';

import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import {
  getBlockEntrance,
  resolveScrollAnimation,
  SCROLL_ANIMATION_OPTIONS,
  type ScrollAnimationSettings,
  type ScrollAnimationType,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import { FormSelector } from '@/components/molecules/selector/FormSelector';
import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import {
  MOTION_EASING_OPTIONS,
  MOTION_EASINGS,
} from '@/shared/utils/motionSettings';

import { StyleThumbnailCard } from './StyleThumbnailCard';

const TRIGGER_OPTIONS = [
  { value: 'down-only', label: '처음 내릴 때만' },
  { value: 'down-repeat', label: '내릴 때마다' },
  { value: 'both', label: '올리거나 내릴 때마다' },
] as const;

const SCROLL_THUMBNAILS: Record<
  ScrollAnimationType,
  { icon: LucideIcon; from?: Keyframe; ghost?: string; paper?: string }
> = {
  none: { icon: CircleOff },
  'fade-up': {
    icon: ArrowUp,
    from: { transform: 'translateY(14px)' },
    ghost: 'translate-y-2',
    paper: '-translate-y-1',
  },
  'fade-down': {
    icon: ArrowDown,
    from: { transform: 'translateY(-14px)' },
    ghost: '-translate-y-2',
    paper: 'translate-y-1',
  },
  fade: {
    icon: Contrast,
    from: {},
    paper: 'mask-[linear-gradient(90deg,#0002,#000)]',
  },
  'zoom-in': {
    icon: Scan,
    from: { transform: 'scale(.72)' },
    ghost: 'scale-125',
  },
  'from-left': {
    icon: ArrowRight,
    from: { transform: 'translateX(-14px)' },
    ghost: '-translate-x-2.5',
    paper: 'translate-x-1',
  },
  'from-right': {
    icon: ArrowLeft,
    from: { transform: 'translateX(14px)' },
    ghost: 'translate-x-2.5',
    paper: '-translate-x-1',
  },
  'focus-in': {
    icon: Focus,
    from: { filter: 'blur(4px)' },
    ghost: 'scale-125 blur-[2px]',
  },
};

const PAPER =
  'absolute grid h-[22px] w-[30px] place-content-center gap-[3px] rounded border border-[#818faf]';
const fieldClassName =
  'flex w-full min-w-0 flex-col gap-1.5 text-xs font-medium text-text-secondary';

function ScrollAnimationCard({
  value,
  label,
  animation,
  reducedMotion,
  onChoose,
}: {
  value: ScrollAnimationType;
  label: string;
  animation: ScrollAnimationSettings;
  reducedMotion: boolean;
  onChoose: (value: ScrollAnimationType) => void;
}) {
  const sample = useRef<HTMLSpanElement>(null);
  const preview = useRef<Animation | undefined>(undefined);
  const { icon: Icon, from, ghost, paper } = SCROLL_THUMBNAILS[value];

  useEffect(() => {
    if (reducedMotion) preview.current?.cancel();
  }, [reducedMotion]);

  function playPreview() {
    if (!from || reducedMotion) return;
    preview.current?.cancel();
    preview.current = sample.current?.animate?.(
      [
        { opacity: 0.1, ...from },
        { opacity: 1, transform: 'none', filter: 'none' },
      ],
      {
        duration: animation.animationDurationMs,
        easing: MOTION_EASINGS[animation.animationEasing],
      }
    );
  }

  return (
    <StyleThumbnailCard
      label={label}
      pressed={animation.animationType === value}
      thumbnailClassName="bg-[#eef2f7]"
      onMouseEnter={playPreview}
      onFocus={playPreview}
      onClick={() => {
        onChoose(value);
        playPreview();
      }}
    >
      <Icon className="absolute top-1 left-1 size-3 text-[#637492]" />
      {ghost && (
        <span
          className={cn(PAPER, 'border-dashed bg-[#cdd8e9] opacity-40', ghost)}
        />
      )}
      <span
        ref={sample}
        className={cn(PAPER, 'bg-white text-[#7988a7]', paper)}
      >
        <span className="h-0.5 w-4 rounded-full bg-current" />
        <span className="mx-auto h-0.5 w-[11px] rounded-full bg-current opacity-55" />
      </span>
    </StyleThumbnailCard>
  );
}

export function ScrollAnimationControls() {
  const { scrollAnimation, updateScrollAnimation } = useEditorStore(
    useShallow(state => ({
      scrollAnimation: state.scrollAnimation,
      updateScrollAnimation: state.updateScrollAnimation,
    }))
  );
  const animation = resolveScrollAnimation(scrollAnimation);
  const hasBlockEffect = useEditorStore(state =>
    state.block.some(block => {
      const effect = getBlockEntrance(block.component, block.props);
      return effect !== undefined && effect !== 'none';
    })
  );
  const disabled = animation.animationType === 'none' && !hasBlockEffect;
  const duration = `${(animation.animationDurationMs / 1000).toFixed(1)}초`;
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="min-w-0">
      <NavigationBar className="border-b border-border-divider">
        스크롤 애니메이션
      </NavigationBar>
      <div
        className="mt-3 grid grid-cols-4 gap-x-2 gap-y-2.5 p-1"
        role="group"
        aria-label="스크롤 효과"
      >
        {SCROLL_ANIMATION_OPTIONS.map(({ value, label }) => (
          <ScrollAnimationCard
            key={value}
            value={value}
            label={label}
            animation={animation}
            reducedMotion={reducedMotion}
            onChoose={animationType => {
              if (animationType !== animation.animationType)
                updateScrollAnimation({ animationType });
            }}
          />
        ))}
      </div>
      <section className="mt-4 border-t border-dashed border-border-divider pt-4">
        <h4 className="mb-4 text-sm font-semibold text-text-primary">
          스크롤 세부 설정
        </h4>
        <fieldset
          disabled={disabled}
          className="flex min-w-0 flex-col gap-4 disabled:opacity-60"
        >
          <label className={fieldClassName}>
            <span className="flex justify-between">
              등장 시간
              <span aria-hidden="true" className="tabular-nums">
                {duration}
              </span>
            </span>
            <input
              type="range"
              min={200}
              max={2000}
              step={100}
              value={animation.animationDurationMs}
              aria-valuetext={duration}
              className="h-6 w-full cursor-pointer accent-primary disabled:cursor-default"
              onChange={event =>
                updateScrollAnimation({
                  animationDurationMs: event.currentTarget.valueAsNumber,
                })
              }
            />
          </label>
          <FormSelector
            label="부드러움"
            className={fieldClassName}
            disabled={disabled}
            options={MOTION_EASING_OPTIONS}
            value={animation.animationEasing}
            onChange={animationEasing =>
              updateScrollAnimation({ animationEasing })
            }
          />
          <FormSelector
            label="스크롤 재생 조건"
            className={fieldClassName}
            disabled={disabled}
            options={TRIGGER_OPTIONS}
            value={animation.triggerMode}
            onChange={triggerMode => updateScrollAnimation({ triggerMode })}
          />
        </fieldset>
      </section>
    </div>
  );
}
