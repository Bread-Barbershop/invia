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
import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useShallow } from 'zustand/shallow';

import { NavigationBar } from '@/components/molecules/navigation-bar/NavigationBar';
import {
  getBlockEntrance,
  resolveScrollAnimation,
  SCROLL_ANIMATION_OPTIONS,
  type ScrollAnimationSettings,
  type ScrollAnimationType,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import { usePrefersReducedMotion } from '@/components/organisms/gallery/hooks/usePrefersReducedMotion';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import {
  MOTION_EASING_OPTIONS,
  MOTION_EASINGS,
  type MotionEasing,
} from '@/shared/utils/motionSettings';

import { StyleThumbnailCard } from './StyleThumbnailCard';

const TRIGGER_OPTIONS = [
  {
    value: 'down-only',
    label: '처음 내릴 때만',
    entrances: [true, false, false],
  },
  {
    value: 'down-repeat',
    label: '내릴 때마다',
    entrances: [true, false, true],
  },
  {
    value: 'both',
    label: '올리거나 내릴 때마다',
    entrances: [true, true, true],
  },
] as const;
const SCROLL_PASSES = [
  { id: 'first-down', icon: ArrowDown, offsetY: 5 },
  { id: 'up', icon: ArrowUp, offsetY: -5 },
  { id: 'second-down', icon: ArrowDown, offsetY: 5 },
] as const;
const SCROLL_PASS_DURATION_MS = 520;

// 각 곡선에서 같은 시간이 지났을 때의 위치(0%, 25%, 50%, 75%, 100%).
const EASING_POSITIONS: Record<MotionEasing, readonly number[]> = {
  linear: [0, 25, 50, 75, 100],
  natural: [0, 24, 78, 96, 100],
  soft: [0, 13, 50, 87, 100],
};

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

type PreviewCardProps = {
  label: string;
  pressed: boolean;
  disabled?: boolean;
  reducedMotion: boolean;
  onChoose: () => void;
};

function ScrollPreviewCard({
  label,
  pressed,
  disabled,
  reducedMotion,
  onChoose,
  animateSample,
  children,
}: PreviewCardProps & {
  animateSample: () => (Animation | undefined)[];
  children: ReactNode;
}) {
  const previews = useRef<Animation[]>([]);
  const stopPreview = useCallback(() => {
    previews.current.forEach(preview => preview.cancel());
    previews.current = [];
  }, []);

  useEffect(() => stopPreview, [disabled, reducedMotion, stopPreview]);

  function playPreview() {
    if (disabled || reducedMotion) return;
    stopPreview();
    previews.current = animateSample().filter(preview => preview !== undefined);
  }

  return (
    <StyleThumbnailCard
      label={label}
      pressed={pressed}
      disabled={disabled}
      thumbnailClassName="bg-[#eef2f7]"
      onMouseEnter={playPreview}
      onFocus={playPreview}
      onClick={() => {
        onChoose();
        playPreview();
      }}
    >
      {children}
    </StyleThumbnailCard>
  );
}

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
  const { icon: Icon, from, ghost, paper } = SCROLL_THUMBNAILS[value];

  return (
    <ScrollPreviewCard
      label={label}
      pressed={animation.animationType === value}
      reducedMotion={reducedMotion}
      onChoose={() => onChoose(value)}
      animateSample={() =>
        from
          ? [
              sample.current?.animate?.(
                [
                  { opacity: 0.1, ...from },
                  { opacity: 1, transform: 'none', filter: 'none' },
                ],
                {
                  duration: animation.animationDurationMs,
                  easing: MOTION_EASINGS[animation.animationEasing],
                }
              ),
            ]
          : []
      }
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
    </ScrollPreviewCard>
  );
}

function EasingCard({
  value,
  ...props
}: PreviewCardProps & { value: MotionEasing }) {
  const sample = useRef<HTMLSpanElement>(null);

  return (
    <ScrollPreviewCard
      {...props}
      animateSample={() => [
        sample.current?.animate?.([{ left: '0%' }, { left: '100%' }], {
          duration: 900,
          easing: MOTION_EASINGS[value],
        }),
      ]}
    >
      <span className="relative h-px w-[52%] max-w-14 bg-[#aab7cb]">
        {EASING_POSITIONS[value].map(position => (
          <span
            key={position}
            className="absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#818faf]"
            style={{ left: `${position}%` }}
          />
        ))}
        <span
          ref={sample}
          className="absolute top-1/2 left-full size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#516685]"
        />
      </span>
    </ScrollPreviewCard>
  );
}

