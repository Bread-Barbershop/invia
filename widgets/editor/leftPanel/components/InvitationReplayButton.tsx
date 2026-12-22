'use client';

import { RotateCcw } from 'lucide-react';
import { useShallow } from 'zustand/shallow';

import {
  getBlockEntrance,
  resolveScrollAnimation,
} from '@/components/molecules/scroll-fade-in/animationConfig';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import { cn } from '@/shared/utils/cn';
import { resolveInvitationEffects } from '@/shared/utils/invitationEffects';

export function InvitationReplayButton({
  onReplay,
}: {
  onReplay?: () => void;
}) {
  const {
    blocks = [],
    settings,
    scrollAnimation,
    hasUnreplayedChanges = false,
    replayInvitationEffects = () => {},
  } = useEditorStore(
    useShallow(state => ({
      blocks: state.block,
      settings: state.invitationEffects,
      scrollAnimation: state.scrollAnimation,
      hasUnreplayedChanges: state.hasUnreplayedChanges,
      replayInvitationEffects: state.replayInvitationEffects,
    }))
  );

  const { opening: activeOpening, ambient } = resolveInvitationEffects(
    settings,
    blocks
  );
  const resolvedScroll = resolveScrollAnimation(scrollAnimation);
  const hasBlockEntrance = blocks.some(block => {
    const entrance = getBlockEntrance(block.component, block.props);
    return entrance !== undefined && entrance !== 'none';
  });
  const canReplay =
    activeOpening !== 'direct' ||
    ambient.length > 0 ||
    resolvedScroll.animationType !== 'none' ||
    hasBlockEntrance;
  const isHighlighted = canReplay && hasUnreplayedChanges;

  return (
    <button
      type="button"
      onClick={() => {
        onReplay?.();
        replayInvitationEffects();
      }}
      disabled={!canReplay}
      data-replay-pending={isHighlighted ? 'true' : undefined}
      className={cn(
        'inline-flex h-8 w-fit items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        !canReplay
          ? 'cursor-not-allowed border-black/5 bg-white/70 text-text-secondary opacity-50'
          : isHighlighted
            ? 'cursor-pointer border-black bg-black text-white hover:bg-[#202020] active:bg-[#0D0D0D] active:scale-[0.98]'
            : 'cursor-pointer border-black/8 bg-white text-text-primary shadow-xs hover:bg-[#FAFAFB] active:bg-[#F5F8FF]'
      )}
    >
      <RotateCcw size={13} aria-hidden="true" />
      처음부터 보기
    </button>
  );
}
