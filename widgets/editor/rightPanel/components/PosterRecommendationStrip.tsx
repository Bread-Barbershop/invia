'use client';

import { Sparkles } from 'lucide-react';
import { useId, useMemo } from 'react';
import { useShallow } from 'zustand/shallow';

import {
  collectPosterSignals,
  recommendPosterTemplates,
} from '@/shared/data/invitationTemplates/recommend';
import { useHorizontalDragScroll } from '@/shared/hooks/useHorizontalDragScroll';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';

/**
 * 지금 작성 중인 초대장(행사 유형·페이지 구성·제목/인사말·색감)을 읽어
 * 어울리는 표지를 패널 맨 위에 먼저 보여 준다.
 * 눌러서 미리 본 뒤 표지만 바꿀 수 있다.
 */
export function PosterRecommendationStrip({
  compact = false,
  isApplying = false,
  onSelectTemplate,
}: {
  compact?: boolean;
  isApplying?: boolean;
  onSelectTemplate: (id: string) => void;
}) {
  const { block, stylePresetId, titleColor } = useEditorStore(
    useShallow(state => ({
      block: state.block,
      stylePresetId: state.stylePresetId ?? null,
      titleColor: state.titleData?.color ?? null,
    }))
  );
  const headingId = useId();
  const hintId = useId();

  const recommendations = useMemo(() => {
    const signals = collectPosterSignals({
      blocks: block,
      stylePresetId,
      titleColor,
    });
    return signals ? recommendPosterTemplates(signals) : [];
  }, [block, stylePresetId, titleColor]);
  const recommendationIds = recommendations
    .map(({ template }) => template.id)
    .join(',');
  const {
    containerRef: listRef,
    canScroll,
    dragHandlers,
  } = useHorizontalDragScroll<HTMLUListElement>({
    syncKey: recommendationIds,
  });

  if (recommendations.length === 0) return null;

  return (
    <section
      aria-labelledby={headingId}
      aria-describedby={hintId}
      aria-busy={isApplying}
      className={`shrink-0 rounded-xl border border-black/5 bg-gradient-to-b from-neutral-50 to-white px-3 ${compact ? 'py-1.5' : 'py-2.5'}`}
    >
      <div className="flex items-center gap-1.5">
        <Sparkles
          size={13}
          className="shrink-0 text-primary"
          aria-hidden="true"
        />
        <h3 id={headingId} className="text-xs font-semibold text-text-primary">
          이 초대장에 어울리는 표지
        </h3>
      </div>
      <p
        id={hintId}
        className={
          compact ? 'sr-only' : 'mt-1 text-[11px] leading-4 text-text-secondary'
        }
      >
        제목과 인사말, 페이지 구성을 보고 골랐어요. 눌러서 미리 보세요.
      </p>
      <ul
        ref={listRef}
        aria-label="추천 표지 목록"
        className={`mt-2 flex gap-2 overflow-x-auto overscroll-x-contain pb-1 select-none scrollbar-hide ${compact && !canScroll ? 'justify-between' : ''} ${
          canScroll ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        {...dragHandlers}
      >
        {recommendations.map(({ template, reasons }) => (
          <li
            key={template.id}
            className={
              compact
                ? 'w-[clamp(50px,7.7dvh,64px)] shrink-0'
                : 'w-[76px] shrink-0'
            }
          >
            <button
              type="button"
              draggable={false}
              disabled={isApplying}
              onClick={() => onSelectTemplate(template.id)}
              aria-haspopup="dialog"
              aria-label={`${template.name} 추천 표지 미리보기`}
              title={`${template.name} · ${reasons.join(' · ')}`}
              className={`group flex w-full ${
                canScroll ? 'cursor-inherit' : 'cursor-pointer'
              } flex-col text-left transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-50`}
            >
              <span className="block aspect-[375/812] w-full overflow-hidden rounded-md border border-black/10 shadow-sm transition-shadow group-hover:shadow-md">
                <InvitationTemplatePoster template={template} sizes="76px" />
              </span>
              <span
                className={`mt-1 block w-full truncate text-[11px] font-semibold text-text-primary ${compact ? '[@media(max-height:700px)]:sr-only' : ''}`}
              >
                {template.name}
              </span>
              <span
                className={
                  compact
                    ? 'sr-only'
                    : 'block w-full truncate text-[10px] leading-4 text-text-tertiary'
                }
              >
                {reasons.join(' · ')}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