function TriggerCard({
  entrances,
  ...props
}: PreviewCardProps & {
  entrances: readonly boolean[];
}) {
  const samples = useRef<(HTMLSpanElement | null)[]>([]);
  const progress = useRef<HTMLSpanElement>(null);

  function animatePasses() {
    return [
      ...SCROLL_PASSES.map(({ offsetY }, index) =>
        entrances[index]
          ? samples.current[index]?.animate?.(
              [
                { opacity: 0, transform: `translateY(${offsetY}px)` },
                { opacity: 1, transform: 'none' },
              ],
              {
                delay: index * SCROLL_PASS_DURATION_MS,
                duration: 420,
                easing: MOTION_EASINGS.natural,
                fill: 'backwards',
              }
            )
          : undefined
      ),
      progress.current?.animate?.(
        [
          { opacity: 1, left: '16.67%', easing: 'step-end' },
          { opacity: 1, left: '50%', offset: 1 / 3, easing: 'step-end' },
          { opacity: 1, left: '83.33%', offset: 2 / 3 },
          { opacity: 0, left: '83.33%' },
        ],
        { duration: SCROLL_PASSES.length * SCROLL_PASS_DURATION_MS }
      ),
    ];
  }

  return (
    <ScrollPreviewCard {...props} animateSample={animatePasses}>
      <span className="relative grid w-3/4 max-w-[72px] grid-cols-3">
        {SCROLL_PASSES.map(({ id, icon: Icon }, index) => (
          <span key={id} className="grid justify-items-center gap-0.5">
            <Icon
              className={cn(
                'size-[11px] text-[#637492]',
                !entrances[index] && 'opacity-50'
              )}
            />
            <span
              ref={element => {
                samples.current[index] = element;
              }}
              className={cn(
                'grid h-3 w-4 place-content-center gap-0.5 rounded-[3px] border border-[#818faf] text-[#7988a7]',
                entrances[index] ? 'bg-white' : 'border-dashed opacity-40'
              )}
            >
              <span className="h-px w-2 bg-current" />
              <span className="mx-auto h-px w-1.5 bg-current opacity-55" />
            </span>
          </span>
        ))}
        <span
          ref={progress}
          className="absolute -bottom-1.5 size-1 -translate-x-1/2 rounded-full bg-[#516685] opacity-0"
        />
      </span>
    </ScrollPreviewCard>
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
          <div className={fieldClassName} role="group" aria-label="부드러움">
            <span aria-hidden="true">부드러움</span>
            <div className="grid grid-cols-3 gap-2 p-1">
              {MOTION_EASING_OPTIONS.map(({ value, label }) => (
                <EasingCard
                  key={value}
                  value={value}
                  label={label}
                  pressed={animation.animationEasing === value}
                  disabled={disabled}
                  reducedMotion={reducedMotion}
                  onChoose={() => {
                    if (value !== animation.animationEasing)
                      updateScrollAnimation({ animationEasing: value });
                  }}
                />
              ))}
            </div>
          </div>
          <div
            className={fieldClassName}
            role="group"
            aria-label="스크롤 재생 조건"
          >
            <span aria-hidden="true">스크롤 재생 조건</span>
            <div className="grid grid-cols-3 gap-2 p-1">
              {TRIGGER_OPTIONS.map(({ value, label, entrances }) => (
                <TriggerCard
                  key={value}
                  label={label}
                  entrances={entrances}
                  pressed={animation.triggerMode === value}
                  disabled={disabled}
                  reducedMotion={reducedMotion}
                  onChoose={() => {
                    if (value !== animation.triggerMode)
                      updateScrollAnimation({ triggerMode: value });
                  }}
                />
              ))}
            </div>
          </div>
        </fieldset>
      </section>
    </div>
  );
}
