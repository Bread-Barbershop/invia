import { Search } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';

import type { InvitationTemplate } from '@/shared/data/invitationTemplates/types';
import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';
import InvitationTemplatePoster from '@/widgets/editor/preview/components/InvitationTemplatePoster';
import { canMatchBodyStyleToCover } from '@/widgets/editor/preview/hooks/useInvitationTemplate';

import { PosterRecommendationStrip } from './PosterRecommendationStrip';

export function PosterPanelView({
  compact,
  searchLabel,
  showRecommendations,
  templates,
  isApplying,
  onSelectTemplate,
  onResetSearch,
}: {
  compact: boolean;
  searchLabel?: string;
  showRecommendations: boolean;
  templates: InvitationTemplate[];
  isApplying: boolean;
  onSelectTemplate: (id: string) => void;
  onResetSearch?: () => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  // 아직 페이지가 없는 새 초대장은 표지를 고르면 본문 기본 스타일도 함께 맞춘다.
  const matchesBodyStyle = useEditorStore(canMatchBodyStyleToCover);
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [templates, showRecommendations]);

  return (
    <div
      ref={list}
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-y-contain pb-5 scrollbar-hide"
    >
      {showRecommendations && (
        <PosterRecommendationStrip
          compact={compact}
          isApplying={isApplying}
          onSelectTemplate={onSelectTemplate}
        />
      )}
      <div className="flex shrink-0 items-center justify-between gap-2 text-[11px] text-text-secondary">
        <p>
          {matchesBodyStyle
            ? '본문 글꼴과 색도 표지에 맞춰져요.'
            : '표지만 바꿔요. 본문은 그대로 유지돼요.'}
        </p>
        <span role="status" className="shrink-0 tabular-nums">
          {searchLabel ?? '총'} {templates.length}개
        </span>
      </div>
      {templates.length === 0 ? (
        <div className="flex grow flex-col items-center justify-center gap-1.5 rounded-lg bg-black/[0.02] px-4 py-5 text-center">
          <Search className="mb-1 size-7 text-neutral-300" aria-hidden="true" />
          <p className="text-xs font-semibold text-text-primary">
            검색 결과가 없어요
          </p>
          <p className="text-[11px] leading-4 text-text-secondary">
            다른 키워드로 찾아보거나
            <br />
            검색어를 지워보세요.
          </p>
          {onResetSearch && (
            <button
              type="button"
              onClick={onResetSearch}
              className="mt-2 h-11 cursor-pointer rounded-full border border-neutral-300 bg-white px-3 text-[11px] font-semibold text-text-primary transition-colors hover:border-black"
            >
              검색 초기화
            </button>
          )}
        </div>
      ) : (
        <div
          className={`grid shrink-0 content-start ${compact ? 'grid-cols-3 gap-x-2 gap-y-3' : 'grid-cols-2 gap-3'}`}
        >
          {templates.map(template => (
            <button
              type="button"
              key={template.id}
              aria-haspopup="dialog"
              aria-label={`${template.name} 표지 미리보기`}
              disabled={isApplying}
              onClick={() => onSelectTemplate(template.id)}
              className="group flex flex-col overflow-hidden rounded-lg border border-black/5 text-left hover:shadow-md focus-visible:outline-2 focus-visible:-outline-offset-2 motion-safe:transition motion-safe:duration-300 motion-safe:active:scale-[0.97] disabled:cursor-wait disabled:opacity-50"
            >
              <div
                className={
                  compact
                    ? 'aspect-[375/812] w-full shrink-0'
                    : 'h-[315px] w-full shrink-0'
                }
                style={{ backgroundColor: template.colors.background }}
              >
                <InvitationTemplatePoster template={template} />
              </div>
              <span
                className={`w-full truncate bg-white text-[11px] font-medium text-text-plain ${compact ? 'px-1 py-2 text-center' : 'px-2 py-2.5'}`}
              >
                {template.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
